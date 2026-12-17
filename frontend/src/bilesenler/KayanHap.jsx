// KAYAN CAM HAP (üst menü): seçili sayfanın arkasındaki cam hap, sayfa değişince
// bir su damlası gibi akar: önce eski ve yeni bağlantıyı birlikte kaplayacak kadar uzar,
// sonra yeni yerinde yaylanarak toparlanır (Apple'ın "liquid glass" hareketi).

import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Yeniden kurulan menüler (seçim sekmeleri her sekmede yeniden çizilir) için son konum burada saklanır;
// böylece hap yeni sekmede birden belirmez, eski yerinden kayarak gelir.
const sonKonumlar = new Map();

export default function KayanHap({ kapRef, ad }) {
  const { pathname } = useLocation();
  const [konum, setKonum] = useState(() => (ad && sonKonumlar.get(ad) ? { ...sonKonumlar.get(ad), uzuyor: false } : null)); // { sol, genislik, uzuyor }
  const onceki = useRef(ad ? (sonKonumlar.get(ad) ?? null) : null);

  useLayoutEffect(() => {
    let zaman;
    const olc = (ilk) => {
      const secili = kapRef.current?.querySelector("a.active");
      if (!secili) {
        onceki.current = null;
        return setKonum(null);
      }
      const yeni = { sol: secili.offsetLeft, genislik: secili.offsetWidth };
      const eski = onceki.current;
      onceki.current = yeni;
      if (ad) sonKonumlar.set(ad, yeni);
      if (ilk !== true || !eski || hareketAzalt() || eski.sol === yeni.sol) {
        setKonum({ ...yeni, uzuyor: false });
        return;
      }
      // 1) Uza: iki bağlantıyı birlikte kapla
      const sol = Math.min(eski.sol, yeni.sol);
      const sag = Math.max(eski.sol + eski.genislik, yeni.sol + yeni.genislik);
      setKonum({ sol, genislik: sag - sol, uzuyor: true });
      // 2) Toparlan: yeni yerine yaylanarak otur
      zaman = setTimeout(() => setKonum({ ...yeni, uzuyor: false }), 170);
    };
    const kare = requestAnimationFrame(() => olc(true));
    const yeniden = () => olc(false);
    window.addEventListener("resize", yeniden);
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(yeniden);
    // Menü dar ekranda kısa/tam adlara geçince bağlantıların yeri değişir: hap yeniden hizalanır (Duzen.jsx)
    window.addEventListener("menu-adlari-degisti", yeniden);
    return () => {
      cancelAnimationFrame(kare);
      clearTimeout(zaman);
      window.removeEventListener("resize", yeniden);
      window.removeEventListener("menu-adlari-degisti", yeniden);
    };
  }, [pathname, kapRef, ad]);

  return (
    <span
      className={`kayan-hap${konum?.uzuyor ? " uzuyor" : ""}`}
      aria-hidden="true"
      style={konum ? { transform: `translateX(${konum.sol}px)`, width: konum.genislik, opacity: 1 } : { opacity: 0 }}
    />
  );
}
