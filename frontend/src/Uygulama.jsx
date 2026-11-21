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

import { Routes, Route } from "react-router";
import Duzen from "./bilesenler/Duzen.jsx";
import AnaSayfa from "./sayfalar/AnaSayfa.jsx";
import SecimOlustur from "./sayfalar/SecimOlustur.jsx";
import SecimDetay from "./sayfalar/SecimDetay.jsx";
import OyVer from "./sayfalar/OyVer.jsx";
import Sonuclar from "./sayfalar/Sonuclar.jsx";
import SeffaflikPaneli from "./sayfalar/SeffaflikPaneli.jsx";
import GorevliPaneli from "./sayfalar/GorevliPaneli.jsx";
import OyumuDogrula from "./sayfalar/OyumuDogrula.jsx";
import Bulunamadi from "./sayfalar/Bulunamadi.jsx";

export default function Uygulama() {
  return (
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
        <Route path="*" element={<Bulunamadi />} />
      </Route>
    </Routes>
  );
}
