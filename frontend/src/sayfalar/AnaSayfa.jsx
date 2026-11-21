// ANA SAYFA: platformdaki tüm seçimler.

import { useState } from "react";
import { Link } from "react-router";
import { secimleriGetir, simdikiZaman } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { AsamaRozeti, OrnekVeriBandi, Yukleniyor, HataKutusu } from "../bilesenler/Ortak.jsx";
import { sayi, sureMetni } from "../yardimcilar/bicim.js";

const FILTRELER = [
  { anahtar: "hepsi", ad: "Tümü" },
  { anahtar: "oylama", ad: "Oylama sürüyor" },
  { anahtar: "hazirlik", ad: "Hazırlık" },
  { anahtar: "bitti", ad: "Bitti" },
  { anahtar: "iptal", ad: "İptal" },
];

// Aşamalar bu sırayla gösterilir: önce oylaması sürenler
const SIRA = { oylama: 0, hazirlik: 1, bitti: 2, iptal: 3 };

function SecimKarti({ secim }) {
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
  const { veri: secimler, yukleniyor, hata } = useVeri(secimleriGetir, []);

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

      <div className="kart bilgi-kutusu">
        <strong>Oy verebileceğiniz pusulalar</strong> burada listelenecek. Cüzdanınızı bağladığınızda, seçmen listelerinde
        kayıtlı olduğunuz seçimler otomatik olarak bulunur (Aşama 6).
      </div>

      <div className="bolum bosluk-ust">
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

        {yukleniyor && <Yukleniyor />}
        {hata && <HataKutusu>Seçimler yüklenemedi: {hata.message}</HataKutusu>}
        {secimler && (
          <SecimIzgarasi
            secimler={secimler
              .filter((s) => filtre === "hepsi" || s.asama === filtre)
              .sort((a, b) => SIRA[a.asama] - SIRA[b.asama] || b.id - a.id)}
          />
        )}
      </div>
    </>
  );
}

function SecimIzgarasi({ secimler }) {
  if (secimler.length === 0) return <p className="soluk">Bu filtreye uyan seçim yok.</p>;
  return (
    <div className="secim-izgarasi">
      {secimler.map((s) => (
        <SecimKarti key={s.id} secim={s} />
      ))}
    </div>
  );
}
