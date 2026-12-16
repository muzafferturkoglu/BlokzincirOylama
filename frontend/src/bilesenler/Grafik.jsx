// Chart.js grafiklerini React içinde göstermek için küçük sarmalayıcı.
// - Renkler stiller.css'teki değişkenlerden (--seri-1 …) okunur; açık/koyu tema değişince
//   grafik yeniden çizilir.
// - Kategorik renkler SABİT SIRAYLA atanır: 1. seçenek hep 1. renk, 2. seçenek hep 2. renk…

import { useEffect, useRef, useState } from "react";
import {
  Chart,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

Chart.register(BarController, BarElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler);

/** Temanın o anki grafik renklerini okur. */
export function grafikRenkleri() {
  const s = getComputedStyle(document.documentElement);
  const al = (ad) => s.getPropertyValue(ad).trim();
  return {
    seriler: [al("--seri-1"), al("--seri-2"), al("--seri-3"), al("--seri-4")],
    metin: al("--metin"),
    vurgu: al("--vurgu"),
    basari: al("--basari"),
    soluk: al("--metin-soluk"),
    cizgi: al("--grafik-cizgi"),
    eksen: al("--grafik-eksen"),
    yuzey: al("--yuzey"),
  };
}

/** Açık/koyu tema değişince yeniden çizim için bir sayaç döndürür. */
function useTemaSayaci() {
  const [sayac, setSayac] = useState(0);
  useEffect(() => {
    const sorgu = window.matchMedia("(prefers-color-scheme: dark)");
    const degisti = () => setSayac((s) => s + 1);
    sorgu.addEventListener("change", degisti); // bilgisayarın teması değişti
    window.addEventListener("tema-degisti", degisti); // sitedeki tema düğmesine basıldı
    return () => {
      sorgu.removeEventListener("change", degisti);
      window.removeEventListener("tema-degisti", degisti);
    };
  }, []);
  return sayac;
}

/**
 * @param {(renkler) => import("chart.js").ChartConfiguration} ayarlar  renklerle grafik ayarını üreten işlev
 * @param {any[]} bagimliliklar  değişince grafik yeniden çizilir
 * @param {number} yukseklik  piksel
 * @param {string} etiket  ekran okuyucu için açıklama
 */
export default function Grafik({ ayarlar, bagimliliklar, yukseklik = 240, etiket }) {
  const tuval = useRef(null);
  const tema = useTemaSayaci();

  useEffect(() => {
    const renkler = grafikRenkleri();
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    Chart.defaults.color = renkler.soluk;
    const grafik = new Chart(tuval.current, ayarlar(renkler));
    return () => grafik.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...bagimliliklar, tema]);

  return (
    <div style={{ position: "relative", height: yukseklik }}>
      <canvas ref={tuval} role="img" aria-label={etiket} />
    </div>
  );
}
