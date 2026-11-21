// GÖREVLİ PANELİ: yetkili olunan bölgelerin seçmen listeleri.
// Aşama 5'te görünüm; CSV yükleme Aşama 7'de, blokzincire gönderme Aşama 6'da eklenecek.

import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, IlerlemeCubugu } from "../bilesenler/Ortak.jsx";
import { sayi } from "../yardimcilar/bicim.js";

function BolgeListesiKarti({ bolge, kilitli }) {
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
            <span>Zincire yayınlanan adresler</span>
            <span className="cubuk-deger">
              {sayi(bolge.yayinlananSayisi)} / {sayi(bolge.secmenSayisi)}
            </span>
          </div>
          <IlerlemeCubugu deger={bolge.yayinlananSayisi} toplam={bolge.secmenSayisi} etiket="Liste yayın ilerlemesi" />
          {!bolge.listeTamam && (
            <p className="kucuk" style={{ color: "var(--hata)" }}>
              Liste tamamen yayınlanmadan bu bölgede kimse oy kullanamaz.
            </p>
          )}
        </>
      )}

      <div className="alt-kart bosluk-ust">
        <strong>Seçmen listesi yükle (CSV)</strong>
        <p className="soluk kucuk">
          Dosyada yalnızca cüzdan adresleri olmalı (her satıra bir adres). İsim, kimlik numarası gibi kişisel bilgiler
          blokzincire <strong>yazılmaz</strong>. Yeni liste, öncekinin yerine geçer.
        </p>
        <input type="file" accept=".csv,text/csv" disabled={kilitli} aria-label={`${bolge.ad} için CSV dosyası`} />
        <p className="soluk kucuk" style={{ marginBottom: 0 }}>
          {kilitli ? "Oylama başladığı için liste artık değiştirilemez." : "CSV yükleme Aşama 7'de etkinleşecek."}
        </p>
      </div>
    </div>
  );
}

export default function GorevliPaneli() {
  return (
    <SecimSayfasi>
      {(secim) => {
        const kilitli = secim.asama !== "hazirlik";
        return (
          <>
            <div className="bilgi-kutusu">
              Bu panelde <strong>yetkili olduğunuz bölgeler</strong> gösterilir: yöneticiyseniz tüm bölgeler, görevliyseniz
              yalnızca kendi bölgeniz. Cüzdan bağlantısıyla birlikte (Aşama 6) yetki otomatik belirlenecek; şimdilik tüm
              bölgeler gösteriliyor.
            </div>
            {kilitli && (
              <div className="bilgi-kutusu uyari">
                <strong>Kilitli:</strong> {secim.asama === "iptal" ? "Seçim iptal edildi." : "Oylama başladı."} Seçmen listeleri
                artık değiştirilemez.
              </div>
            )}
            <div className="bosluk-ust">
              {secim.bolgeler.length === 0 ? (
                <p className="soluk">Bu seçimde bölge yok.</p>
              ) : (
                secim.bolgeler.map((b) => <BolgeListesiKarti key={b.id} bolge={b} kilitli={kilitli} />)
              )}
            </div>
          </>
        );
      }}
    </SecimSayfasi>
  );
}
