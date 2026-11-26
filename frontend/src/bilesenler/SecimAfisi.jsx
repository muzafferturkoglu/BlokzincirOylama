// SEÇİM AFİŞİ: panoya asılabilecek, yazdırılabilir bir afiş.
// Seçimin adı, tarihleri, pusulaları ve oy verme sayfasının QR kodu. Telefonla okutulunca
// doğrudan oy verme sayfası açılır. QR kodu tarayıcıda üretilir, hiçbir yere gönderilmez.

import { Printer, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import Logo from "./Logo.jsx";
import { KopyalaDugmesi } from "./Ortak.jsx";
import { tarihSaat } from "../yardimcilar/bicim.js";

export default function SecimAfisi({ secim, kapat }) {
  const adres = `${window.location.origin}/secim/${secim.id}/oy-ver`;
  const [qr, setQr] = useState("");

  useEffect(() => {
    QRCode.toString(adres, { type: "svg", margin: 0, color: { dark: "#0a0a0a", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, [adres]);

  useEffect(() => {
    const tus = (e) => e.key === "Escape" && kapat();
    window.addEventListener("keydown", tus);
    document.body.classList.add("afis-acik");
    return () => {
      window.removeEventListener("keydown", tus);
      document.body.classList.remove("afis-acik");
    };
  }, [kapat]);

  return createPortal(
    <div className="afis-arka" onClick={kapat}>
      <div className="afis-kabi" role="dialog" aria-modal="true" aria-label="Seçim afişi" onClick={(e) => e.stopPropagation()}>
        <div className="afis-eylemler">
          <button type="button" className="dugme dugme-kucuk" onClick={() => window.print()}>
            <Printer className="ikon" aria-hidden="true" /> Yazdır
          </button>
          <span className="adres-kabi afis-baglanti">
            <span className="soluk kucuk">Bağlantı</span>
            <KopyalaDugmesi metin={adres} etiket="Oy verme bağlantısını kopyala" />
          </span>
          <button type="button" className="blok-paneli-kapat" onClick={kapat} aria-label="Afişi kapat">
            <X className="ikon" aria-hidden="true" />
          </button>
        </div>

        {/* Yazdırılan kısım: her zaman açık renkli (kâğıt) */}
        <article className="afis">
          <div className="afis-ust">
            <span className="afis-marka">
              <Logo boyut={26} /> AçıkSandık
            </span>
            <span className="afis-etiket">Seçim {String(secim.id).padStart(3, "0")}</span>
          </div>
          <div className="afis-cagri">Oyunuzu kullanın</div>
          <h2 className="afis-ad">{secim.ad}</h2>
          <div className="afis-tarih">
            <div>
              <span>Başlangıç</span>
              <strong>{tarihSaat(secim.baslangic)}</strong>
            </div>
            <div>
              <span>Bitiş</span>
              <strong>{tarihSaat(secim.bitis)}</strong>
            </div>
          </div>
          {secim.pusulalar.some((p) => p.baslik) && (
            <ul className="afis-pusulalar">
              {secim.pusulalar.map((p) => (
                <li key={p.id}>{p.baslik}</li>
              ))}
            </ul>
          )}
          <div className="afis-qr-alani">
            {qr && <div className="afis-qr" role="img" aria-label="Oy verme sayfasının QR kodu" dangerouslySetInnerHTML={{ __html: qr }} />}
            <div className="afis-adimlar">
              <strong>Nasıl oy verilir?</strong>
              <ol>
                <li>Telefonunuzun kamerasıyla QR kodu okutun.</li>
                <li>Cüzdanınızı (MetaMask) bağlayın.</li>
                <li>Pusulanızı işaretleyip onaylayın.</li>
              </ol>
              <code className="afis-url">{adres.replace(/^https?:\/\//, "")}</code>
            </div>
          </div>
          <div className="afis-alt">
            Oylar blokzincire kaydedilir; silinemez ve değiştirilemez. Sonuçları herkes kendisi denetleyebilir.
          </div>
        </article>
      </div>
    </div>,
    document.body,
  );
}
