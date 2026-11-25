// Belirli bir seçime ait tüm sayfaların ortak çerçevesi:
// seçimi yükler, başlığı ve sekmeleri gösterir, içeriği sayfaya bırakır.
//
// Kullanım:
//   <SecimSayfasi>{(secim) => <div>…sayfanın içeriği…</div>}</SecimSayfasi>

import { useState } from "react";
import { NavLink, useParams, Link } from "react-router";
import { secimGetir, simdikiZaman } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { AsamaRozeti, Adres, Yukleniyor, HataKutusu } from "./Ortak.jsx";
import { sureMetni, tarihSaat } from "../yardimcilar/bicim.js";

/** Aşamaya göre öne çıkan zaman bilgisi: [etiket, değer]. */
function zamanBilgisi(secim) {
  const simdi = simdikiZaman();
  switch (secim.asama) {
    case "hazirlik":
      return ["Başlamasına", sureMetni(secim.baslangic - simdi)];
    case "oylama":
      return ["Bitmesine", sureMetni(secim.bitis - simdi)];
    case "bitti":
      return ["Bitti", `${sureMetni(simdi - secim.bitis)} önce`];
    default:
      return ["Durum", "İptal edildi"];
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
  const [zamanEtiketi, zamanDegeri] = zamanBilgisi(secim);
  return (
    <>
      <div className="secim-basligi">
        <div className="secim-basligi-ust">
          <span className="soluk">Seçim {String(secim.id).padStart(3, "0")}</span>
          <AsamaRozeti asama={secim.asama} />
        </div>
        <h1>{secim.ad}</h1>
        <dl className="secim-meta">
          <div className="secim-meta-oge secim-meta-vurgu">
            <dt>{zamanEtiketi}</dt>
            <dd>{zamanDegeri}</dd>
          </div>
          <div className="secim-meta-oge">
            <dt>Başlangıç</dt>
            <dd>{tarihSaat(secim.baslangic)}</dd>
          </div>
          <div className="secim-meta-oge">
            <dt>Bitiş</dt>
            <dd>{tarihSaat(secim.bitis)}</dd>
          </div>
          <div className="secim-meta-oge">
            <dt>Yönetici</dt>
            <dd>
              <Adres adres={secim.yonetici} />
            </dd>
          </div>
        </dl>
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
