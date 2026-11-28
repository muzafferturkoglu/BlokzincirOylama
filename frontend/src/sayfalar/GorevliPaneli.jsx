// GÖREVLİ PANELİ: yetkili olunan bölgelerin seçmen listelerini yükleme.
//
// Akış (her bölge için):
//   1) CSV dosyası seçilir veya adresler yapıştırılır.
//   2) Site listeyi bilgisayarda kontrol eder: hatalı satırlar, tekrarlar, başka bölgelerle çakışma.
//   3) "Blokzincire yükle": önce seçmen sayısı (1 işlem), sonra adresler
//      500'lük parçalar hâlinde sözleşmeye kaydedilir (her parça 1 işlem).
//   4) Kaydedilen sayı = beyan edilen sayı olunca liste TAMAM olur.

import { Check, Upload, ArrowRight } from "lucide-react";
import { useState } from "react";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, IlerlemeCubugu, HataKutusu, CamEtiket, MetaMaskKur } from "../bilesenler/Ortak.jsx";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { cuzdanlaCalistir } from "../veri/cuzdan.js";
import { onayBekle } from "../veri/islem.js";
import { bolgeListesiniOku } from "../veri/kaynak.js";
import { listeyiAyikla, PARCA } from "../yardimcilar/secmenListesi.js";
import { hataMesaji } from "../yardimcilar/hataMesajlari.js";
import YoneticiAyarlari from "../bilesenler/YoneticiAyarlari.jsx";
import { sayi } from "../yardimcilar/bicim.js";

const ayni = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();

