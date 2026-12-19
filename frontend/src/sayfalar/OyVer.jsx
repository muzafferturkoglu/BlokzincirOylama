// OY VER: bağlı cüzdanın bölgesinde geçerli pusulalara oy verme.
//
// Akış:
//   1) Cüzdan bağlanır → site, seçmenin bölgesini sözleşmedeki seçmen kaydından okur.
//      (Oy hakkını sözleşme kendisi kontrol eder; seçmen bölge seçmez, kanıt göndermez.)
//   2) Seçmen bir seçenek işaretler → onay ekranı → cüzdanda imzalar.
//   3) İşlem blokzincire yazılınca "oy makbuzu" (işlem kodu) gösterilir.

import { avatarStili } from "../yardimcilar/bicim.js";
import { ArrowRight, Check, Lock, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, Yukleniyor, HataKutusu, CamEtiket, MetaMaskKur } from "../bilesenler/Ortak.jsx";
import { secmenDurumuGetir, secimleriGetir, oyVerebilecegimSecimler } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { cuzdanlaCalistir } from "../veri/cuzdan.js";
import { geriCevrildi, IslemBeklemede, islemDurumu, onayBekle } from "../veri/islem.js";
import { hataMesaji } from "../yardimcilar/hataMesajlari.js";
import { OyMakbuzu, OyYolculugu, ZarfMakbuzu, ZARF_ADIMLARI } from "../bilesenler/OyMakbuzu.jsx";
import ZarfAcma from "../bilesenler/ZarfAcma.jsx";
import { zarfHazirla, zarfiSakla, sakliZarf } from "../veri/zarf.js";
import Terim from "../bilesenler/Terim.jsx";
import { SecimKarti } from "../bilesenler/SecimKartlari.jsx";

/** Kullanıcı "hareketi azalt" ayarını açtıysa geçiş animasyonları atlanır. */
const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Pusulanın üst satırı: "Oy pusulası · 1 / 3" ve sağda türünü gösteren küçük etiket. */
function PusulaUst({ pusula, sag, sira, toplam }) {
  return (
    <div className="pusula-ust-satir">
      <span>Oy pusulası · {sira && toplam ? `${sira} / ${toplam}` : String(pusula.id).padStart(3, "0")}</span>
      <span className="pusula-tur">{sag ?? (pusula.tur === "referandum" ? "Referandum" : "Aday seçimi")}</span>
    </div>
  );
}

/** Seçeneğin solundaki daire: adayın baş harfleri; referandumda Evet için ✓, Hayır için ✗. */
function secenekSimgesi(ad, referandum) {
  const temiz = ad.trim();
  if (referandum && /^evet$/i.test(temiz)) return <Check className="ikon" />;
  if (referandum && /^hay[ıi]r$/i.test(temiz)) return <X className="ikon" />;
  return temiz
    .split(/\s+/)
    .slice(0, 2)
    .map((kelime) => kelime[0])
    .join("")
    .toLocaleUpperCase("tr-TR");
}

/** Gizli seçimde, daha önce zarf atılmış pusula: saklı açma kodu varsa makbuzu yeniden gösterir. */
function AtilmisZarf({ pusula, secimId, secimAd, adres }) {
  const { veri: sakli } = useVeri(() => sakliZarf(pusula.id, adres), [pusula.id, adres], 0, null, { sahip: adres });
  return sakli ? (
    <ZarfMakbuzu acmaKodu={sakli.acmaKodu} secimId={secimId} secenek={sakli.secenek} pusulaBaslik={pusula.baslik} secimAd={secimAd} />
  ) : (
    <p className="soluk" style={{ margin: "8px 0 0" }}>
      Bu pusulaya zarfınızı attınız. Açma kodu bu tarayıcıda yok; makbuzunuzdaki kodu oylama bitince kullanın.
    </p>
  );
}

