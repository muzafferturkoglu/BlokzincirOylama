// Tüm sayfaların ortak düzeni: üst menü, sayfa içeriği ve alt bilgi.

import { Link, NavLink, Outlet } from "react-router";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { kisaAdres } from "../yardimcilar/bicim.js";

/** Üst menüdeki cüzdan düğmesi: duruma göre bağla / ağı değiştir / bağlı adres. */
function CuzdanDugmesi() {
  const { cuzdanVar, adres, agDogru, bekleniyor, bagla, agiDegistir } = useCuzdan();
  if (!cuzdanVar)
    return (
      <a className="dugme dugme-ikincil" href="https://metamask.io/download/" target="_blank" rel="noreferrer">
        MetaMask kur
      </a>
    );
  if (!adres)
    return (
      <button className="dugme" onClick={bagla} disabled={bekleniyor}>
        {bekleniyor ? "Bağlanıyor…" : "Cüzdan bağla"}
      </button>
    );
  if (!agDogru)
    return (
      <button className="dugme dugme-tehlike" onClick={agiDegistir} title="Cüzdan başka bir ağda">
        Demo ağına geç
      </button>
    );
  return (
    <span className="cuzdan-rozeti" title={adres}>
      <span className="cuzdan-noktasi" aria-hidden="true" />
      {kisaAdres(adres)}
    </span>
  );
}

/** Logo: tek bir kırmızı kare (sandık / oy) + kelime işareti. */
function Logo() {
  return <span className="logo-isaret" aria-hidden="true" />;
}

/** Cüzdan bağlanırken bir hata olursa menünün altında gösterilir. */
function CuzdanHatasi() {
  const { hata } = useCuzdan();
  if (!hata) return null;
  return (
    <div className="kapsayici" style={{ paddingTop: 16 }}>
      <div className="bilgi-kutusu hata">{hata}</div>
    </div>
  );
}

export default function Duzen() {
  return (
    <div className="sayfa-cercevesi">
      <header className="ust-menu">
        <div className="kapsayici ust-menu-ic">
          <Link to="/" className="logo">
            <Logo />
            <span>AçıkSandık</span>
          </Link>

          <nav className="menu-baglantilari" aria-label="Ana menü">
            <NavLink to="/" end>Seçimler</NavLink>
            <NavLink to="/secim/yeni">Seçim oluştur</NavLink>
            <NavLink to="/dogrula">Oyumu doğrula</NavLink>
          </nav>

          <CuzdanDugmesi />
        </div>
      </header>
      <CuzdanHatasi />

      <main className="kapsayici icerik">
        <Outlet />
      </main>

      <footer className="alt-bilgi">
        <div className="kapsayici alt-bilgi-ic">
          <span>AÇIKSANDIK — BLOKZİNCİR TABANLI, ŞEFFAF VE DENETLENEBİLİR OYLAMA</span>
          <span>BİTİRME PROJESİ · TÜM VERİ DOĞRUDAN BLOKZİNCİRDEN OKUNUR</span>
        </div>
      </footer>
    </div>
  );
}
