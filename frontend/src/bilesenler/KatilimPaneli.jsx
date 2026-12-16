// KATILIM PANELİ: seçimin genel katılımı ve bölge bölge katılım tek, sade bir panelde.
// Sol: büyük yüzde, "x / y seçmen" ve saat saat oy akışı (küçük çubuk grafik).
// Sağ: her bölge için ince yatay çubuk; en yüksek katılımlı bölge vurgu renginde, diğerleri grafit.
// Çok bölgeli seçimlerde ilk 8 bölge gösterilir, "Tümünü göster" ile hepsi açılır.

import { useState } from "react";
import { bolgeKatilimi } from "../veri/kaynak.js";
import { SayanSayi } from "./Canli.jsx";
import { sayi } from "../yardimcilar/bicim.js";

const yuzdeMetni = (o) => `%${(o * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;
const katilimSinifi = (o) => (o >= 0.6 ? "katilim-yuksek" : o >= 0.3 ? "katilim-orta" : "katilim-dusuk");

export default function KatilimPaneli({ secim }) {
  const [hepsi, setHepsi] = useState(false);
  if (secim.asama === "hazirlik" || secim.toplamSecmen === 0) return null;

  const bolgeler = secim.bolgeler
    .map((b) => {
      const oy = bolgeKatilimi(secim, b.id);
      return { ...b, oy, oran: b.secmenSayisi ? oy / b.secmenSayisi : 0 };
    })
    .sort((a, b) => b.oran - a.oran);
  const toplamOy = bolgeler.reduce((t, b) => t + b.oy, 0);
  const genel = toplamOy / secim.toplamSecmen;
  const gosterilen = hepsi ? bolgeler : bolgeler.slice(0, 8);

  return (
    <section className="sonuc-pano genel-katilim" aria-label="Katılım">
      <div className={`genel-katilim-sol ${katilimSinifi(genel)}`}>
        <small>Genel katılım</small>
        <span className="sonuc-kpi-deger sonuc-kpi-yuzde">
          %<SayanSayi deger={Math.round(genel * 1000) / 10} bicim={(v) => (Math.round(v * 10) / 10).toLocaleString("tr-TR")} />
        </span>
        <span className="genel-katilim-alt">
          {sayi(toplamOy)} / {sayi(secim.toplamSecmen)} seçmen {secim.gizli ? "zarf attı" : "oy kullandı"}
        </span>
      </div>
      {bolgeler.length > 1 && (
        <div className="sonuc-katilim-tablo genel-katilim-sag">
          <div className="sonuc-katilim-tablo-baslik">Bölgelere göre</div>
          <ul>
            {gosterilen.map((b, i) => (
              <li key={b.id} className={katilimSinifi(b.oran)} style={{ "--sira": i }}>
                <span className="sonuc-katilim-ad" title={b.ad}>{b.ad}</span>
                <span className="sonuc-katilim-cubuk" aria-hidden="true">
                  <i style={{ width: `${Math.min(100, b.oran * 100)}%` }} />
                </span>
                <span className="sonuc-katilim-oran">{sayi(b.oy)}/{sayi(b.secmenSayisi)}</span>
                <strong className="sonuc-katilim-yuzde">{yuzdeMetni(b.oran)}</strong>
              </li>
            ))}
          </ul>
          {bolgeler.length > 8 && (
            <button type="button" className="kayit-tumu" onClick={() => setHepsi((h) => !h)}>
              {hepsi ? "Daha az göster" : `Tümünü göster · ${bolgeler.length} bölge`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
