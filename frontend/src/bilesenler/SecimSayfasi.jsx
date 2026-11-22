// Belirli bir seçime ait tüm sayfaların ortak çerçevesi:
// seçimi yükler, başlığı ve sekmeleri gösterir, içeriği sayfaya bırakır.
//
// Kullanım:
//   <SecimSayfasi>{(secim) => <div>…sayfanın içeriği…</div>}</SecimSayfasi>

import { useState } from "react";
import { NavLink, useParams, Link } from "react-router";
import { secimGetir, simdikiZaman } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { AsamaRozeti, Adres, OrnekVeriBandi, Yukleniyor, HataKutusu } from "./Ortak.jsx";
import { sureMetni, tarihSaat } from "../yardimcilar/bicim.js";

function ZamanBilgisi({ secim }) {
  const simdi = simdikiZaman();
  switch (secim.asama) {
    case "hazirlik":
      return <>Oylama <strong>{sureMetni(secim.baslangic - simdi)}</strong> sonra başlayacak</>;
    case "oylama":
      return <>Oylamanın bitmesine <strong>{sureMetni(secim.bitis - simdi)}</strong> kaldı</>;
    case "bitti":
      return <>Oylama {sureMetni(simdi - secim.bitis)} önce bitti</>;
    default:
      return <>Bu seçim başlamadan önce yöneticisi tarafından iptal edildi</>;
  }
}

export default function SecimSayfasi({ children }) {
  const { secimId } = useParams();
  const [yenilemeSayaci, setYenilemeSayaci] = useState(0);
  // 8 saniyede bir arka planda yenilenir (yeni oylar, aşama değişimi)
  const { veri: secim, yukleniyor, hata } = useVeri(() => secimGetir(secimId), [secimId, yenilemeSayaci], 8000);
  // Sayfalar bir işlemden sonra seçimi zincirden yeniden okumak için bunu çağırır
  const yenile = () => setYenilemeSayaci((s) => s + 1);

  if (yukleniyor && !secim) return <Yukleniyor />;
  if (hata) return <HataKutusu>Seçim yüklenemedi: {hata.message}</HataKutusu>;
  if (!secim)
    return (
      <HataKutusu>
        Bu numarada bir seçim yok. <Link to="/">Seçimlere dönün.</Link>
      </HataKutusu>
    );

  const yol = `/secim/${secim.id}`;
  return (
    <>
      <OrnekVeriBandi />
      <div className="secim-basligi">
        <div className="secim-basligi-ust">
          <AsamaRozeti asama={secim.asama} />
          <span className="soluk">Seçim #{secim.id}</span>
        </div>
        <h1>{secim.ad}</h1>
        <p className="soluk">
          <ZamanBilgisi secim={secim} />
          {" · "}
          {tarihSaat(secim.baslangic)} – {tarihSaat(secim.bitis)}
          {" · "}
          Yönetici: <Adres adres={secim.yonetici} />
        </p>
      </div>

      <nav className="sekmeler" aria-label="Seçim sayfaları">
        <NavLink to={yol} end>Genel bakış</NavLink>
        <NavLink to={`${yol}/oy-ver`}>Oy ver</NavLink>
        <NavLink to={`${yol}/sonuclar`}>Sonuçlar</NavLink>
        <NavLink to={`${yol}/seffaflik`}>Şeffaflık paneli</NavLink>
        <NavLink to={`${yol}/gorevli`}>Görevli paneli</NavLink>
      </nav>

      {children(secim, yenile)}
    </>
  );
}
