// AKICI SAYFA GEÇİŞİ (View Transitions)
// Bağlantıya tıklanınca tarayıcı eski sayfanın görüntüsünü alır, yeni sayfaya geçer ve ikisi
// arasında yumuşak bir geçiş yapar. Aynı "geçiş adını" taşıyan öğeler (ör. seçim kartının başlığı
// ve seçim sayfasının başlığı) yerinden kayarak birbirine dönüşür.
// Yeni sayfa veriyi zincirden yüklerken iskelet görünüyorsa, en fazla ~1,2 sn hazır olması beklenir.
// Desteklemeyen tarayıcılarda ya da "hareketi azalt" açıkken normal bağlantı gibi çalışır.

import { flushSync } from "react-dom";
import { Link, NavLink, useNavigate } from "react-router";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Yeni sayfadaki iskelet (yükleniyor) kaybolana kadar bekler. */
function hazirOlmasiniBekle(sinir = 1200) {
  return new Promise((coz) => {
    const bas = performance.now();
    const bak = () => {
      const yukleniyor = document.querySelector("main .iskelet, main .yukleme-cizgisi");
      if (!yukleniyor || performance.now() - bas > sinir) coz();
      else setTimeout(bak, 40); // ekran yenilemesine bağlı değil: arka planda da süre sınırı işler
    };
    setTimeout(bak, 0);
  });
}

function useGecisliTiklama(to, onClick) {
  const navigate = useNavigate();
  return (e) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      !document.startViewTransition ||
      hareketAzalt()
    )
      return;
    e.preventDefault();
    document.startViewTransition(async () => {
      flushSync(() => navigate(to));
      window.scrollTo(0, 0);
      await hazirOlmasiniBekle();
    });
  };
}

export function GecisLink({ to, onClick, ...geri }) {
  const tikla = useGecisliTiklama(to, onClick);
  return <Link to={to} onClick={tikla} {...geri} />;
}

export function GecisNavLink({ to, onClick, ...geri }) {
  const tikla = useGecisliTiklama(to, onClick);
  return <NavLink to={to} onClick={tikla} {...geri} />;
}
