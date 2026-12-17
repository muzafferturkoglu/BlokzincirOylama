// ALT BİLGİ: proje adı, sayfa bağlantıları ve blokzincir bilgileri (ağ, sözleşme adresi).
// Blokzincir kütüphanesi yüklenmeden /dagitim.json dosyasından okunur.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { KopyalaDugmesi } from "./Ortak.jsx";
import { kisaAdres } from "../yardimcilar/bicim.js";
import Logo from "./Logo.jsx";

export default function AltBilgi() {
  const [dagitim, setDagitim] = useState(undefined); // undefined: okunuyor · null: demo kurulmamış
  useEffect(() => {
    fetch("/dagitim.json", { cache: "no-store" })
      .then((r) => r.json())
      .then(setDagitim)
      .catch(() => setDagitim(null));
  }, []);

  return (
    <footer className="alt-bilgi">
      <div className="kapsayici alt-bilgi-izgara">
        <div className="alt-bilgi-marka">
          <div className="alt-bilgi-logo">
            <Logo boyut={22} /> AçıkSandık
          </div>
          <p>Blokzincir tabanlı, şeffaf ve denetlenebilir oylama platformu. Tüm veriler doğrudan blokzincirden okunur.</p>
        </div>

        <nav className="alt-bilgi-sutun" aria-label="Alt menü">
          <div className="etiket-mono">Sayfalar</div>
          <Link to="/">Seçimler</Link>
          <Link to="/secim/yeni">Seçim oluştur</Link>
          <Link to="/dogrula">Oyumu doğrula</Link>
          <Link to="/nasil-calisir">Nasıl çalışır</Link>
          <Link to="/sandik">Sandık</Link>
        </nav>

        <div className="alt-bilgi-sutun">
          <div className="etiket-mono">Blokzincir</div>
          {dagitim ? (
            <>
              <span>
                {dagitim.agAdi} <span className="soluk">· zincir no {dagitim.chainId}</span>
              </span>
              <span className="adres-kabi">
                <span className="soluk">Sözleşme</span>
                <code className="adres" title={dagitim.sozlesmeAdresi}>
                  {kisaAdres(dagitim.sozlesmeAdresi)}
                </code>
                <KopyalaDugmesi metin={dagitim.sozlesmeAdresi} etiket="Sözleşme adresini kopyala" />
              </span>
            </>
          ) : (
            <span className="soluk">{dagitim === undefined ? "Okunuyor…" : "Demo kurulmamış"}</span>
          )}
        </div>
      </div>
      <div className="kapsayici alt-bilgi-alt etiket-mono">
        <span>Bitirme projesi · sürüm 0.1.0</span>
        <span>Açık kaynak kütüphanelerle yapıldı · ücretli hizmet kullanılmaz</span>
      </div>
    </footer>
  );
}