/**
 * Oy gönderilirken pusula kartını ekranda olduğu yerde tutar.
 * Gönderim sürerken sayfa değişir: form kalkar, adımlar ve makbuz gelir; MetaMask yan paneli
 * kapanınca sayfa genişler. Bunların hiçbiri kartı ekranda oynatmasın diye, kilit açıkken her
 * boyut değişiminde sayfa kartı kilitlendiği ekran konumuna geri getirir.
 * Kullanıcı kendisi kaydırırsa (tekerlek, dokunma, klavye) kilit hemen bırakılır.
 */
function useKonumKilidi(kartRef) {
  const kilit = useRef(null);
  useEffect(() => {
    const duzelt = () => {
      const k = kilit.current;
      const kart = kartRef.current;
      if (!k || !kart) return;
      if (Date.now() > k.bitis) {
        kilit.current = null;
        return;
      }
      const fark = kart.getBoundingClientRect().top - k.ust;
      if (Math.abs(fark) > 1) window.scrollTo({ top: window.scrollY + fark, behavior: "instant" });
    };
    const birak = () => (kilit.current = null);
    const gozcu = new ResizeObserver(duzelt);
    gozcu.observe(document.body);
    window.addEventListener("resize", duzelt);
    window.addEventListener("wheel", birak, { passive: true });
    window.addEventListener("touchmove", birak, { passive: true });
    window.addEventListener("keydown", birak);
    return () => {
      gozcu.disconnect();
      window.removeEventListener("resize", duzelt);
      window.removeEventListener("wheel", birak);
      window.removeEventListener("touchmove", birak);
      window.removeEventListener("keydown", birak);
    };
  }, [kartRef]);
  return useMemo(
    () => ({
      kilitle: (sure = 120000) => {
        const kart = kartRef.current;
        if (kart) kilit.current = { ust: kart.getBoundingClientRect().top, bitis: Date.now() + sure };
      },
      birak: () => (kilit.current = null),
    }),
    [kartRef],
  );
}

