// OY YOLCULUĞU ve OY MAKBUZU
// - OyYolculugu: oyun cüzdandan blokzincire giden 4 adımını canlı gösterir.
// - OyMakbuzu: seçilen seçenek, işlem kodu ve doğrulama bağlantısının QR kodu;
//   "İndir" ile makbuz PNG resmi olarak kaydedilir.
// QR kodu tarayıcıda üretilir (qrcode kütüphanesi, MIT lisanslı); hiçbir sunucuya gönderilmez.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { KopyalaDugmesi } from "./Ortak.jsx";
import Terim from "./Terim.jsx";
import QRCode from "qrcode";

const ADIMLAR = [
  ["imza", "Cüzdanda imzalandı"],
  ["gonderildi", "Blokzincire gönderildi"],
  ["blok", "Bloğa eklendi"],
  ["sayildi", "Sözleşme kontrolleri geçti · oy sayıldı"],
];

/**
 * asama: kaç adım tamamlandı (0–4). blokNo verilirse 3. adımda yazılır.
 * canlandir: true ise tamamlanan adımlar sırayla, aralıklı işaretlenir.
 */
export function OyYolculugu({ asama, blokNo, canlandir = false, onBitti }) {
  const [gorunen, setGorunen] = useState(canlandir ? 0 : asama);
  useEffect(() => {
    if (!canlandir) {
      setGorunen(asama);
      return;
    }
    if (gorunen >= asama) {
      if (asama === ADIMLAR.length) onBitti?.();
      return;
    }
    const z = setTimeout(() => setGorunen((g) => g + 1), 450);
    return () => clearTimeout(z);
  }, [asama, gorunen, canlandir, onBitti]);

  return (
    <ol className="oy-yolculugu" aria-label="Oyunuzun durumu">
      {ADIMLAR.map(([anahtar, metin], i) => {
        const durum = i < gorunen ? "tamam" : i === gorunen ? "suruyor" : "bekliyor";
        return (
          <li key={anahtar} className={`yolculuk-adim ${durum}`}>
            <span className="yolculuk-nokta" aria-hidden="true">
              {durum === "tamam" ? "✓" : i + 1}
            </span>
            <span>
              {metin}
              {anahtar === "blok" && blokNo != null && durum === "tamam" && <code className="yolculuk-blok"> #{blokNo}</code>}
            </span>
            <span className="sr-only">{durum === "tamam" ? " (tamamlandı)" : durum === "suruyor" ? " (sürüyor)" : ""}</span>
          </li>
        );
      })}
    </ol>
  );
}

const dogrulamaAdresi = (islemKodu) => `${window.location.origin}/dogrula?kod=${islemKodu}`;

/** Makbuzu PNG resmi olarak indirir. */
async function makbuzuIndir({ islemKodu, secenek, pusulaBaslik, secimAd, blokNo }) {
  const g = 900, y = 520, c = document.createElement("canvas");
  c.width = g;
  c.height = y;
  const x = c.getContext("2d");
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, g, y);
  x.fillStyle = "#e4002b";
  x.fillRect(0, 0, g, 14);
  x.fillStyle = "#0a0a0a";
  x.font = "600 18px monospace";
  x.fillText("AÇIKSANDIK · OY MAKBUZU", 48, 70);
  x.font = "16px sans-serif";
  x.fillStyle = "#5c5c57";
  x.fillText(`${secimAd} · ${pusulaBaslik}`, 48, 108);
  x.fillStyle = "#0a0a0a";
  x.font = "700 44px sans-serif";
  x.fillText(secenek, 48, 170, 520);
  x.font = "15px monospace";
  x.fillStyle = "#5c5c57";
  x.fillText("İŞLEM KODU", 48, 240);
  x.fillStyle = "#0a0a0a";
  x.fillText(islemKodu.slice(0, 34), 48, 266);
  x.fillText(islemKodu.slice(34), 48, 290);
  if (blokNo != null) {
    x.fillStyle = "#5c5c57";
    x.fillText(`BLOK #${blokNo}`, 48, 330);
  }
  x.fillStyle = "#5c5c57";
  x.font = "14px sans-serif";
  x.fillText("QR kodu okutarak ya da işlem kodunu 'Oyumu doğrula' sayfasına yazarak", 48, 430);
  x.fillText("oyunuzun blokzincirde değiştirilmeden durduğunu kontrol edebilirsiniz.", 48, 452);
  x.setLineDash([8, 6]);
  x.strokeStyle = "#0a0a0a";
  x.lineWidth = 2;
  x.strokeRect(20, 30, g - 40, y - 50);
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, dogrulamaAdresi(islemKodu), { width: 240, margin: 1 });
  x.drawImage(qr, g - 300, 60);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `oy-makbuzu-${islemKodu.slice(2, 10)}.png`;
  a.click();
}

export function OyMakbuzu({ islemKodu, secenek, pusulaBaslik, secimAd, blokNo }) {
  const [qrSvg, setQrSvg] = useState("");
  useEffect(() => {
    QRCode.toString(dogrulamaAdresi(islemKodu), { type: "svg", margin: 0, color: { dark: "#0a0a0a", light: "#ffffff" } })
      .then(setQrSvg)
      .catch(() => setQrSvg(""));
  }, [islemKodu]);

  return (
    <div className="makbuz makbuz-canli">
      <div className="makbuz-govde">
        <div className="etiket-mono kucuk soluk">Oy makbuzu</div>
        {secenek && <div className="makbuz-secenek">{secenek}</div>}
        <div className="etiket-mono kucuk soluk"><Terim ad="islemKodu">İşlem kodu</Terim>{blokNo != null && ` · blok #${blokNo}`}</div>
        <div className="kod-satiri">
          <code className="makbuz-kod">{islemKodu}</code>
          <KopyalaDugmesi metin={islemKodu} etiket="İşlem kodunu kopyala" />
        </div>
        <div className="satir makbuz-eylemler">
          {secenek && (
            <button className="dugme dugme-ikincil dugme-kucuk" onClick={() => makbuzuIndir({ islemKodu, secenek, pusulaBaslik, secimAd, blokNo })}>
              ↓ Makbuzu indir
            </button>
          )}
          <Link className="dugme dugme-ikincil dugme-kucuk" to={`/dogrula?kod=${islemKodu}`}>
            Doğrula →
          </Link>
        </div>
        <p className="kucuk soluk" style={{ margin: "10px 0 0" }}>
          Bu kodu saklayın. Oyunuzun doğru kaydedildiğini istediğiniz zaman kontrol edebilirsiniz.
        </p>
      </div>
      {qrSvg && (
        <div
          className="makbuz-qr"
          role="img"
          aria-label="Doğrulama bağlantısının QR kodu"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
      )}
    </div>
  );
}
