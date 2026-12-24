// Sayfaların ortak kullandığı küçük parçalar (bileşenler).

import { Check, Copy, Info, Lock, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import { ASAMA_ADLARI, kisaAdres, sayi, standartAdres, yuzde } from "../yardimcilar/bicim.js";

/** Metni panoya kopyalar; basınca simge ✓ olur ve "Kopyalandı" yazısı belirip kaybolur. */
export function KopyalaDugmesi({ metin, etiket = "Kopyala" }) {
  const [kopyalandi, setKopyalandi] = useState(false);
  const kopyala = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    let basarili;
    try {
      await navigator.clipboard.writeText(metin);
      basarili = true;
    } catch {
      // Pano izni yoksa (ör. sayfa odakta değil) eski yöntemle dene
      const alan = document.createElement("textarea");
      alan.value = metin;
      alan.setAttribute("readonly", "");
      alan.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(alan);
      alan.select();
      try {
        basarili = document.execCommand("copy");
      } catch {
        basarili = false;
      }
      alan.remove();
    }
    if (basarili) {
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 1600);
    }
  };
  return (
    <button type="button" className={`kopyala${kopyalandi ? " tamam" : ""}`} onClick={kopyala} aria-label={kopyalandi ? "Kopyalandı" : etiket} title={etiket}>
      {kopyalandi ? <Check className="ikon" aria-hidden="true" strokeWidth={3} /> : <Copy className="ikon" aria-hidden="true" />}
      {kopyalandi && <span className="kopyala-balon" role="status">Kopyalandı</span>}
    </button>
  );
}

/** Seçimin aşamasını renkli bir etiketle gösterir. */
export function AsamaRozeti({ asama }) {
  return <span className={`rozet rozet-${asama}`}>{ASAMA_ADLARI[asama]}</span>;
}

/**
 * Cam etiket: girişteki "Zincire kaydedildi" etiketinin dili. Başarı anlarında ve
 * önemli durum bildirimlerinde kullanılır. tur: "basari" | "bilgi" | "uyari" | "hata"
 */
export function CamEtiket({ tur = "basari", simge, children, buyuk = false }) {
  const S = { basari: Check, bilgi: Info, uyari: TriangleAlert, hata: X }[tur];
  const varsayilan = <S className="ikon" strokeWidth={3} />;
  return (
    <span className={`cam-etiket cam-${tur}${buyuk ? " buyuk" : ""}`} role="status">
      <span className="cam-etiket-simge" aria-hidden="true">
        {simge ?? varsayilan}
      </span>
      <span>{children}</span>
    </span>
  );
}

/** "Kapalı zarf" rozeti: oylama süresince seçimlerin gizli kaldığı (commit-reveal) seçimler için. */
export function GizliRozet() {
  return (
    <span
      className="rozet rozet-gizli"
      title="Oylama sürerken seçimler kapalı zarfta, kimse göremez. Zarf açılınca o cüzdanın seçimi zincirde herkese açık olur; anonimlik sağlanmaz."
    >
      <Lock className="ikon" aria-hidden="true" /> Kapalı zarf
    </span>
  );
}

/** Kısaltılmış cüzdan adresi; üzerine gelince tamamı görünür. */
export function Adres({ adres }) {
  if (!adres) return <span className="soluk">—</span>;
  const tam = standartAdres(adres);
  return (
    <span className="adres-kabi">
      <code className="adres" title={tam}>
        {kisaAdres(adres)}
      </code>
      <KopyalaDugmesi metin={tam} etiket="Adresi kopyala" />
    </span>
  );
}

/** Yüklenirken içeriğin yerinde hafifçe parlayan gri kutular (iskelet). */
export function Yukleniyor({ satir = 3 }) {
  return (
    <div className="iskelet" role="status" aria-label="Yükleniyor">
      <div className="iskelet-kutu iskelet-baslik" />
      {Array.from({ length: satir }, (_, i) => (
        <div key={i} className="iskelet-kutu iskelet-satir" style={{ width: `${92 - i * 14}%` }} />
      ))}
    </div>
  );
}

/** MetaMask kurulu değilse gösterilen resmî indirme bağlantısı (yeni sekmede açılır). */
export const METAMASK_INDIRME = "https://metamask.io/download/";
export function MetaMaskKur({ children = "MetaMask'i kur" }) {
  return (
    <a className="dugme" href={METAMASK_INDIRME} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function HataKutusu({ children }) {
  return <div className="bilgi-kutusu hata">{children}</div>;
}

/**
 * Seçeneklerin oylarını yatay çubuklarla gösterir.
 * En çok oy alan seçenek(ler) vurgulanır; eşitlik varsa hepsi vurgulanır.
 */
export function CubukListesi({ secenekler, oylar }) {
  const toplam = oylar.reduce((a, b) => a + b, 0);
  const enYuksek = Math.max(...oylar);
  return (
    <ul className="cubuk-listesi">
      {secenekler.map((ad, i) => {
        const onde = toplam > 0 && oylar[i] === enYuksek;
        const oran = toplam > 0 ? (oylar[i] / toplam) * 100 : 0;
        return (
          <li key={ad} className={onde ? "onde" : ""}>
            <div className="cubuk-ust">
              <span className="cubuk-ad">{ad}</span>
              <span className="cubuk-deger">
                {sayi(oylar[i])} oy · <strong>{yuzde(oylar[i], toplam)}</strong>
              </span>
            </div>
            <div className="cubuk-zemin">
              <div className="cubuk-dolu" style={{ width: `${oran}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Basit ilerleme çubuğu (ör. katılım oranı, liste yayını). */
export function IlerlemeCubugu({ deger, toplam, etiket }) {
  const oran = toplam > 0 ? Math.min(100, (deger / toplam) * 100) : 0;
  return (
    <div className="ilerleme" role="progressbar" aria-valuenow={Math.round(oran)} aria-valuemin={0} aria-valuemax={100} aria-label={etiket}>
      <div className="ilerleme-dolu" style={{ width: `${oran}%` }} />
    </div>
  );
}
