// OY YOLCULUĞU ve OY MAKBUZU
// - OyYolculugu: oyun cüzdandan blokzincire giden 4 adımını canlı gösterir.
// - OyMakbuzu: seçilen seçenek, işlem kodu ve doğrulama bağlantısının QR kodu;
//   "İndir" ile makbuz PNG resmi olarak kaydedilir.
// QR kodu tarayıcıda üretilir (qrcode kütüphanesi, MIT lisanslı); hiçbir sunucuya gönderilmez.

import { ArrowRight, Check, Download, Lock } from "lucide-react";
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

// Gizli oyda son adım farklıdır: oy henüz sayılmaz, zarf kilitlenir
export const ZARF_ADIMLARI = [
  ["imza", "Cüzdanda imzalandı"],
  ["gonderildi", "Kapalı zarf blokzincire gönderildi"],
  ["blok", "Bloğa eklendi"],
  ["sayildi", "Kontroller geçti · zarf kilitlendi (oylama bitince açılacak)"],
];

/**
 * asama: kaç adım tamamlandı (0–4). blokNo verilirse 3. adımda yazılır.
 * canlandir: true ise tamamlanan adımlar sırayla, aralıklı işaretlenir.
 */
export function OyYolculugu({ asama, blokNo, canlandir = false, onBitti, adimlar = ADIMLAR }) {
  const [gorunen, setGorunen] = useState(canlandir ? 0 : asama);
  useEffect(() => {
    if (!canlandir) {
      setGorunen(asama);
      return;
    }
    if (gorunen >= asama) {
      if (asama === adimlar.length) onBitti?.();
      return;
    }
    const z = setTimeout(() => setGorunen((g) => g + 1), 450);
    return () => clearTimeout(z);
  }, [asama, gorunen, canlandir, onBitti, adimlar.length]);

  return (
    <ol className="oy-yolculugu" aria-label="Oyunuzun durumu">
      {adimlar.map(([anahtar, metin], i) => {
        const durum = i < gorunen ? "tamam" : i === gorunen ? "suruyor" : "bekliyor";
        return (
          <li key={anahtar} className={`yolculuk-adim ${durum}`}>
            <span className="yolculuk-nokta" aria-hidden="true">
              {durum === "tamam" ? <Check className="ikon" aria-hidden="true" strokeWidth={3} /> : i + 1}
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
  x.font = "600 18px Manrope, sans-serif";
  x.fillText("AÇIKSANDIK · OY MAKBUZU", 48, 70);
  x.font = "16px Manrope, sans-serif";
  x.fillStyle = "#5c5c57";
  x.fillText(`${secimAd} · ${pusulaBaslik}`, 48, 108);
  x.fillStyle = "#0a0a0a";
  x.font = "700 44px Manrope, sans-serif";
  x.fillText(secenek, 48, 170, 520);
  x.font = "15px Manrope, sans-serif";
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
  x.font = "14px Manrope, sans-serif";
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
              <Download className="ikon" aria-hidden="true" /> Makbuzu indir
            </button>
          )}
          <Link className="dugme dugme-ikincil dugme-kucuk" to={`/dogrula?kod=${islemKodu}`}>
            Doğrula <ArrowRight className="ikon" aria-hidden="true" />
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

// ---------------------------------------------------------------------------
// GİZLİ OY: ZARF MAKBUZU
// ---------------------------------------------------------------------------

/** Açma kodunu QR'a koyan bağlantı: okutulunca oy verme sayfası kodu hazır doldurur. */
export const zarfAcmaAdresi = (secimId, acmaKodu) =>
  `${window.location.origin}/secim/${secimId}/oy-ver?zarf=${encodeURIComponent(acmaKodu)}`;

async function zarfMakbuzunuIndir({ acmaKodu, secimId, secenek, pusulaBaslik, secimAd }) {
  const g = 900, y = 560, c = document.createElement("canvas");
  c.width = g;
  c.height = y;
  const x = c.getContext("2d");
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, g, y);
  x.fillStyle = "#0a0a0a";
  x.fillRect(0, 0, g, 14);
  x.font = "600 18px Manrope, sans-serif";
  x.fillText("AÇIKSANDIK · ZARF MAKBUZU (GİZLİ OY)", 48, 70);
  x.font = "16px Manrope, sans-serif";
  x.fillStyle = "#5c5c57";
  x.fillText(`${secimAd} · ${pusulaBaslik}`, 48, 108);
  x.fillStyle = "#0a0a0a";
  x.font = "700 40px Manrope, sans-serif";
  x.fillText(secenek, 48, 166, 520);
  x.font = "15px Manrope, sans-serif";
  x.fillStyle = "#e4002b";
  x.fillText("AÇMA KODU — KİMSEYLE PAYLAŞMAYIN, KAYBETMEYİN", 48, 232);
  x.fillStyle = "#0a0a0a";
  x.font = "13px Manrope, sans-serif";
  for (let i = 0, satir = 0; i < acmaKodu.length; i += 52, satir++) x.fillText(acmaKodu.slice(i, i + 52), 48, 260 + satir * 22);
  x.fillStyle = "#5c5c57";
  x.font = "14px Manrope, sans-serif";
  x.fillText("Oylama bitince bu QR kodu okutun ya da açma kodunu sitede 'Zarfımı aç' bölümüne", 48, 470);
  x.fillText("yapıştırın. Açılmayan zarf sayılmaz.", 48, 492);
  x.setLineDash([8, 6]);
  x.strokeStyle = "#0a0a0a";
  x.lineWidth = 2;
  x.strokeRect(20, 30, g - 40, y - 50);
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, zarfAcmaAdresi(secimId, acmaKodu), { width: 240, margin: 1 });
  x.drawImage(qr, g - 300, 60);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `zarf-makbuzu-${pusulaBaslik.replace(/[^a-z0-9]+/gi, "-").slice(0, 24)}.png`;
  a.click();
}

/** Gizli oyda zarf atıldıktan sonra gösterilen makbuz: açma kodu + QR. */
export function ZarfMakbuzu({ acmaKodu, secimId, secenek, pusulaBaslik, secimAd, islemKodu }) {
  const [qrSvg, setQrSvg] = useState("");
  useEffect(() => {
    QRCode.toString(zarfAcmaAdresi(secimId, acmaKodu), { type: "svg", margin: 0, color: { dark: "#0a0a0a", light: "#ffffff" } })
      .then(setQrSvg)
      .catch(() => setQrSvg(""));
  }, [secimId, acmaKodu]);

  return (
    <div className="makbuz makbuz-canli zarf-makbuzu">
      <div className="makbuz-govde">
        <div className="etiket-mono kucuk soluk"><Lock className="ikon" aria-hidden="true" /> Zarf makbuzu · kapalı zarf</div>
        {secenek && <div className="makbuz-secenek">{secenek}</div>}
        <div className="etiket-mono kucuk zarf-uyari">Açma kodu · kimseyle paylaşmayın, kaybetmeyin</div>
        <div className="kod-satiri">
          <code className="makbuz-kod zarf-kodu">{acmaKodu}</code>
          <KopyalaDugmesi metin={acmaKodu} etiket="Açma kodunu kopyala" />
        </div>
        <div className="satir makbuz-eylemler">
          <button
            className="dugme dugme-ikincil dugme-kucuk"
            onClick={() => zarfMakbuzunuIndir({ acmaKodu, secimId, secenek, pusulaBaslik, secimAd })}
          >
            <Download className="ikon" aria-hidden="true" /> Makbuzu indir
          </button>
        </div>
        <p className="kucuk soluk" style={{ margin: "10px 0 0" }}>
          Oyunuz şu an kapalı bir zarfta; oylama sürerken kimse (yönetici dahil) seçiminizi göremez. Zarfı açtığınızda
          seçiminiz cüzdan adresinizle birlikte zincirde herkese açık olur. Oylama bitince bu sayfaya dönüp{" "}
          <strong>zarfınızı açın</strong>: kod bu tarayıcıda da saklandı. Başka bir cihazdan açmak için QR kodu okutun
          ya da kodu yapıştırın.
          {islemKodu && (
            <>
              {" "}
              Zarf işlemi: <code>{islemKodu.slice(0, 12)}…</code>
            </>
          )}
        </p>
      </div>
      {qrSvg && (
        <div className="makbuz-qr" role="img" aria-label="Zarf açma bağlantısının QR kodu" dangerouslySetInnerHTML={{ __html: qrSvg }} />
      )}
    </div>
  );
}
