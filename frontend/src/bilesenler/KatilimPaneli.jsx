// KATILIM PANELİ: seçimin genel katılımı ve bölge bölge katılım tek, sade bir panelde.
// Sol: büyük yüzde, "x / y seçmen" ve saat saat oy akışı (küçük çubuk grafik).
// Sağ: her bölge için ince yatay çubuk; en yüksek katılımlı bölge vurgu renginde, diğerleri grafit.
// Çok bölgeli seçimlerde ilk 8 bölge gösterilir, "Tümünü göster" ile hepsi açılır.

import { useState } from "react";
import { bolgeKatilimi, oyZamanSerisi } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { SayanSayi, useSaniye } from "./Canli.jsx";
import { sayi } from "../yardimcilar/bicim.js";

const ARALIK_SAYISI = 12;
const yuzdeMetni = (o) => `%${(o * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;

/** Oyları oylama başlangıcından şimdiye kadar eşit zaman aralıklarına böler. */
function OyAkisiCubuklari({ secim }) {
  const toplam = secim.pusulalar.reduce((t, p) => t + (p.katilim ?? 0), 0);
  const { veri: seri } = useVeri(() => oyZamanSerisi(secim.id), [secim.id, toplam]);
  const simdi = useSaniye();
  if (!seri) return <div className="katilim-akis bos" />;
  const bas = secim.baslangic;
  const son = Math.max(bas + 60, Math.min(simdi, secim.bitis));
  const adim = (son - bas) / ARALIK_SAYISI;
  const kutular = Array.from({ length: ARALIK_SAYISI }, () => 0);
  for (const o of seri) {
    const i = Math.min(ARALIK_SAYISI - 1, Math.max(0, Math.floor((o.zaman - bas) / adim)));
    kutular[i]++;
  }
  const enCok = Math.max(1, ...kutular);
  return (
    <div className="katilim-akis-kabi">
      <div className="katilim-akis" role="img" aria-label="Zaman içinde kullanılan oylar">
        {kutular.map((k, i) => (
          <span
            key={i}
            className={i === ARALIK_SAYISI - 1 ? "son" : ""}
            style={{ height: `${Math.max(6, (k / enCok) * 100)}%`, "--sira": i }}
            title={`${k} oy`}
          />
        ))}
      </div>
      <div className="katilim-kucuk">Zaman içinde oy akışı</div>
    </div>
  );
}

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
  const enYuksek = bolgeler[0]?.oran ?? 0;
  const gosterilen = hepsi ? bolgeler : bolgeler.slice(0, 8);

  return (
    <section className="katilim-paneli" aria-label="Katılım">
      <div className="katilim-sol">
        <div className="katilim-kucuk">Genel katılım</div>
        <div className="katilim-buyuk">
          %<SayanSayi deger={Math.round(genel * 1000) / 10} bicim={(v) => (Math.round(v * 10) / 10).toLocaleString("tr-TR")} />
        </div>
        <div className="katilim-alt">
          {sayi(toplamOy)} / {sayi(secim.toplamSecmen)} seçmen {secim.gizli ? "zarf attı" : "oy kullandı"}
        </div>
        <OyAkisiCubuklari secim={secim} />
      </div>
      {bolgeler.length > 1 && (
        <div className="katilim-sag">
          <div className="katilim-kucuk">Bölgelere göre</div>
          <ul className="katilim-bolgeler">
            {gosterilen.map((b, i) => (
              <li key={b.id} className={b.oran === enYuksek && enYuksek > 0 ? "onde" : ""} style={{ "--sira": i }}>
                <span className="katilim-bolge-ad" title={b.ad}>
                  {b.ad}
                </span>
                <span className="katilim-cubuk">
                  <i style={{ width: `${b.oran * 100}%` }} />
                </span>
                <span className="katilim-yuzde" title={`${b.oy} / ${b.secmenSayisi} seçmen`}>
                  {yuzdeMetni(b.oran)}
                </span>
              </li>
            ))}
          </ul>
          {bolgeler.length > 8 && (
            <button type="button" className="katilim-tumu" onClick={() => setHepsi((h) => !h)}>
              {hepsi ? "Daha az göster" : `Tümünü göster (${bolgeler.length} bölge)`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
