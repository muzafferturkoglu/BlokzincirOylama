// BÜYÜK EKRAN MODU: salondaki projeksiyon ya da televizyon için tam ekran canlı görünüm.
//
// Tasarım ilkeleri (büyük ekran panosu rehberleri ve seçim sonucu raporlama önerilerine göre):
//  - Her şey tek ekranda, kaydırma yok; en fazla üç yazı boyu (dev sayı · başlık · metin).
//  - Uzaktan okunacak az sayıda büyük bilgi: katılım, kalan süre, bölgelere göre katılım.
//  - Salondakiler istediği an katılabilsin diye QR kod ve kısa bağlantı hep görünür.
//  - Verinin ne zaman okunduğu (canlı blok ve saat) altta yazılıdır.
// Oylama sürerken sonuçlar gizlidir; seçim bitince kazananlar gösterilir.
// Veriler seçim sayfasının 8 saniyede bir yenilenen verisinden gelir. Esc ile çıkılır.

import { Lock, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { bolgeKatilimi } from "../veri/kaynak.js";
import { useBaglantiDurumu } from "../veri/baglantiDurumu.js";
import { useSaniye } from "./Canli.jsx";
import Logo from "./Logo.jsx";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

const yuzdeMetni = (o) => `%${(o * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;
const EN_COK_BOLGE = 6;

/** Kalan süreyi parçalara böler: [[22, "sa"], [36, "dk"], [58, "sn"]] (1 günden fazlaysa gün de eklenir). */
/** Katılıma göre renk sınıfı (sitenin geri kalanıyla aynı): %60+ yeşil, %30–60 sarı, altı gri. */
const katilimSinifi = (o) => (o >= 0.6 ? "katilim-yuksek" : o >= 0.3 ? "katilim-orta" : "katilim-dusuk");

function kalanParcalar(saniye) {
  const k = Math.max(0, saniye);
  const g = Math.floor(k / 86400);
  const p = (x) => String(x).padStart(2, "0");
  const parcalar = [
    [p(Math.floor((k % 86400) / 3600)), "sa"],
    [p(Math.floor((k % 3600) / 60)), "dk"],
    [p(k % 60), "sn"],
  ];
  return g > 0 ? [[String(g), "gün"], ...parcalar] : parcalar;
}

/** Bağlantının QR kodunu (SVG) tarayıcıda üretir; hiçbir yere gönderilmez. */
function useQr(adres) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    let iptal = false;
    QRCode.toString(adres, { type: "svg", margin: 0, color: { dark: "#0a0a0a", light: "#ffffff" } })
      .then((svg) => !iptal && setQr(svg))
      .catch(() => !iptal && setQr(""));
    return () => {
      iptal = true;
    };
  }, [adres]);
  return qr;
}

function Sonuclar({ secim }) {
  return (
    <main className="ce-sonuclar">
      {secim.pusulalar.map((p) => {
        const toplam = p.sonuclar.reduce((a, x) => a + x, 0);
        const sirali = p.secenekler.map((ad, i) => ({ ad, oy: p.sonuclar[i] ?? 0 })).sort((a, b) => b.oy - a.oy);
        const kazanan = sirali[0];
        const esitler = sirali.filter((x) => x.oy === kazanan.oy);
        const esitlik = toplam > 0 && esitler.length > 1;
        return (
          <section key={p.id} className="ce-kart ce-pusula">
            <div className="ce-etiket">{p.baslik}</div>
            <div className="ce-kazanan">{toplam === 0 ? "Oy yok" : esitlik ? esitler.map((x) => x.ad).join(" = ") : kazanan.ad}</div>
            <div className="ce-aciklama">
              {toplam === 0
                ? "Bu pusulada oy kullanılmadı"
                : esitlik
                  ? `Eşitlik · ${sayi(kazanan.oy)} oy`
                  : `${yuzdeMetni(kazanan.oy / toplam)} · ${sayi(kazanan.oy)} / ${sayi(toplam)} oy`}
            </div>
            <div className="ce-satirlar">
              {sirali.map((s) => (
                <div key={s.ad} className={`ce-satir${toplam > 0 && s.oy === kazanan.oy ? " onde" : ""}`}>
                  <span className="ce-satir-ad">{s.ad}</span>
                  <span className="ce-ray"><i style={{ width: `${toplam ? (s.oy / toplam) * 100 : 0}%` }} /></span>
                  <strong>{toplam ? yuzdeMetni(s.oy / toplam) : "%0"}</strong>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}

export default function BuyukEkran({ secim, kapat }) {
  const kap = useRef(null);
  const simdi = useSaniye();
  const { blok } = useBaglantiDurumu();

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
  const hedefYol = bitti ? `/secim/${secim.id}/sonuclar` : `/secim/${secim.id}/oy-ver`;
  const qr = useQr(`${window.location.origin}${hedefYol}`);

  const bolgeler = secim.bolgeler
    .map((b) => {
      const oy = bolgeKatilimi(secim, b.id);
      return { ...b, oy, oran: b.secmenSayisi ? oy / b.secmenSayisi : 0 };
    })
    .sort((a, b) => b.oran - a.oran);
  const toplamOy = bolgeler.reduce((t, b) => t + b.oy, 0);
  const genel = secim.toplamSecmen ? toplamOy / secim.toplamSecmen : 0;
  const hedef = { hazirlik: secim.baslangic, oylama: secim.bitis, acilis: secim.acmaBitis }[secim.asama];
  const hedefEtiket = { hazirlik: "Oylamanın başlamasına", oylama: "Oylamanın bitmesine", acilis: "Zarf açmanın bitmesine" }[secim.asama];
  const durum = { hazirlik: "Yakında", oylama: "Canlı", acilis: "Zarflar açılıyor", bitti: "Kesin sonuç", iptal: "İptal edildi" }[secim.asama];
  const saat = new Date(simdi * 1000).toLocaleTimeString("tr-TR");

  return createPortal(
    <div className="canli-ekran" ref={kap} role="dialog" aria-label={`${secim.ad} büyük ekran görünümü`}>
      <header className="ce-ust">
        <div className="ce-baslik">
          <span className="ce-marka">
            <Logo /> AçıkSandık
          </span>
          <span className={`ce-durum${secim.asama === "oylama" ? " canli" : ""}`}>
            <span className="ce-nokta" aria-hidden="true" />
            {durum}
          </span>
          <h1>{secim.ad}</h1>
        </div>
        <button type="button" className="ce-kapat" onClick={kapat} aria-label="Büyük ekrandan çık">
          <X className="ikon" aria-hidden="true" />
        </button>
      </header>

      {bitti ? (
        <Sonuclar secim={secim} />
      ) : (
        <main className="ce-govde">
          <section className={`ce-kart ce-katilim ${katilimSinifi(genel)}`}>
            <div className="ce-etiket">Katılım</div>
            <div className="ce-dev">{yuzdeMetni(genel)}</div>
            <div className="ce-ray ce-ray-buyuk"><i style={{ width: `${genel * 100}%` }} /></div>
            <div className="ce-aciklama">
              {sayi(toplamOy)} / {sayi(secim.toplamSecmen)} kayıtlı seçmen oy kullandı
            </div>
          </section>

          {hedef ? (
            <section className="ce-kart ce-sure">
              <div className="ce-etiket">{hedefEtiket}</div>
              <div className="ce-dev ce-sayac" role="timer">
                {kalanParcalar(hedef - simdi).map(([deger, birim]) => (
                  <span key={birim}>
                    {deger}
                    <small>{birim}</small>
                  </span>
                ))}
              </div>
              <div className="ce-aciklama">
                {secim.asama === "hazirlik" ? "Başlangıç" : "Bitiş"} · {tarihSaat(hedef)}
              </div>
            </section>
          ) : (
            <section className="ce-kart ce-sure">
              <div className="ce-etiket">Durum</div>
              <div className="ce-dev ce-sayac">{durum}</div>
            </section>
          )}

          <section className="ce-kart ce-bolgeler">
            <div className="ce-etiket">Bölgelere göre katılım</div>
            <div className="ce-satirlar">
              {bolgeler.slice(0, EN_COK_BOLGE).map((b) => (
                <div key={b.id} className={`ce-satir ${katilimSinifi(b.oran)}`}>
                  <span className="ce-satir-ad">{b.ad}</span>
                  <span className="ce-ray"><i style={{ width: `${b.oran * 100}%` }} /></span>
                  <strong>{yuzdeMetni(b.oran)}</strong>
                  <span className="ce-satir-sayi">
                    {sayi(b.oy)} / {sayi(b.secmenSayisi)}
                  </span>
                </div>
              ))}
              {bolgeler.length > EN_COK_BOLGE && (
                <div className="ce-aciklama">+{bolgeler.length - EN_COK_BOLGE} bölge daha</div>
              )}
            </div>
            <p className="ce-not">
              <Lock className="ikon" aria-hidden="true" />
              {secim.gizli
                ? "Kapalı zarf: seçimler oylama bitince açılır, sonuçlar ondan sonra gösterilir."
                : "Sonuçlar oylama bitince gösterilecek."}
            </p>
          </section>

          <section className="ce-kart ce-qr">
            {qr && <div className="ce-qr-kod" role="img" aria-label="Oy verme sayfasının QR kodu" dangerouslySetInnerHTML={{ __html: qr }} />}
            <div className="ce-qr-yazi">
              <strong>Oy vermek için okutun</strong>
              <span>{window.location.host}{hedefYol}</span>
            </div>
          </section>
        </main>
      )}

      {bitti && (
        <aside className="ce-kart ce-qr ce-qr-yatay">
          {qr && <div className="ce-qr-kod" role="img" aria-label="Sonuçlar sayfasının QR kodu" dangerouslySetInnerHTML={{ __html: qr }} />}
          <div className="ce-qr-yazi">
            <strong>Sonuçları kendiniz denetleyin</strong>
            <span>{window.location.host}{hedefYol}</span>
          </div>
        </aside>
      )}

      <footer className="ce-alt">
        <span>Tüm veriler doğrudan blokzincirden okunur · 8 saniyede bir yenilenir</span>
        <span>
          {blok != null && <>Blok #{blok.toLocaleString("tr-TR")} · </>}Saat {saat}
        </span>
      </footer>
    </div>,
    document.body,
  );
}