function PusulaKarti({ pusula, secimId, secimAd, gizli, adres, oyKullanildi, makbuz, oyVerildi, durumuYenile, sira, toplam }) {
  const [secilen, setSecilen] = useState(null);
  const [makbuzGorunsun, setMakbuzGorunsun] = useState(false);
  const [onayAsamasi, setOnayAsamasi] = useState(false);
  const [gonderim, setGonderim] = useState({ durum: "bos" }); // bos | imza | yaziliyor | hata
  // Oy zincire yazılınca form kaybolur, makbuz ise ~2 sn sonra gelir. Arada kart kısalıp sayfa
  // yukarı kaymasın diye formun yüksekliği saklanır; kart bu pusulada bu boydan hiç kısalmaz.
  const kartRef = useRef(null);
  const [sabitYukseklik, setSabitYukseklik] = useState(null);
  const konumKilidi = useKonumKilidi(kartRef);
  // Oy zincire yazılınca form bir anda kaybolmasın: önce sakince solar, sonra adımlar ve makbuz gelir
  const [gidiyor, setGidiyor] = useState(false);
  const gecisZamanlayici = useRef(null);
  useEffect(() => () => clearTimeout(gecisZamanlayici.current), []);
  // Makbuz göründükten kısa süre sonra kilit bırakılır (makbuz yerine oturmuş olur)
  useEffect(() => {
    if (!makbuzGorunsun) return;
    const z = setTimeout(konumKilidi.birak, 1200);
    return () => clearTimeout(z);
  }, [makbuzGorunsun, konumKilidi]);

  // Daha önce kullanılmış pusula (sayfa yenilenince ya da sonradan dönülünce): oy verdikten hemen sonraki
  // sonuç görünümüyle aynı dil. Üstte "✓ Oy kullanıldı", altında kayıt satırı ve makbuz bağlantısı.
  if (oyKullanildi && !makbuz) {
    return (
      <div className="pusula">
        <PusulaUst
          pusula={pusula}
          sira={sira}
          toplam={toplam}
          sag={gizli ? <span className="ikonlu"><Lock className="ikon" aria-hidden="true" /> Zarf atıldı</span> : <span className="ikonlu"><Check className="ikon" aria-hidden="true" /> Oy kullanıldı</span>}
        />
        <div className="pusula-govde">
          <h3>{pusula.baslik}</h3>
          <div className="sayim-ozet ayni pusula-kayit-satiri">
            <span className="sayim-ozet-simge" aria-hidden="true"><Check className="ikon" strokeWidth={3} /></span>
            <span>
              <strong>{gizli ? "Zarfınız sandıkta." : "Oyunuz zincire kaydedildi."}</strong>{" "}
              {gizli ? "Oylama bitince zarfınızı açma koduyla açarsınız." : "Bu kayıt silinemez ve değiştirilemez."}
            </span>
          </div>
          {gizli ? (
            <AtilmisZarf pusula={pusula} secimId={secimId} secimAd={secimAd} adres={adres} />
          ) : (
            <div className="pusula-alt">
              <span className="pusula-secim-ozeti">Her pusulada yalnızca bir kez oy verilebilir.</span>
              <Link to="/cuzdanim" className="dugme dugme-kucuk dugme-ikincil">
                Makbuzu gör
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (oyKullanildi || makbuz) {
    return (
      <div className={`pusula${makbuz ? " pusula-yeni-sonuc" : ""}`} ref={kartRef} style={sabitYukseklik ? { minHeight: sabitYukseklik } : undefined}>
        <PusulaUst pusula={pusula} sira={sira} toplam={toplam} sag={gizli ? <span className="ikonlu"><Lock className="ikon" aria-hidden="true" /> Zarf atıldı</span> : <span className="ikonlu"><Check className="ikon" aria-hidden="true" /> Oy kullanıldı</span>} />
        <div className="pusula-govde">
          <h3>{pusula.baslik}</h3>
          {gizli ? (
            makbuz ? (
              <>
                <OyYolculugu
                  asama={4}
                  blokNo={makbuz.blokNo}
                  canlandir
                  adimlar={ZARF_ADIMLARI}
                  onBitti={() => setMakbuzGorunsun(true)}
                />
                {makbuzGorunsun && (
                  <ZarfMakbuzu
                    acmaKodu={makbuz.acmaKodu}
                    secimId={secimId}
                    secenek={makbuz.secenek}
                    pusulaBaslik={pusula.baslik}
                    secimAd={secimAd}
                    islemKodu={makbuz.islemKodu}
                  />
                )}
              </>
            ) : (
              <AtilmisZarf pusula={pusula} secimId={secimId} secimAd={secimAd} adres={adres} />
            )
          ) : makbuz ? (
            <>
              <OyYolculugu asama={4} blokNo={makbuz.blokNo} canlandir onBitti={() => setMakbuzGorunsun(true)} />
              {makbuzGorunsun && (
                <>
                  <p className="pusula-kullanildi">
                    <CamEtiket buyuk>Oyunuz blokzincire kaydedildi · artık değiştirilemez</CamEtiket>
                  </p>
                  <OyMakbuzu
                    islemKodu={makbuz.islemKodu}
                    blokNo={makbuz.blokNo}
                    secenek={makbuz.secenek}
                    pusulaBaslik={pusula.baslik}
                    secimAd={secimAd}
                  />
                </>
              )}
            </>
          ) : (
            <p className="soluk" style={{ margin: "8px 0 0" }}>
              Bu pusulada oyunuzu kullandınız. Her pusulada yalnızca bir kez oy verilebilir.
            </p>
          )}
        </div>
      </div>
    );
  }

  const tamamla = (islemKodu, makbuz, zarf) => {
    if (kartRef.current) setSabitYukseklik(kartRef.current.offsetHeight);
    const bilgi = {
      islemKodu,
      blokNo: makbuz?.blockNumber,
      secenek: pusula.secenekler[secilen],
      acmaKodu: zarf?.acmaKodu,
    };
    if (hareketAzalt()) return oyVerildi(pusula.id, bilgi);
    // Önce form solar (0,35 sn), sonra kart sonuç görünümüne geçer
    setGidiyor(true);
    clearTimeout(gecisZamanlayici.current);
    gecisZamanlayici.current = setTimeout(() => oyVerildi(pusula.id, bilgi), 350);
  };

  const gonder = async () => {
    let arayuz;
    let zarf = null;
    try {
      konumKilidi.kilitle(); // gönderim boyunca kart ekranda olduğu yerde kalsın
      setGonderim({ durum: "imza" });
      // Gizli oy: zarfı tarayıcıda hazırla ve açma kodunu GÖNDERMEDEN ÖNCE sakla
      zarf = gizli ? zarfHazirla(pusula.id, adres, secilen) : null;
      if (zarf) await zarfiSakla(pusula.id, adres, { acmaKodu: zarf.acmaKodu, secenek: pusula.secenekler[secilen] });
      const islem = await cuzdanlaCalistir((sozlesme) => {
        arayuz = sozlesme.interface;
        return zarf ? sozlesme.zarfAt(pusula.id, zarf.zarf) : sozlesme.oyVer(pusula.id, secilen);
      });
      setGonderim({ durum: "yaziliyor", islemKodu: islem.hash });
      const kayit = await onayBekle(islem); // blokzincire yazılmasını (sınırlı süre) bekle
      tamamla(islem.hash, kayit, zarf);
    } catch (hata) {
      if (hata?.name === "IslemBeklemede")
        setGonderim({ durum: "beklemede", islemKodu: hata.islemKodu, zarf, mesaj: hataMesaji(hata) });
      else {
        konumKilidi.birak();
        setGonderim({ durum: "hata", mesaj: hataMesaji(hata, arayuz) });
        // Seçmen bu pusulada başka bir sekmeden ya da cihazdan zaten oy vermiş olabilir: durumu zincirden
        // yeniden oku; öyleyse kart "Oy kullanıldı" görünümüne geçer (reddetme gibi diğer hatalarda bir şey değişmez)
        durumuYenile?.();
      }
    }
  };

  // Beklemedeki işlemin gerçek durumunu zincirden okur (yeniden GÖNDERMEZ)
  const durumuKontrolEt = async () => {
    const { islemKodu, zarf } = gonderim;
    setGonderim((g) => ({ ...g, kontrol: true }));
    try {
      const { makbuz, agda } = await islemDurumu(islemKodu);
      if (makbuz?.status === 1) return tamamla(islemKodu, makbuz, zarf);
      if (makbuz) return setGonderim({ durum: "hata", mesaj: hataMesaji(geriCevrildi(islemKodu)) });
      setGonderim((g) => ({
        ...g,
        kontrol: false,
        sonKontrol: new Date().toLocaleTimeString("tr-TR"),
        mesaj: hataMesaji(new IslemBeklemede(islemKodu, agda)),
      }));
    } catch (hata) {
      setGonderim((g) => ({ ...g, kontrol: false, mesaj: hataMesaji(hata) }));
    }
  };

  const mesgul = gonderim.durum === "imza" || gonderim.durum === "yaziliyor";
  const beklemede = gonderim.durum === "beklemede";

  return (
    <div className={`pusula${gidiyor ? " pusula-gidiyor" : ""}`} ref={kartRef}>
      <PusulaUst pusula={pusula} sira={sira} toplam={toplam} />
      <div className="pusula-govde">
      <h3>{pusula.baslik}</h3>
      <p className="pusula-yonerge">
        Tek bir seçenek işaretleyin.{" "}
        {gizli
          ? "Onayladığınızda zarfınız blokzincire atılır; oylama bitene kadar seçiminizi kimse göremez."
          : "Onayladığınızda oyunuz blokzincire yazılır ve değiştirilemez."}
      </p>

      <fieldset className="pusula-adaylar" disabled={onayAsamasi}>
        <legend className="sr-only">{pusula.baslik} seçenekleri</legend>
        {pusula.secenekler.map((s, i) => (
          <label key={s} className={`pusula-aday${secilen === i ? " secili" : ""}`}>
            <input
              type="radio"
              className="sr-only"
              name={`pusula-${pusula.id}`}
              checked={secilen === i}
              onChange={() => setSecilen(i)}
            />
            <span className="pusula-aday-simge" aria-hidden="true">
              {secenekSimgesi(s, pusula.tur === "referandum")}
            </span>
            <span className="pusula-aday-ad">
              <b>{s}</b>
              <small>
                {pusula.tur === "referandum" ? "Seçenek" : "Aday"} {String(i + 1).padStart(2, "0")}
              </small>
            </span>
            <span className="pusula-aday-isaret" aria-hidden="true">
              {secilen === i && <Check className="ikon" strokeWidth={3} />}
            </span>
          </label>
        ))}
      </fieldset>

      {!onayAsamasi ? (
        <div className="pusula-alt">
          <span className="pusula-secim-ozeti">
            <Lock className="ikon" aria-hidden="true" />
            {secilen === null ? (
              "Henüz bir seçenek işaretlemediniz."
            ) : (
              <span>
                Seçiminiz: <b>{pusula.secenekler[secilen]}</b>
              </span>
            )}
          </span>
          <button className="dugme" disabled={secilen === null} onClick={() => setOnayAsamasi(true)}>
            Devam et <ArrowRight className="ikon" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="alt-kart">
          <p style={{ marginTop: 0 }}>
            <strong>“{pusula.secenekler[secilen]}”</strong> seçeneğine oy vermek üzeresiniz. Oy verildikten sonra{" "}
            <strong>değiştirilemez.</strong>
            {!gizli && (
              <span className="kucuk soluk">
                {" "}
                Açık oy: seçiminiz cüzdan adresinizle birlikte zincire herkese açık yazılır.
              </span>
            )}
            {gizli && (
              <span className="kucuk soluk">
                {" "}
                Kapalı zarf: seçiminiz oylama sürerken kimseye görünmez; oylama bitince zarfınızı açmanız gerekecek.
                Açtığınızda seçiminiz cüzdan adresinizle birlikte herkese açık olur.
              </span>
            )}
          </p>
          <div className="satir">
            <button className="dugme" onClick={gonder} disabled={mesgul || beklemede}>
              {gonderim.durum === "imza" ? "Cüzdanda onay bekleniyor…" : gonderim.durum === "yaziliyor" ? "Blokzincire yazılıyor…" : "Onayla ve gönder"}
            </button>
            <button
              className="dugme dugme-ikincil"
              disabled={mesgul || beklemede}
              onClick={() => {
                setOnayAsamasi(false);
                setGonderim({ durum: "bos" });
              }}
            >
              Geri dön
            </button>
          </div>
          {gonderim.durum === "imza" && (
            <p className="soluk kucuk" style={{ marginBottom: 0 }}>
              MetaMask penceresinde işlemi onaylayın.
            </p>
          )}
          {mesgul && <OyYolculugu asama={gonderim.durum === "imza" ? 0 : 2} adimlar={gizli ? ZARF_ADIMLARI : undefined} />}
          {gonderim.durum === "hata" && (
            <div className="bosluk-ust">
              <HataKutusu>{gonderim.mesaj}</HataKutusu>
            </div>
          )}
          {beklemede && (
            <div className="bilgi-kutusu uyari bosluk-ust" role="status">
              <p style={{ marginTop: 0, overflowWrap: "anywhere" }}>{gonderim.mesaj}</p>
              {gonderim.sonKontrol && <p className="kucuk soluk">Son kontrol: {gonderim.sonKontrol} · işlem hâlâ bekliyor.</p>}
              <button type="button" className="dugme dugme-kucuk" onClick={durumuKontrolEt} disabled={gonderim.kontrol}>
                {gonderim.kontrol ? "Kontrol ediliyor…" : "Durumu kontrol et"}
              </button>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}

/**
 * Bağlı cüzdan bu seçimin listesinde değilse: bu bir hata değil, bilgi.
 * Kullanıcıya bu cüzdanla oy verebileceği DİĞER seçimleri gösterir.
 */
function ListedeDegil({ adres, secimId }) {
  const { veri: digerleri } = useVeri(
    async () => {
      const secimler = await secimleriGetir();
      const liste = (await oyVerebilecegimSecimler(adres, secimler)).filter((s) => s.secimId !== secimId);
      // Kart tasarımı için seçimin tüm bilgisini de ekle
      // Yalnızca bekleyen pusulası olan seçimler: oyunu kullanmış olduğu seçime yönlendirmenin anlamı yok
      return liste
        .filter((s) => s.bekleyen > 0)
        .map((s) => ({ ...s, secim: secimler.find((x) => x.id === s.secimId) }))
        .filter((s) => s.secim);
    },
    [adres, secimId],
    0,
    null,
    { sahip: adres },
  );
  return (
    <>
      <DurumSatiri ton="hata" baslik="Bu seçimde oy hakkınız yok.">
        Bağlı cüzdan (<Adres adres={adres} />) bu seçimin seçmen listesinde kayıtlı değil. Listeyi seçimin yöneticisi veya
        bölge görevlisi hazırlar.
      </DurumSatiri>
      {digerleri && digerleri.length > 0 && (
        <section className="bolum diger-secimler">
          <div className="bolum-basligi">
            <h2>Oy verebileceğiniz diğer seçimler</h2>
          </div>
          <div className="secim-kartlari">
            {digerleri.map((s, i) => (
              <SecimKarti key={s.secimId} secim={s.secim} sira={i} bekleyen={s.bekleyen} />
            ))}
          </div>
        </section>
      )}
      {digerleri && digerleri.length === 0 && (
        <p className="seffaf-not diger-yok">
          <span>Oylaması süren başka bir seçimde bekleyen oyunuz yok.</span>
          <Link to="/cuzdanim">Cüzdanım</Link>
        </p>
      )}
    </>
  );
}

/** Diğer sayfalardaki gibi tek satırlık durum: renkli nokta + kalın başlık + kısa açıklama + (varsa) düğme. */
function DurumSatiri({ ton = "", baslik, children, eylem }) {
  return (
    <div className={`genel-durum ${ton}`} role="status">
      <span className="genel-durum-nokta" aria-hidden="true" />
      <span className="genel-durum-metin">
        <strong>{baslik}</strong> {children}
      </span>
      {eylem}
    </div>
  );
}

function CuzdanGerekli() {
  const { cuzdanVar, adres, agDogru, bekleniyor, bagla, agiDegistir } = useCuzdan();
  if (!cuzdanVar)
    return (
      <DurumSatiri ton="uyari" baslik="Cüzdan bulunamadı." eylem={<MetaMaskKur />}>
        Oy vermek için tarayıcınızda MetaMask cüzdanı kurulu olmalı; kurduktan sonra bu sayfayı yenileyin.
      </DurumSatiri>
    );
  if (!adres)
    return (
      <DurumSatiri
        ton="uyari"
        baslik="Cüzdan bağlı değil."
        eylem={
          <button className="dugme dugme-kucuk" onClick={bagla} disabled={bekleniyor}>
            Cüzdan bağla
          </button>
        }
      >
        Bağlayınca site, seçmen listesinde olup olmadığınızı kendisi kontrol eder.
      </DurumSatiri>
    );
  if (!agDogru)
    return (
      <DurumSatiri
        ton="uyari"
        baslik="Cüzdanınız başka bir ağda."
        eylem={
          <button className="dugme dugme-kucuk" onClick={agiDegistir}>
            Demo ağına geç
          </button>
        }
      >
        Oy vermek için AçıkSandık demo ağına geçin.
      </DurumSatiri>
    );
  return null;
}

function OyVerIcerik({ secim }) {
  const { adres, agDogru } = useCuzdan();
  const [yenile, setYenile] = useState(0);
  const [seciliId, setSeciliId] = useState(null);
  const [makbuzlar, setMakbuzlar] = useState({}); // pusulaId → { islemKodu, blokNo, secenek } (bu oturumda verilen oylar)
  const { veri: durum, yukleniyor, hata } = useVeri(
    () => secmenDurumuGetir(secim.id, adres),
    [secim.id, adres, yenile],
    0,
    null,
    { sahip: adres },
  );

  if (secim.asama === "hazirlik")
    return (
      <DurumSatiri ton="uyari" baslik="Oylama henüz başlamadı.">
        Seçim başladığında bu sayfadan oy verebilirsiniz.
      </DurumSatiri>
    );
  if (secim.asama === "acilis") return <ZarfAcma secim={secim} />;
  if (secim.asama === "bitti")
    return (
      <DurumSatiri
        baslik="Oylama bitti."
        eylem={
          <Link to={`/secim/${secim.id}/sonuclar`} className="dugme dugme-kucuk">
            Sonuçları gör <ArrowRight className="ikon" aria-hidden="true" />
          </Link>
        }
      >
        Artık oy verilemez.
      </DurumSatiri>
    );
  if (secim.asama === "iptal") return <DurumSatiri baslik="Bu seçim iptal edildi.">Oy verilemez.</DurumSatiri>;

  if (!adres || !agDogru) return <CuzdanGerekli />;
  if (yukleniyor && !durum) return <Yukleniyor />;
  if (hata) return <HataKutusu>Seçmen bilgisi okunamadı: {hata.message}</HataKutusu>;

  if (!durum?.bolgeId) return <ListedeDegil adres={adres} secimId={secim.id} />;

  const bolge = secim.bolgeler.find((b) => b.id === durum.bolgeId);
  const eksikListeler = secim.bolgeler.filter((b) => !b.listeTamam);
  const gecerliPusulalar = secim.pusulalar.filter((p) => p.bolgeler.length === 0 || p.bolgeler.includes(bolge.id));
  // Seçmenin bölgesinde hiçbir pusula geçerli değilse (yönetici o bölgeye pusula tanımlamamışsa) oy verilecek bir şey yok
  if (gecerliPusulalar.length === 0)
    return (
      <DurumSatiri ton="uyari" baslik="Bölgenizde geçerli pusula yok.">
        Bu cüzdan {bolge.ad} seçmeni olarak kayıtlı, ama seçimin hiçbir pusulası bu bölgede geçerli değil; oy
        verilecek bir pusula yok. Pusulaların hangi bölgelerde geçerli olduğunu seçimin yöneticisi belirler.
      </DurumSatiri>
    );
  const kullanildiMi = (id) => durum.oyKullandigiPusulalar.includes(id) || Boolean(makbuzlar[id]);
  const kullanilan = gecerliPusulalar.filter((p) => kullanildiMi(p.id)).length;
  // Liste sırası sabit kalır (oy verilince pusula yer değiştirmez); ilk açılışta ilk bekleyen pusula seçilir
  const sirali = gecerliPusulalar;
  const ilkBekleyen = gecerliPusulalar.find((p) => !durum.oyKullandigiPusulalar.includes(p.id));
  const oyVerildi = (pusulaId, makbuz) => {
    setSeciliId(pusulaId); // makbuz animasyonu görünür kalsın; liste yeniden sıralanınca başka pusulaya atlamasın
    setMakbuzlar((m) => ({ ...m, [pusulaId]: makbuz }));
    setYenile((y) => y + 1); // seçmen durumunu zincirden yeniden oku
  };

  const secili = gecerliPusulalar.find((p) => p.id === seciliId) ?? ilkBekleyen ?? sirali[0];
  const tumu = kullanilan >= gecerliPusulalar.length;

  return (
    <>
      {eksikListeler.length > 0 && (
        <div className="bilgi-kutusu hata">
          Seçimin tüm bölgelerinin seçmen listesi tamamlanmadığı için şu an hiç kimse oy kullanamıyor (eksik:{" "}
          {eksikListeler.map((b) => b.ad).join(", ")}).
        </div>
      )}
      <div className="oy-kabini">
        <aside className="kabin-sol">
          <div className="kabin-secmen">
            <span
              className="cuzdan-avatar kabin-avatar"
              aria-hidden="true"
              style={avatarStili(adres)}
            />
            <div className="kabin-secmen-kim">
              <strong>{bolge.ad} seçmeni</strong>
              <Adres adres={adres} />
            </div>
          </div>
          <p className="kabin-kanit">
            Bu cüzdan, <Terim ad="akilliSozlesme">akıllı sözleşmede</Terim> {bolge.ad} seçmeni olarak kayıtlı.
          </p>
          <div className="kabin-liste-ust">
            <span>Pusulalarınız</span>
            <strong className={tumu ? "tamam" : ""}>
              {kullanilan} / {gecerliPusulalar.length}
            </strong>
          </div>
          <div className="kabin-ilerleme" aria-hidden="true">
            <i style={{ width: `${gecerliPusulalar.length ? (kullanilan / gecerliPusulalar.length) * 100 : 0}%` }} />
          </div>
          <ol className="kabin-liste">
            {sirali.map((p, i) => {
              const kullanildi = kullanildiMi(p.id);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className={`${p.id === secili.id ? "secili" : ""}${kullanildi ? " kullanildi" : ""}`}
                    onClick={() => setSeciliId(p.id)}
                    aria-current={p.id === secili.id ? "true" : undefined}
                  >
                    <span className="kabin-isaret" aria-hidden="true">
                      {kullanildi ? <Check className="ikon" /> : i + 1}
                    </span>
                    <span className="kabin-ad">{p.baslik}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {tumu && (
            <div className="kabin-tamam">
              <Check className="ikon" aria-hidden="true" /> Tüm oylarınızı kullandınız
            </div>
          )}
        </aside>
        <div className="kabin-sag">
          <PusulaKarti
            key={secili.id}
            pusula={secili}
            secimId={secim.id}
            secimAd={secim.ad}
            gizli={secim.gizli}
            adres={adres}
            oyKullanildi={durum.oyKullandigiPusulalar.includes(secili.id)}
            makbuz={makbuzlar[secili.id]}
            oyVerildi={oyVerildi}
            durumuYenile={() => setYenile((y) => y + 1)}
            sira={sirali.findIndex((p) => p.id === secili.id) + 1}
            toplam={sirali.length}
          />
          {(() => {
            const sonraki = sirali.find((p) => p.id !== secili.id && !kullanildiMi(p.id));
            return kullanildiMi(secili.id) && sonraki ? (
              <button type="button" className="dugme kabin-sonraki" onClick={() => setSeciliId(sonraki.id)}>
                Sıradaki pusula: {sonraki.baslik} <ArrowRight className="ikon" aria-hidden="true" />
              </button>
            ) : null;
          })()}
        </div>
      </div>
    </>
  );
}

export default function OyVer() {
  return <SecimSayfasi>{(secim) => <OyVerIcerik secim={secim} />}</SecimSayfasi>;
}
