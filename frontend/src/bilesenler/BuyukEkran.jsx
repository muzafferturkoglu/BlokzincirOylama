// BÜYÜK EKRAN MODU: salondaki projeksiyon ya da televizyon için tam ekran canlı görünüm.
// Oylama sürerken yalnızca katılım (sonuçlar gizli), seçim bitince kazananlar büyük yazılır.
// Veriler seçim sayfasının 8 saniyede bir yenilenen verisinden gelir. Esc ile çıkılır.

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { bolgeKatilimi } from "../veri/kaynak.js";
import { useSaniye } from "./Canli.jsx";
import { sayi } from "../yardimcilar/bicim.js";

const yuzdeMetni = (o) => `%${(o * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;

function kalanMetni(saniye) {
  if (saniye <= 0) return "00:00:00";
  const g = Math.floor(saniye / 86400);
  const s = Math.floor((saniye % 86400) / 3600);
  const d = Math.floor((saniye % 3600) / 60);
  const sn = saniye % 60;
  const p = (x) => String(x).padStart(2, "0");
  return `${g > 0 ? `${g} gün ` : ""}${p(s)}:${p(d)}:${p(sn)}`;
}

export default function BuyukEkran({ secim, kapat }) {
  const kap = useRef(null);
  const simdi = useSaniye();

  useEffect(() => {
    const el = kap.current;
    el?.requestFullscreen?.().catch(() => {});
    const tus = (e) => e.key === "Escape" && kapat();
    const tamEkranCikis = () => !document.fullscreenElement && kapat();
    document.addEventListener("keydown", tus);
    document.addEventListener("fullscreenchange", tamEkranCikis);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tus);
      document.removeEventListener("fullscreenchange", tamEkranCikis);
      document.body.style.overflow = "";
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [kapat]);

  const bitti = secim.asama === "bitti";
  const bolgeler = secim.bolgeler
    .map((b) => {
      const oy = bolgeKatilimi(secim, b.id);
      return { ...b, oy, oran: b.secmenSayisi ? oy / b.secmenSayisi : 0 };
    })
    .sort((a, b) => b.oran - a.oran);
  const toplamOy = bolgeler.reduce((t, b) => t + b.oy, 0);
  const genel = secim.toplamSecmen ? toplamOy / secim.toplamSecmen : 0;
  const enYuksek = bolgeler[0]?.oran ?? 0;
  const hedef = { hazirlik: secim.baslangic, oylama: secim.bitis, acilis: secim.acmaBitis }[secim.asama];
  const hedefEtiket = { hazirlik: "Başlamasına", oylama: "Bitmesine", acilis: "Zarf açmanın bitmesine" }[secim.asama];

  return createPortal(
    <div className="buyuk-ekran" ref={kap} role="dialog" aria-label={`${secim.ad} büyük ekran görünümü`}>
      <header className="be-ust">
        <span className="be-canli">
          <span className="be-nokta" aria-hidden="true" />
          {bitti ? "Kesin sonuç" : "Canlı"} · {secim.ad}
        </span>
        <span className="be-sayac">
          {hedef ? (
            <>
              {hedefEtiket} <strong>{kalanMetni(Math.max(0, hedef - simdi))}</strong>
            </>
          ) : (
            "Seçim tamamlandı"
          )}
        </span>
        <button type="button" className="be-kapat" onClick={kapat} aria-label="Büyük ekrandan çık">
          <X className="ikon" aria-hidden="true" />
        </button>
      </header>

      {bitti ? (
        <div className="be-sonuclar">
          {secim.pusulalar.map((p) => {
            const toplam = p.sonuclar.reduce((a, x) => a + x, 0);
            const sirali = p.secenekler.map((ad, i) => ({ ad, oy: p.sonuclar[i] ?? 0 })).sort((a, b) => b.oy - a.oy);
            const kazanan = sirali[0];
            const esitler = sirali.filter((x) => x.oy === kazanan.oy);
            const esitlik = toplam > 0 && esitler.length > 1;
            return (
              <section key={p.id} className="be-pusula">
                <div className="be-pusula-ad">{p.baslik}</div>
                <div className="be-kazanan">{toplam === 0 ? "Oy yok" : esitlik ? esitler.map((x) => x.ad).join(" = ") : kazanan.ad}</div>
                <div className="be-alt">
                  {toplam === 0
                    ? "—"
                    : esitlik
                      ? `Eşitlik · ${sayi(kazanan.oy)} oy`
                      : `${yuzdeMetni(kazanan.oy / toplam)} · ${sayi(kazanan.oy)} / ${sayi(toplam)} oy`}
                </div>
                <div className="be-cubuklar">
                  {sirali.map((s, i) => (
                    <div key={s.ad} className={`be-cubuk${toplam > 0 && s.oy === kazanan.oy ? " onde" : ""}`}>
                      <span>{s.ad}</span>
                      <span className="be-ray"><i style={{ width: `${toplam ? (s.oy / toplam) * 100 : 0}%` }} /></span>
                      <strong>{toplam ? yuzdeMetni(s.oy / toplam) : "%0"}</strong>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="be-govde">
          <div className="be-genel">
            <div className="be-buyuk">{yuzdeMetni(genel)}</div>
            <div className="be-alt">
              katılım · {sayi(toplamOy)} / {sayi(secim.toplamSecmen)} seçmen
            </div>
            <p className="be-not">Sonuçlar seçim bitince gösterilecek.</p>
          </div>
          <div className="be-bolgeler">
            {bolgeler.map((b) => (
              <div key={b.id} className={`be-cubuk${b.oran === enYuksek && enYuksek > 0 ? " onde" : ""}`}>
                <span>{b.ad}</span>
                <span className="be-ray"><i style={{ width: `${b.oran * 100}%` }} /></span>
                <strong>{yuzdeMetni(b.oran)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer className="be-alt-bilgi">
        <span>Tüm veriler doğrudan blokzincirden okunur</span>
        <span>{window.location.host}/secim/{secim.id}</span>
      </footer>
    </div>,
    document.body,
  );
}