function ListeYukleyici({ secim, bolge, yenile }) {
  const [metin, setMetin] = useState("");
  const [onizleme, setOnizleme] = useState(null); // listeyiAyikla sonucu + çakışmalar
  const [yukleme, setYukleme] = useState(null); // { yapilan, toplam, hata, bitti }

  const [surukleniyor, setSurukleniyor] = useState(false);
  const [dosyaAdi, setDosyaAdi] = useState(null);
  const dosyaSecildi = async (e) => {
    const dosya = e.target.files?.[0];
    if (dosya) {
      setDosyaAdi(dosya.name);
      setMetin(await dosya.text());
    }
  };

  const kontrolEt = async () => {
    const sonuc = listeyiAyikla(metin);
    // Çift kayıt kontrolü: aynı adres bu seçimin başka bir bölgesinde de var mı?
    const cakismalar = [];
    for (const diger of secim.bolgeler) {
      if (diger.id === bolge.id || diger.yayinlananSayisi === 0) continue;
      const { adresler } = await bolgeListesiniOku(diger.id);
      const kume = new Set(adresler.map((a) => a.toLowerCase()));
      sonuc.adresler.filter((a) => kume.has(a.toLowerCase())).forEach((a) => cakismalar.push({ adres: a, bolge: diger.ad }));
    }
    setOnizleme({ ...sonuc, cakismalar });
    setYukleme(null);
  };

  const yukle = async () => {
    const { adresler } = onizleme;
    const parcalar = [];
    for (let i = 0; i < adresler.length; i += PARCA) parcalar.push(adresler.slice(i, i + PARCA));
    const toplam = 1 + parcalar.length;
    setYukleme({ yapilan: 0, toplam });

    let arayuz;
    const gonder = async (cagri) => {
      const islem = await cuzdanlaCalistir((c) => {
        arayuz = c.interface;
        return cagri(c);
      });
      await onayBekle(islem);
      setYukleme((y) => ({ ...y, yapilan: y.yapilan + 1 }));
    };

    try {
      // 1) Seçmen sayısı (önceki liste varsa tüm kayıtlarıyla geçersiz olur)
      await gonder((c) => c.secmenListesiBaslat(bolge.id, adresler.length));
      // 2) Adresleri sözleşmeye kaydet (her parça ayrıca herkese açık not olarak yayınlanır)
      for (const parca of parcalar) await gonder((c) => c.secmenleriYayinla(bolge.id, parca));
      setYukleme((y) => ({ ...y, bitti: true }));
      setOnizleme(null);
      setMetin("");
      yenile();
    } catch (hata) {
      setYukleme((y) => ({ ...y, hata: hataMesaji(hata, arayuz) }));
      yenile();
    }
  };

  const yukleniyor = yukleme && !yukleme.bitti && !yukleme.hata;

  return (
    <div className="alt-kart bosluk-ust">
      <strong>Seçmen listesi yükle</strong>
      <p className="soluk kucuk">
        Yalnızca <strong>cüzdan adresleri</strong> (her satıra bir adres; CSV'de ilk sütun). İsim, kimlik numarası gibi kişisel
        bilgiler blokzincire <strong>yazılmaz</strong>. Yeni liste öncekinin yerine geçer.
      </p>

      <label
        htmlFor={`dosya-${bolge.id}`}
        className={`birakma-alani${surukleniyor ? " uzerinde" : ""}${dosyaAdi ? " dolu" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setSurukleniyor(true);
        }}
        onDragLeave={() => setSurukleniyor(false)}
        onDrop={async (e) => {
          e.preventDefault();
          setSurukleniyor(false);
          const dosya = e.dataTransfer.files?.[0];
          if (dosya && !yukleniyor) {
            setDosyaAdi(dosya.name);
            setMetin(await dosya.text());
            setOnizleme(null);
          }
        }}
      >
        <span className="birakma-simge" aria-hidden="true">{dosyaAdi ? <Check className="ikon" strokeWidth={3} /> : <Upload className="ikon" />}</span>
        <span>
          <strong>{dosyaAdi ?? "CSV dosyasını buraya sürükleyin"}</strong>
          <span className="soluk kucuk"> {dosyaAdi ? "· başka dosya için tekrar bırakın ya da tıklayın" : "ya da tıklayıp seçin"}</span>
        </span>
        <input
          id={`dosya-${bolge.id}`}
          className="sr-only"
          type="file"
          accept=".csv,.txt,text/csv,text/plain"
          onChange={dosyaSecildi}
          disabled={yukleniyor}
        />
      </label>
      <div className="alan">
        <label htmlFor={`metin-${bolge.id}`}>…veya adresleri buraya yapıştırın</label>
        <textarea
          id={`metin-${bolge.id}`}
          value={metin}
          onChange={(e) => {
            setMetin(e.target.value);
            setOnizleme(null);
          }}
          placeholder={"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\n0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"}
          spellCheck={false}
          disabled={yukleniyor}
        />
      </div>
      <button className="dugme dugme-ikincil" onClick={kontrolEt} disabled={!metin.trim() || yukleniyor}>
        Listeyi kontrol et
      </button>

      {onizleme && (
        <div className="bosluk-ust">
          <div className={`bilgi-kutusu ${onizleme.adresler.length > 0 ? "basari" : "hata"}`}>
            <strong>{sayi(onizleme.adresler.length)} geçerli adres</strong> bulundu.
            {onizleme.tekrarlar.length > 0 && <> {onizleme.tekrarlar.length} tekrar eden adres çıkarıldı.</>}
            {onizleme.adresler.length > 0 && (
              <div className="kucuk">
                Blokzincire {1 + Math.ceil(onizleme.adresler.length / PARCA)} işlemle yüklenecek (cüzdanda her biri ayrı onaylanır).
              </div>
            )}
          </div>
          {onizleme.hataliSatirlar.length > 0 && (
            <div className="bilgi-kutusu uyari">
              <strong>{onizleme.hataliSatirlar.length} satır geçerli bir adres değil ve atlanacak:</strong>
              <ul className="hata-listesi">
                {onizleme.hataliSatirlar.slice(0, 5).map((h) => (
                  <li key={h.satir}>
                    {h.satir}. satır: <code>{h.metin.slice(0, 50)}</code>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {onizleme.cakismalar.length > 0 && (
            <div className="bilgi-kutusu hata">
              <strong>Çift kayıt:</strong> {onizleme.cakismalar.length} adres bu seçimin başka bir bölgesinde zaten kayıtlı.
              Akıllı sözleşme bu yüklemeyi reddeder; önce bu adresleri listeden çıkarın.
              <ul className="hata-listesi">
                {onizleme.cakismalar.slice(0, 5).map((c) => (
                  <li key={c.adres}>
                    <span className="ikonlu"><Adres adres={c.adres} /> <ArrowRight className="ikon" aria-hidden="true" /> {c.bolge}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {onizleme.adresler.length > 0 && (
            <button className="dugme bosluk-ust" onClick={yukle} disabled={yukleniyor || onizleme.cakismalar.length > 0}>
              {yukleniyor ? "Yükleniyor…" : `${sayi(onizleme.adresler.length)} seçmeni blokzincire yükle`}
            </button>
          )}
        </div>
      )}

      {yukleme && (
        <div className="bosluk-ust">
          <div className="cubuk-ust">
            <span>{yukleme.bitti ? "Yükleme tamamlandı" : "İşlemler"}</span>
            <span className="cubuk-deger">
              {yukleme.yapilan} / {yukleme.toplam}
            </span>
          </div>
          <IlerlemeCubugu deger={yukleme.yapilan} toplam={yukleme.toplam} etiket="Liste yükleme ilerlemesi" />
          {yukleniyor && <p className="soluk kucuk">Cüzdanınızda sıradaki işlemi onaylayın.</p>}
          {yukleme.bitti && (
            <div className="bosluk-ust">
              <CamEtiket buyuk>Liste blokzincire yüklendi ve tamamlandı</CamEtiket>
            </div>
          )}
          {yukleme.hata && (
            <div className="bosluk-ust">
              <HataKutusu>
                {yukleme.hata}
                <div className="kucuk">Liste yarım kaldıysa yeniden yükleyebilirsiniz; yeni yükleme eskisinin yerine geçer.</div>
              </HataKutusu>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BolgeKarti({ secim, bolge, yetkili, yenile }) {
  const kilitli = secim.asama !== "hazirlik";
  const durum = bolge.listeTamam
    ? { sinif: "rozet-durum-iyi", metin: "Liste tamam" }
    : bolge.secmenSayisi === 0
      ? { sinif: "rozet-notr", metin: "Liste yüklenmedi" }
      : { sinif: "rozet-durum-kotu", metin: "Yayın yarım kaldı" };

  return (
    <div className="kart">
      <div className="bolum-basligi">
        <h3 style={{ margin: 0 }}>{bolge.ad}</h3>
        <span className={`rozet ${durum.sinif}`}>{durum.metin}</span>
      </div>
      <p className="soluk kucuk">
        Görevli: {bolge.gorevli ? <Adres adres={bolge.gorevli} /> : "atanmamış (listeyi yönetici yükler)"}
      </p>

      {bolge.secmenSayisi > 0 && (
        <>
          <div className="cubuk-ust">
            <span>Sözleşmeye kaydedilen adresler</span>
            <span className="cubuk-deger">
              {sayi(bolge.yayinlananSayisi)} / {sayi(bolge.secmenSayisi)}
            </span>
          </div>
          <IlerlemeCubugu deger={bolge.yayinlananSayisi} toplam={bolge.secmenSayisi} etiket="Liste yayın ilerlemesi" />
          {!bolge.listeTamam && (
            <p className="kucuk" style={{ color: "var(--hata)" }}>
              Seçimin tüm bölgelerinin listesi tamamlanmadan seçimde kimse oy kullanamaz.
            </p>
          )}
        </>
      )}

      {kilitli ? (
        <p className="soluk kucuk" style={{ marginBottom: 0 }}>
          {secim.asama === "iptal" ? "Seçim iptal edildi." : "Oylama başladı;"} seçmen listesi artık değiştirilemez.
        </p>
      ) : yetkili ? (
        <ListeYukleyici secim={secim} bolge={bolge} yenile={yenile} />
      ) : (
        <p className="soluk kucuk" style={{ marginBottom: 0 }}>
          Bu bölgenin listesini yalnızca seçimin yöneticisi veya bölgenin görevlisi yükleyebilir.
        </p>
      )}
    </div>
  );
}

export default function GorevliPaneli() {
  const { adres, agDogru, cuzdanVar, bagla, agiDegistir } = useCuzdan();
  return (
    <SecimSayfasi>
      {(secim, yenile) => {
        const baglandi = adres && agDogru;
        const yonetici = baglandi && ayni(adres, secim.yonetici);
        const yetkiliMi = (b) => yonetici || (baglandi && ayni(adres, b.gorevli));
        const yetkiliBolgeler = secim.bolgeler.filter(yetkiliMi);
        return (
          <>
            {!baglandi ? (
              <div className="bilgi-kutusu satir">
                <span>
                  {cuzdanVar
                    ? "Seçmen listesi yüklemek için cüzdanınızı bağlayın. Yetkili olduğunuz bölgeler otomatik belirlenir."
                    : "Seçmen listesi yüklemek için tarayıcınızda MetaMask cüzdanı kurulu olmalı; kurduktan sonra bu sayfayı yenileyin."}
                </span>
                {!cuzdanVar && <MetaMaskKur />}
                {cuzdanVar && !adres && (
                  <button className="dugme" onClick={bagla}>
                    Cüzdan bağla
                  </button>
                )}
                {cuzdanVar && adres && !agDogru && (
                  <button className="dugme" onClick={agiDegistir}>
                    Demo ağına geç
                  </button>
                )}
              </div>
            ) : !yonetici && yetkiliBolgeler.length === 0 ? (
              <div className="bilgi-kutusu uyari">
                Bağlı cüzdan (<Adres adres={adres} />) bu seçimin yöneticisi veya herhangi bir bölgesinin görevlisi değil.
              </div>
            ) : (
              <div className="bilgi-kutusu basari">
                {yonetici ? "Bu seçimin yöneticisisiniz: tüm bölgelerde yetkilisiniz." : `${yetkiliBolgeler.map((b) => b.ad).join(", ")} bölgesinin görevlisisiniz.`}
              </div>
            )}

            {yonetici && secim.asama === "hazirlik" && (
              <div className="bosluk-ust">
                <YoneticiAyarlari secim={secim} yenile={yenile} />
              </div>
            )}

            <div className="bosluk-ust">
              {secim.bolgeler.length === 0 ? (
                <p className="soluk">Bu seçimde bölge yok.</p>
              ) : (
                // Yetkili olunan bölgeler önce
                [...secim.bolgeler]
                  .sort((a, b) => Number(yetkiliMi(b)) - Number(yetkiliMi(a)))
                  .map((b) => <BolgeKarti key={b.id} secim={secim} bolge={b} yetkili={yetkiliMi(b)} yenile={yenile} />)
              )}
            </div>
          </>
        );
      }}
    </SecimSayfasi>
  );
}
