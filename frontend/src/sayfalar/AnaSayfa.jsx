// ANA SAYFA: platformdaki tüm seçimler.

import { useState } from "react";
import { Link } from "react-router";
import { secimleriGetir, simdikiZaman, oyVerebilecegimSecimler } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { AsamaRozeti, OrnekVeriBandi, Yukleniyor, HataKutusu } from "../bilesenler/Ortak.jsx";
import { sayi, sureMetni } from "../yardimcilar/bicim.js";

const ayni = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();

/** Cüzdan bağlıysa: oylaması süren ve seçmen listesinde olunan seçimler. */
function OyVerebileceklerim({ secimler }) {
  const { adres, agDogru } = useCuzdan();
  const baglandi = adres && agDogru;
  const { veri: liste } = useVeri(
    () => (baglandi ? oyVerebilecegimSecimler(adres, secimler) : Promise.resolve(null)),
    [baglandi, adres, secimler],
  );
  if (!baglandi) {
    return (
      <div className="bilgi-kutusu">
        <strong>Oy verebileceğiniz seçimler</strong> burada listelenir. Cüzdanınızı bağladığınızda, seçmen listelerinde kayıtlı
        olduğunuz seçimler otomatik olarak bulunur.
      </div>
    );
  }
  if (!liste) return null;
  if (liste.length === 0)
    return <div className="bilgi-kutusu">Bağlı cüzdan, oylaması süren hiçbir seçimin seçmen listesinde yok.</div>;

  const simdi = simdikiZaman();
  return (
    <section className="bolum">
      <h2>Oy verebileceğiniz seçimler</h2>
      <div className="secim-izgarasi">
        {liste.map((s) => (
          <Link key={s.secimId} to={`/secim/${s.secimId}/oy-ver`} className="kart secim-karti">
            <div className="satir">
              {s.bekleyen > 0 ? (
                <span className="rozet rozet-oylama">{s.bekleyen} pusula sizi bekliyor</span>
              ) : (
                <span className="rozet rozet-durum-iyi">✓ Tüm oylarınızı kullandınız</span>
              )}
            </div>
            <h3>{s.ad}</h3>
            <div className="soluk kucuk">
              {s.toplam - s.bekleyen}/{s.toplam} pusulada oy kullandınız · bitmesine {sureMetni(s.bitis - simdi)} kaldı
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const FILTRELER = [
  { anahtar: "hepsi", ad: "Tümü" },
  { anahtar: "oylama", ad: "Oylama sürüyor" },
  { anahtar: "hazirlik", ad: "Hazırlık" },
  { anahtar: "bitti", ad: "Bitti" },
  { anahtar: "iptal", ad: "İptal" },
];

// Aşamalar bu sırayla gösterilir: önce oylaması sürenler
const SIRA = { oylama: 0, hazirlik: 1, bitti: 2, iptal: 3 };

function SecimKarti({ secim, yonetici }) {
  const simdi = simdikiZaman();
  const zaman = {
    hazirlik: `${sureMetni(secim.baslangic - simdi)} sonra başlıyor`,
    oylama: `Bitmesine ${sureMetni(secim.bitis - simdi)} kaldı`,
    bitti: `${sureMetni(simdi - secim.bitis)} önce bitti`,
    iptal: "Başlamadan önce iptal edildi",
  }[secim.asama];

  return (
    <Link to={`/secim/${secim.id}`} className="kart secim-karti">
      <div className="satir">
        <AsamaRozeti asama={secim.asama} />
        <span className="soluk kucuk">#{secim.id}</span>
        {yonetici && <span className="rozet rozet-notr">Yöneticisiniz</span>}
      </div>
      <h3>{secim.ad}</h3>
      <div className="soluk kucuk">{zaman}</div>
      <div className="secim-karti-alt">
        <span>{secim.bolgeler.length} bölge</span>
        <span>{secim.pusulalar.length} pusula</span>
        <span>{sayi(secim.toplamSecmen)} seçmen</span>
      </div>
    </Link>
  );
}

export default function AnaSayfa() {
  const [filtre, setFiltre] = useState("hepsi");
  // 10 saniyede bir arka planda yenilenir (yeni seçimler, aşama değişimleri)
  const { veri: secimler, yukleniyor, hata } = useVeri(secimleriGetir, [], 10000);
  const { adres } = useCuzdan();

  return (
    <>
      <OrnekVeriBandi />
      <div className="sayfa-basligi bolum-basligi">
        <div>
          <h1>Seçimler</h1>
          <p>Apartman toplantısından ülke seçimine: platformdaki tüm seçimler. Herkes görebilir, herkes denetleyebilir.</p>
        </div>
        <Link to="/secim/yeni" className="dugme">
          + Seçim oluştur
        </Link>
      </div>

      {secimler && <OyVerebileceklerim secimler={secimler} />}

      <div className="bolum bosluk-ust">
        {secimler && <h2>Tüm seçimler</h2>}
        <div className="filtreler" role="group" aria-label="Aşamaya göre filtrele">
          {FILTRELER.map((f) => (
            <button
              key={f.anahtar}
              className={`filtre ${filtre === f.anahtar ? "secili" : ""}`}
              onClick={() => setFiltre(f.anahtar)}
              aria-pressed={filtre === f.anahtar}
            >
              {f.ad}
            </button>
          ))}
        </div>

        {yukleniyor && !secimler && <Yukleniyor />}
        {hata && <HataKutusu>Seçimler yüklenemedi: {hata.message}</HataKutusu>}
        {secimler && (
          <SecimIzgarasi
            adres={adres}
            secimler={secimler
              .filter((s) => filtre === "hepsi" || s.asama === filtre)
              .sort((a, b) => SIRA[a.asama] - SIRA[b.asama] || b.id - a.id)}
          />
        )}
      </div>
    </>
  );
}

function SecimIzgarasi({ secimler, adres }) {
  if (secimler.length === 0) return <p className="soluk">Bu filtreye uyan seçim yok.</p>;
  return (
    <div className="secim-izgarasi">
      {secimler.map((s) => (
        <SecimKarti key={s.id} secim={s} yonetici={ayni(adres, s.yonetici)} />
      ))}
    </div>
  );
}
