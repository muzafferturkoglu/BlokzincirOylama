// KAYAN ÇİZGİ: menüde seçili bağlantının altındaki çizgi, sayfa değişince
// yeni bağlantının altına kayarak geçer (ışınlanmak yerine).
//
// Kullanım: menü kabına ref verilir, <KayanCizgi kapRef={ref} /> kabın içine konur.
// Kap "position: relative" olmalı; seçili bağlantı NavLink'in "active" sınıfıyla bulunur.

import { useLayoutEffect, useState } from "react";
import { useLocation } from "react-router";

// Seçim sekmeleri her sayfada yeniden çizildiği için son konum burada saklanır;
// yeni sayfa çizgiyi eski yerinden başlatıp kaydırır.
const sonKonumlar = {};

export default function KayanCizgi({ kapRef, ad, secici = "a.active", tetik }) {
  const { pathname } = useLocation();
  const [konum, setKonum] = useState(() => sonKonumlar[ad] ?? null);

  useLayoutEffect(() => {
    const olc = () => {
      const kap = kapRef.current;
      const secili = kap?.querySelector(secici);
      if (!kap || !secili) return setKonum(null);
      const yeni = { sol: secili.offsetLeft, genislik: secili.offsetWidth, ust: secili.offsetTop + secili.offsetHeight };
      sonKonumlar[ad] = yeni;
      setKonum(yeni);
    };
    // Bir kare bekle: önce eski konum çizilsin, sonra yenisine kaysın
    const kare = requestAnimationFrame(olc);
    window.addEventListener("resize", olc);
    // Yazı tipi henüz yükleniyorsa, yüklenince genişlikleri yeniden ölç
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(olc);
    return () => {
      cancelAnimationFrame(kare);
      window.removeEventListener("resize", olc);
    };
  }, [pathname, kapRef, ad, secici, tetik]);

  return (
    <span
      className="kayan-cizgi"
      aria-hidden="true"
      style={
        konum
          ? { transform: `translateX(${konum.sol}px)`, width: konum.genislik, top: `calc(${konum.ust}px - var(--kalinlik))`, opacity: 1 }
          : { opacity: 0 }
      }
    />
  );
}
