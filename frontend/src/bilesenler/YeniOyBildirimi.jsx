// YENİ OY BİLDİRİMİ: platformda yeni bir oy kaydedilince sağ altta kısa bir bildirim.
// Ayrı dosyadadır ve sonradan yüklenir; ilk açılışı yavaşlatmaz.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { platformOyIstatistigi } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { sayi as sayiBicimi } from "../yardimcilar/bicim.js";

/** Platformda yeni bir oy kaydedilince sağ altta kısa bir bildirim gösterir. */
export default function YeniOyBildirimi() {
  const { veri } = useVeri(platformOyIstatistigi, [], 5000);
  const onceki = useRef(null);
  const [bildirim, setBildirim] = useState(null);
  useEffect(() => {
    if (!veri) return;
    const eski = onceki.current;
    onceki.current = veri.toplamOy;
    if (eski == null || veri.toplamOy <= eski) return;
    const fark = veri.toplamOy - eski;
    setBildirim({ metin: fark === 1 ? "Yeni oy blokzincire kaydedildi" : `${fark} yeni oy blokzincire kaydedildi`, id: Date.now() });
    const z = setTimeout(() => setBildirim(null), 4000);
    return () => clearTimeout(z);
  }, [veri]);
  // Sayfanın en üst katmanına çizilir (animasyonlu bölümlerin içinde kaymasın)
  return createPortal(
    <div className="bildirim-alani" role="status" aria-live="polite">
      {bildirim && (
        <div key={bildirim.id} className="bildirim">
          <span className="bildirim-nokta" aria-hidden="true" />
          {bildirim.metin}
          <span className="etiket-mono bildirim-toplam">toplam {sayiBicimi(veri.toplamOy)}</span>
        </div>
      )}
    </div>,
    document.body,
  );
}
