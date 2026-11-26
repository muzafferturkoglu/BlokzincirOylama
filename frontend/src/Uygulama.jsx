// Uygulamanın sayfa haritası: hangi adreste hangi sayfanın açılacağı.
//
//   /                              Ana sayfa (seçimler)
//   /secim/yeni                    Seçim oluştur
//   /secim/:secimId                Seçim detayı
//   /secim/:secimId/oy-ver         Oy ver
//   /secim/:secimId/sonuclar       Sonuçlar
//   /secim/:secimId/seffaflik      Şeffaflık paneli
//   /secim/:secimId/gorevli        Görevli paneli
//   /dogrula                       Oyumu doğrula
//   /nasil-calisir                 Nasıl çalışır (anlatım)

import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import Duzen from "./bilesenler/Duzen.jsx";
import { Yukleniyor } from "./bilesenler/Ortak.jsx";

// Sayfalar ihtiyaç anında yüklenir ("lazy"): ilk açılış hızlanır; örneğin grafik
// kütüphanesi yalnızca sonuç ve şeffaflık sayfaları açılınca indirilir.
const AnaSayfa = lazy(() => import("./sayfalar/AnaSayfa.jsx"));
const SecimOlustur = lazy(() => import("./sayfalar/SecimOlustur.jsx"));
const SecimDetay = lazy(() => import("./sayfalar/SecimDetay.jsx"));
const OyVer = lazy(() => import("./sayfalar/OyVer.jsx"));
const Sonuclar = lazy(() => import("./sayfalar/Sonuclar.jsx"));
const SeffaflikPaneli = lazy(() => import("./sayfalar/SeffaflikPaneli.jsx"));
const GorevliPaneli = lazy(() => import("./sayfalar/GorevliPaneli.jsx"));
const OyumuDogrula = lazy(() => import("./sayfalar/OyumuDogrula.jsx"));
const NasilCalisir = lazy(() => import("./sayfalar/NasilCalisir.jsx"));
const Cuzdanim = lazy(() => import("./sayfalar/Cuzdanim.jsx"));
const Bulunamadi = lazy(() => import("./sayfalar/Bulunamadi.jsx"));

export default function Uygulama() {
  return (
    <Suspense fallback={<Yukleniyor />}>
    <Routes>
      {/* Tüm sayfalar ortak düzenin (üst menü + alt bilgi) içinde açılır */}
      <Route element={<Duzen />}>
        <Route index element={<AnaSayfa />} />
        <Route path="secim/yeni" element={<SecimOlustur />} />
        <Route path="secim/:secimId" element={<SecimDetay />} />
        <Route path="secim/:secimId/oy-ver" element={<OyVer />} />
        <Route path="secim/:secimId/sonuclar" element={<Sonuclar />} />
        <Route path="secim/:secimId/seffaflik" element={<SeffaflikPaneli />} />
        <Route path="secim/:secimId/gorevli" element={<GorevliPaneli />} />
        <Route path="dogrula" element={<OyumuDogrula />} />
        <Route path="nasil-calisir" element={<NasilCalisir />} />
        <Route path="cuzdanim" element={<Cuzdanim />} />
        <Route path="*" element={<Bulunamadi />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
