// KÜÇÜK OY GRAFİĞİ: seçim kartlarında oyların zaman içinde birikimini gösteren minik çizgi.
// Yatay eksen blok numarasıdır (demo ağında her ~3 saniyede bir blok, yani zamanla orantılı).
// Grafik kendini soldan sağa çizerek açılır.

import { secimOylariniOku, secimZarflariniOku } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";

const G = 160;
const Y = 40;

export default function OyGrafigiMini({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + (p.katilim ?? 0), 0);
  // Gizli seçimde katılım zarflarla ölçülür
  const { veri: oylar } = useVeri(
    () => (secim.gizli ? secimZarflariniOku : secimOylariniOku)(secim.id),
    [secim.id, toplamOy, secim.gizli],
  );
  if (!oylar || oylar.length < 2) return null;

  // Her işlem bir kez sayılır (bir işlem = bir seçmenin bir pusuladaki oyu)
  const ilk = oylar[0].blokNo;
  const son = oylar.at(-1).blokNo;
  const aralik = Math.max(1, son - ilk);
  const noktalar = oylar.map((o, i) => [((o.blokNo - ilk) / aralik) * G, Y - ((i + 1) / oylar.length) * (Y - 4)]);
  const cizgi = `M0,${Y} ` + noktalar.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const alan = `${cizgi} L${G},${Y} Z`;
  const [sx, sy] = noktalar.at(-1);

  return (
    <div className="mini-grafik">
      <div className="etiket-mono soluk mini-grafik-etiket">Oy akışı · {oylar.length} oy</div>
      <svg viewBox={`-2 0 ${G + 4} ${Y + 2}`} preserveAspectRatio="none" aria-hidden="true" className="mini-grafik-svg">
        <path d={alan} className="mini-grafik-alan" />
        <path d={cizgi} className="mini-grafik-cizgi" />
        <circle cx={sx} cy={sy} r="2.6" className="mini-grafik-uc" />
      </svg>
    </div>
  );
}
