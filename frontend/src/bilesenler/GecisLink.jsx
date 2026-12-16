// AKICI SAYFA GEÇİŞİ
// Bağlantıya tıklanınca yeni sayfa bir "geçiş" (React startTransition) olarak açılır:
// yeni sayfanın kodu ve ilk görüntüsü hazır olana kadar eski sayfa ekranda kalır, arada boş
// ekran ya da "yükleniyor" çizgisi görünmez. Sayfa değişince en üste dönülür (Duzen.jsx) ve
// sayfanın kendi hafif belirme animasyonu oynar.
//
// Not: Daha önce tarayıcının View Transitions özelliği kullanılıyordu. Bu özellik eski ve yeni
// sayfanın ekran görüntüsünü alır; sitedeki buzlu cam efektleri yüzünden bu her geçişte
// 0,4–1,4 sn sürüyor, ekran o süre donuk kalıp sonra birden değişiyordu. Bu yüzden kaldırıldı.

import { startTransition } from "react";
import { Link, NavLink, useNavigate } from "react-router";

function useGecisliTiklama(to, onClick) {
  const navigate = useNavigate();
  return (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    startTransition(() => navigate(to));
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
