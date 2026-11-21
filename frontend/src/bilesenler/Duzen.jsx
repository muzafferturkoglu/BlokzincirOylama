// Tüm sayfaların ortak düzeni: üst menü, sayfa içeriği ve alt bilgi.

import { Link, NavLink, Outlet } from "react-router";

function Logo() {
  return (
    <svg className="logo-simge" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="4" y="12" width="24" height="16" rx="3" fill="var(--vurgu)" />
      <rect x="10" y="15" width="12" height="2" rx="1" fill="var(--zemin)" />
      <path d="M11 4h10v9H11z" fill="var(--zemin)" stroke="var(--vurgu)" strokeWidth="2" />
      <path d="M13.5 8.5l2 2 3.5-4" fill="none" stroke="var(--basari)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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

          {/* Cüzdan bağlantısı Aşama 6'da çalışır hale gelecek */}
          <button className="dugme dugme-ikincil" disabled title="Aşama 6'da etkinleşecek">
            Cüzdan bağla
          </button>
        </div>
      </header>

      <main className="kapsayici icerik">
        <Outlet />
      </main>

      <footer className="alt-bilgi">
        <div className="kapsayici">
          AçıkSandık · Blokzincir tabanlı, şeffaf ve denetlenebilir oylama platformu · Bitirme projesi
        </div>
      </footer>
    </div>
  );
}
