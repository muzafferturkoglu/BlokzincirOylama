// Sayfaların ortak kullandığı küçük parçalar (bileşenler).

import { ASAMA_ADLARI, kisaAdres, sayi, yuzde } from "../yardimcilar/bicim.js";
import { ORNEK_VERI_KULLANILIYOR } from "../veri/kaynak.js";

/** Seçimin aşamasını renkli bir etiketle gösterir. */
export function AsamaRozeti({ asama }) {
  return <span className={`rozet rozet-${asama}`}>{ASAMA_ADLARI[asama]}</span>;
}

/** Kısaltılmış cüzdan adresi; üzerine gelince tamamı görünür. */
export function Adres({ adres }) {
  if (!adres) return <span className="soluk">—</span>;
  return (
    <code className="adres" title={adres}>
      {kisaAdres(adres)}
    </code>
  );
}

/** Aşama 6'ya kadar sayfaların örnek veri gösterdiğini belirten bant. */
export function OrnekVeriBandi() {
  if (!ORNEK_VERI_KULLANILIYOR) return null;
  return (
    <div className="ornek-bandi" role="note">
      <strong>Örnek veri</strong> · Bu sayfa tasarım için örnek veri gösteriyor. Blokzincir bağlantısı Aşama 6'da eklenecek.
    </div>
  );
}

export function Yukleniyor() {
  return <p className="soluk">Yükleniyor…</p>;
}

export function HataKutusu({ children }) {
  return <div className="bilgi-kutusu hata">{children}</div>;
}

/**
 * Seçeneklerin oylarını yatay çubuklarla gösterir.
 * En çok oy alan seçenek(ler) vurgulanır; eşitlik varsa hepsi vurgulanır.
 */
export function CubukListesi({ secenekler, oylar }) {
  const toplam = oylar.reduce((a, b) => a + b, 0);
  const enYuksek = Math.max(...oylar);
  return (
    <ul className="cubuk-listesi">
      {secenekler.map((ad, i) => {
        const onde = toplam > 0 && oylar[i] === enYuksek;
        const oran = toplam > 0 ? (oylar[i] / toplam) * 100 : 0;
        return (
          <li key={ad} className={onde ? "onde" : ""}>
            <div className="cubuk-ust">
              <span className="cubuk-ad">{ad}</span>
              <span className="cubuk-deger">
                {sayi(oylar[i])} oy · <strong>{yuzde(oylar[i], toplam)}</strong>
              </span>
            </div>
            <div className="cubuk-zemin">
              <div className="cubuk-dolu" style={{ width: `${oran}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Basit ilerleme çubuğu (ör. katılım oranı, liste yayını). */
export function IlerlemeCubugu({ deger, toplam, etiket }) {
  const oran = toplam > 0 ? Math.min(100, (deger / toplam) * 100) : 0;
  return (
    <div className="ilerleme" role="progressbar" aria-valuenow={Math.round(oran)} aria-valuemin={0} aria-valuemax={100} aria-label={etiket}>
      <div className="ilerleme-dolu" style={{ width: `${oran}%` }} />
    </div>
  );
}
