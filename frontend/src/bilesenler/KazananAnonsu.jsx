// KAZANAN ANONSU: seçim bittikten sonra sonuç sayfası ilk kez açıldığında perde açılır,
// her pusulanın kazananı sırayla belirir ve konfeti düşer. Bir kez gösterilir (tarayıcı hatırlar);
// "Anonsu tekrar oynat" ile yeniden izlenebilir.

import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const RENKLER = ["#e4002b", "#8c1c2f", "#ef7a5a", "#f2c1c9", "#0a0a0a", "#fffdf8"];

function kazananlar(secim) {
  return secim.pusulalar
    .filter((p) => p.toplamOy > 0)
    .map((p) => {
      const enYuksek = Math.max(...p.sonuclar);
      const ondekiler = p.secenekler.filter((_, i) => p.sonuclar[i] === enYuksek);
      return {
        id: p.id,
        baslik: p.baslik,
        ad: ondekiler.join(" = "),
        esitlik: ondekiler.length > 1,
        yuzde: ((enYuksek / p.toplamOy) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 }),
      };
    });
}

function Konfeti() {
  const parcalar = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        sol: Math.random() * 100,
        gecikme: Math.random() * 1.2,
        sure: 2.4 + Math.random() * 2,
        renk: RENKLER[i % RENKLER.length],
        boy: 6 + Math.random() * 8,
        donus: Math.random() * 360,
        kayma: (Math.random() - 0.5) * 160,
      })),
    [],
  );
  return (
    <div className="konfeti" aria-hidden="true">
      {parcalar.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.sol}%`,
            width: p.boy,
            height: p.boy * 0.45,
            background: p.renk,
            animationDelay: `${p.gecikme}s`,
            animationDuration: `${p.sure}s`,
            "--donus": `${p.donus}deg`,
            "--kayma": `${p.kayma}px`,
          }}
        />
      ))}
    </div>
  );
}

export function useAnons(secim) {
  const anahtar = `aciksandik-anons-${secim.id}`;
  const [acik, setAcik] = useState(() => {
    if (secim.asama !== "bitti" || hareketAzalt()) return false;
    try {
      return !localStorage.getItem(anahtar);
    } catch {
      return false;
    }
  });
  const kapat = () => {
    setAcik(false);
    try {
      localStorage.setItem(anahtar, "1");
    } catch {
      /* hatırlanmaz */
    }
  };
  // Hiçbir pusulada sayılan oy yoksa anons edilecek bir kazanan da yoktur (anons açılmaz, düğmesi gösterilmez)
  const sonucVar = secim.pusulalar.some((p) => p.toplamOy > 0);
  return { acik: acik && sonucVar, ac: () => setAcik(true), kapat, sonucVar };
}

export default function KazananAnonsu({ secim, kapat }) {
  const liste = kazananlar(secim);
  useEffect(() => {
    const tus = (e) => e.key === "Escape" && kapat();
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [kapat]);
  if (liste.length === 0) return null;
  const [ana, ...digerleri] = liste;

  return createPortal(
    <div className="anons" role="dialog" aria-modal="true" aria-label="Seçim sonuçları açıklandı">
      <div className="anons-perde sol" aria-hidden="true" />
      <div className="anons-perde sag" aria-hidden="true" />
      <Konfeti />
      <div className="anons-icerik">
        <div className="anons-ust">Oylama bitti · sonuçlar kesinleşti</div>
        <div className="anons-secim">{secim.ad}</div>
        <div className="anons-baslik">{ana.baslik}</div>
        <div className="anons-kazanan">{ana.ad}</div>
        <div className="anons-yuzde">
          {ana.esitlik ? "Eşitlik" : <>%{ana.yuzde} oyla kazandı</>}
        </div>
        {digerleri.length > 0 && (
          <ul className="anons-diger">
            {digerleri.map((k, i) => (
              <li key={k.id} style={{ "--sira": i }}>
                <span className="soluk">{k.baslik}</span>
                <strong>{k.ad}</strong>
                <span className="soluk">{k.esitlik ? "eşitlik" : `%${k.yuzde}`}</span>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="dugme anons-dugme" onClick={kapat} autoFocus>
          Ayrıntılı sonuçları gör <ArrowRight className="ikon" aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
