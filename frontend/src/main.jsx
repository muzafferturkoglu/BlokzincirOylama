// Web sitesinin giriş noktası: React uygulamasını sayfaya yerleştirir.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import Uygulama from "./Uygulama.jsx";
import { CuzdanSaglayici } from "./veri/CuzdanBaglami.jsx";
import "./stiller.css";
import { etkilesimleriKur } from "./yardimcilar/etkilesimler.js";

etkilesimleriKur(); // dalga, kart ışığı, kaydırınca belirme, yukarı çık düğmesi

createRoot(document.getElementById("kok")).render(
  <StrictMode>
    {/* BrowserRouter: adres çubuğundaki yola göre hangi sayfanın gösterileceğini yönetir */}
    <BrowserRouter>
      {/* CuzdanSaglayici: bağlı cüzdanı tüm sayfalarla paylaşır */}
      <CuzdanSaglayici>
        <Uygulama />
      </CuzdanSaglayici>
    </BrowserRouter>
  </StrictMode>,
);
