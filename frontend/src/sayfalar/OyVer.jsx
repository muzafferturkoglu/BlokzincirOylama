// OY VER: bağlı cüzdanın bölgesinde geçerli pusulalara oy verme.
//
// Akış:
//   1) Cüzdan bağlanır → site, seçmenin bölgesini sözleşmedeki seçmen kaydından okur.
//      (Oy hakkını sözleşme kendisi kontrol eder; seçmen bölge seçmez, kanıt göndermez.)
//   2) Seçmen bir seçenek işaretler → onay ekranı → cüzdanda imzalar.
//   3) İşlem blokzincire yazılınca "oy makbuzu" (işlem kodu) gösterilir.

import { avatarStili } from "../yardimcilar/bicim.js";
import { ArrowRight, Check, Lock, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, Yukleniyor, HataKutusu, CamEtiket } from "../bilesenler/Ortak.jsx";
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

/** Pusulanın siyah üst şeridi: "OY PUSULASI · 004" ve türü. */
function PusulaUst({ pusula, sag }) {
  return (
    <div className="pusula-ust">
      <span>Oy pusulası · {String(pusula.id).padStart(3, "0")}</span>
      <span>{sag ?? (pusula.tur === "referandum" ? "Referandum" : "Aday seçimi")}</span>
    </div>
  );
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

function PusulaKarti({ pusula, secimId, secimAd, gizli, adres, oyKullanildi, makbuz, oyVerildi }) {
  const [secilen, setSecilen] = useState(null);
  const [makbuzGorunsun, setMakbuzGorunsun] = useState(false);
  const [onayAsamasi, setOnayAsamasi] = useState(false);
  const [gonderim, setGonderim] = useState({ durum: "bos" }); // bos | imza | yaziliyor | hata

  // Daha önce kullanılmış pusula: soluk görünür, köşesinde yeşil mühür (içeriğin üstüne binmez)
  if (oyKullanildi && !makbuz) {
    return (
      <div className="pusula pusula-muhurlu">
        <div className="pusula-muhurlu-ust">
          <span className="soluk kucuk">Oy pusulası · {String(pusula.id).padStart(3, "0")}</span>
          <span className="soluk kucuk">{pusula.tur === "referandum" ? "Referandum" : "Aday seçimi"}</span>
        </div>
        <h3>{pusula.baslik}</h3>
        <div className="pusula-muhurlu-onay">
          <span className="pusula-muhurlu-tik" aria-hidden="true"><Check className="ikon" /></span>
          <div>
            <strong>{gizli ? "Zarfınız sandıkta" : "Oyunuz zincire kaydedildi"}</strong>
            <span>{gizli ? "Oylama bitince zarfınızı açma koduyla açarsınız." : "Bu kayıt silinemez ve değiştirilemez."}</span>
          </div>
        </div>
        {gizli ? (
          <AtilmisZarf pusula={pusula} secimId={secimId} secimAd={secimAd} adres={adres} />
        ) : (
          <div className="pusula-muhurlu-alt">
            <span className="soluk kucuk">Her pusulada yalnızca bir kez oy verilebilir.</span>
            <Link to="/cuzdanim" className="ikonlu">
              Makbuzu gör <ArrowRight className="ikon" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (oyKullanildi || makbuz) {
    return (
      <div className="pusula">
        <PusulaUst pusula={pusula} sag={gizli ? <span className="ikonlu"><Lock className="ikon" aria-hidden="true" /> Zarf atıldı</span> : <span className="ikonlu"><Check className="ikon" aria-hidden="true" /> Oy kullanıldı</span>} />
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

  const tamamla = (islemKodu, makbuz, zarf) =>
    oyVerildi(pusula.id, {
      islemKodu,
      blokNo: makbuz?.blockNumber,
      secenek: pusula.secenekler[secilen],
      acmaKodu: zarf?.acmaKodu,
    });

  const gonder = async () => {
    let arayuz;
    let zarf = null;
    try {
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
      else setGonderim({ durum: "hata", mesaj: hataMesaji(hata, arayuz) });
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
    <div className="pusula">
      <PusulaUst pusula={pusula} />
      <div className="pusula-govde">
      <h3>{pusula.baslik}</h3>
      <p className="soluk" style={{ margin: 0 }}>Tek bir seçenek işaretleyin.</p>

      <fieldset className="pusula-secenekleri" disabled={onayAsamasi} style={{ borderLeft: 0, borderRight: 0, borderBottom: 0, padding: 0 }}>
        <legend className="sr-only">{pusula.baslik} seçenekleri</legend>
        {pusula.secenekler.map((s, i) => (
          <label key={s} className="secenek">
            <input type="radio" name={`pusula-${pusula.id}`} checked={secilen === i} onChange={() => setSecilen(i)} />
            <span className="secenek-no">{String(i + 1).padStart(2, "0")}</span>
            <span>{s}</span>
            <span key={secilen === i ? "secili" : "bos"} className="secenek-isaret" aria-hidden="true">{secilen === i ? <X className="ikon" strokeWidth={3} /> : ""}</span>
          </label>
        ))}
      </fieldset>

      {!onayAsamasi ? (
        <button className="dugme" disabled={secilen === null} onClick={() => setOnayAsamasi(true)}>
          Devam et
        </button>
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
      return liste.map((s) => ({ ...s, secim: secimler.find((x) => x.id === s.secimId) })).filter((s) => s.secim);
    },
    [adres, secimId],
    0,
    null,
    { sahip: adres },
  );
  return (
    <>
      <div className="bilgi-kutusu">
        <strong>Bu seçimde oy hakkınız yok.</strong> Bağlı cüzdan (<Adres adres={adres} />) bu seçimin seçmen listesinde
        kayıtlı değil. Yalnızca seçmen listesindeki cüzdanlar oy verebilir; listeyi seçimin yöneticisi veya bölge görevlisi
        hazırlar.
      </div>
      {digerleri && digerleri.length > 0 && (
        <section className="bolum bosluk-ust">
          <div className="bolum-basligi bolum-cizgili">
            <h2>Bu cüzdanla oy verebileceğiniz seçimler</h2>
          </div>
          <div className="secim-kartlari">
            {digerleri.map((s, i) => (
              <SecimKarti key={s.secimId} secim={s.secim} sira={i} bekleyen={s.bekleyen} />
            ))}
          </div>
        </section>
      )}
      {digerleri && digerleri.length === 0 && (
        <p className="soluk bosluk-ust">Bu cüzdan, oylaması süren başka bir seçimin listesinde de yok.</p>
      )}
    </>
  );
}

function CuzdanGerekli() {
  const { cuzdanVar, adres, agDogru, bekleniyor, bagla, agiDegistir } = useCuzdan();
  if (!cuzdanVar)
    return (
      <div className="bilgi-kutusu uyari">
        Oy vermek için tarayıcınızda <strong>MetaMask</strong> cüzdanı kurulu olmalı.{" "}
        <a href="https://metamask.io/download/" target="_blank" rel="noreferrer">
          MetaMask'i indirin
        </a>
        , ardından bu sayfayı yenileyin.
      </div>
    );
  if (!adres)
    return (
      <div className="bilgi-kutusu satir">
        <span>Oy vermek için cüzdanınızı bağlayın. Site, seçmen listesinde olup olmadığınızı kendisi kontrol edecek.</span>
        <button className="dugme" onClick={bagla} disabled={bekleniyor}>
          Cüzdan bağla
        </button>
      </div>
    );
  if (!agDogru)
    return (
      <div className="bilgi-kutusu uyari satir">
        <span>Cüzdanınız başka bir ağda. Oy vermek için demo ağına geçin.</span>
        <button className="dugme" onClick={agiDegistir}>
          Demo ağına geç
        </button>
      </div>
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
    return <div className="bilgi-kutusu uyari">Oylama henüz başlamadı. Seçim başladığında bu sayfadan oy verebilirsiniz.</div>;
  if (secim.asama === "acilis") return <ZarfAcma secim={secim} />;
  if (secim.asama === "bitti")
    return (
      <div className="bilgi-kutusu">
        Oylama bitti; artık oy verilemez. <Link to={`/secim/${secim.id}/sonuclar`}>Sonuçları görün <ArrowRight className="ikon" aria-hidden="true" /></Link>
      </div>
    );
  if (secim.asama === "iptal") return <div className="bilgi-kutusu">Bu seçim iptal edildi.</div>;

  if (!adres || !agDogru) return <CuzdanGerekli />;
  if (yukleniyor && !durum) return <Yukleniyor />;
  if (hata) return <HataKutusu>Seçmen bilgisi okunamadı: {hata.message}</HataKutusu>;

  if (!durum?.bolgeId) return <ListedeDegil adres={adres} secimId={secim.id} />;

  const bolge = secim.bolgeler.find((b) => b.id === durum.bolgeId);
  const eksikListeler = secim.bolgeler.filter((b) => !b.listeTamam);
  const gecerliPusulalar = secim.pusulalar.filter((p) => p.bolgeler.length === 0 || p.bolgeler.includes(bolge.id));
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
