// SANDIK · BÜYÜK EKRAN: salondaki projeksiyon ya da televizyon için tam ekran görünüm.
// Ana sitedeki büyük ekranın (BuyukEkran.jsx) aynı düzenini ve stillerini kullanır:
//  - Oylama sürerken: kayıtlı seçmen, kalan süre, sandıklar ve QR kodu.
//  - Sayım sürerken / bittikten sonra: pusula pusula sonuç (yalnızca kesinleşen tutanaklardan) ve
//    altta "Kesinleşen sandık 2 / 3" şeridi, sandıkların durumu ve QR kodu.
// Veriler seçim sayfasının 8 saniyede bir yenilenen verisinden gelir. Esc ile çıkılır.

import { Lock, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import Logo from "./Logo.jsx";
import { ASAMA_ADLARI, sandikOzetleri, tutanakSayilari } from "../veri/sandik.js";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

const yuzdeMetni = (o) => `%${(o * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;
const EN_COK_SANDIK = 6;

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

/** Zincir saati: seçimin okunduğu andaki zincir saatinden, bilgisayar saatiyle saniye saniye yürür. */
function useZincirSaati(secim) {
  const [an, setAn] = useState(() => Date.now());
  useEffect(() => {
    const z = setInterval(() => setAn(Date.now()), 1000);
    return () => clearInterval(z);
  }, []);
  return secim.simdi + Math.max(0, Math.floor((an - secim.okunma) / 1000));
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

/** Sandığın tek kelimelik durumu (büyük ekranda uzaktan okunacak). */
function sandikDurumu(o, bitti) {
  if (o.tamam) return { metin: "Kesin", sinif: "kesin" };
  if (o.uyusmazlik) return { metin: bitti ? "Kesinleşmedi" : "Uyuşmazlık", sinif: "uyusmazlik" };
  if (bitti) return { metin: "Kesinleşmedi", sinif: "eksik" };
  if (o.kesin > 0 || o.giren) return { metin: "Sayılıyor", sinif: "bekliyor" };
  return { metin: "Bekliyor", sinif: "bekliyor" };
}

function Sonuclar({ secim }) {
  const bitti = secim.asama === "bitti";
  return (
    <main className="ce-sonuclar">
      {secim.pusulalar.map((p) => {
        const sirali = p.secenekler.map((ad, i) => ({ ad, oy: p.sonuclar[i] ?? 0, sira: i })).sort((a, b) => b.oy - a.oy);
        const kazanan = sirali[0];
        const esitler = sirali.filter((x) => x.oy === kazanan.oy);
        const esitlik = p.gecerli > 0 && esitler.length > 1;
        // Bütün sandıklar kesinleştiyse sonuç artık değişemez (sayım sürse de kesin sonuçtur)
        const tamami = p.kesinSandik === p.gecerliSandiklar.length;
        // Geçerli oy yoksa: tutanak hiç kesinleşmedi mi, yoksa kesinleşenlerde geçerli oy mu yok?
        const bosMetin =
          p.kesinSandik > 0
            ? ["Geçerli oy yok", "Kesinleşen tutanaklarda geçerli oy yok"]
            : bitti
              ? ["Sonuç çıkmadı", "Hiçbir tutanak kesinleşmedi"]
              : ["Tutanak bekleniyor", "Henüz kesinleşen tutanak yok"];
        return (
          <section key={p.id} className="ce-kart ce-pusula">
            <div className="ce-etiket">
              {p.baslik} · {tamami ? "kesin sonuç" : `${p.kesinSandik}/${p.gecerliSandiklar.length} sandık`}
            </div>
            <div className="ce-kazanan">
              {p.gecerli === 0 ? bosMetin[0] : esitlik ? esitler.map((x) => x.ad).join(" = ") : kazanan.ad}
            </div>
            <div className="ce-aciklama">
              {p.gecerli === 0
                ? bosMetin[1]
                : esitlik
                  ? `Eşitlik · ${sayi(kazanan.oy)} oy`
                  : `${yuzdeMetni(kazanan.oy / p.gecerli)} · ${sayi(kazanan.oy)} / ${sayi(p.gecerli)} geçerli oy`}
            </div>
            <div className="ce-satirlar">
              {sirali.map((s) => (
                <div key={s.sira} className={`ce-satir${p.gecerli > 0 && s.oy === kazanan.oy ? " onde" : ""}`}>
                  <span className="ce-satir-ad">{s.ad}</span>
                  <span className="ce-ray">
                    <i style={{ width: `${p.gecerli ? (s.oy / p.gecerli) * 100 : 0}%` }} />
                  </span>
                  <strong>{p.gecerli ? yuzdeMetni(s.oy / p.gecerli) : "%0"}</strong>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}

export default function SandikBuyukEkran({ secim, kapat }) {
  const kap = useRef(null);
  const simdi = useZincirSaati(secim);
  const hedefYol = `/sandik/${secim.id}`;
  const qr = useQr(`${window.location.origin}${hedefYol}`);

  useEffect(() => {
    kap.current?.requestFullscreen?.().catch(() => {});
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

  const sayimda = secim.asama === "sayim" || secim.asama === "bitti";
  const bitti = secim.asama === "bitti";
  const ozetler = sandikOzetleri(secim);
  const tamam = ozetler.filter((o) => o.tamam).length;
  const t = tutanakSayilari(secim);
  const hedef = { hazirlik: secim.baslangic, oylama: secim.bitis, sayim: secim.sayimBitis }[secim.asama];
  const hedefEtiket = { hazirlik: "Oylamanın başlamasına", oylama: "Oylamanın bitmesine", sayim: "Sayımın kapanmasına" }[
    secim.asama
  ];
  // Alttaki saat de geri sayımla aynı saate, BLOKZİNCİRİN saatine göre (demoda saat ileri sarılmış olabilir)
  const saat = new Date(simdi * 1000).toLocaleTimeString("tr-TR");

  return createPortal(
    <div className="canli-ekran sandik-ekran" ref={kap} role="dialog" aria-label={`${secim.ad} büyük ekran görünümü`}>
      <header className="ce-ust">
        <div className="ce-baslik">
          <span className="ce-marka">
            <Logo /> AçıkSandık · Sandık
          </span>
          <span className={`ce-durum${secim.asama === "oylama" || secim.asama === "sayim" ? " canli" : ""}`}>
            <span className="ce-nokta" aria-hidden="true" />
            {ASAMA_ADLARI[secim.asama]}
          </span>
          <h1>{secim.ad}</h1>
        </div>
        <button type="button" className="ce-kapat" onClick={kapat} aria-label="Büyük ekrandan çık">
          <X className="ikon" aria-hidden="true" />
        </button>
      </header>

      {sayimda ? (
        <>
          <Sonuclar secim={secim} />
          <aside className="ce-kart ce-qr-yatay ce-sandik-serit">
            <div className="ce-serit-sayi">
              <div className="ce-etiket">Kesinleşen sandık</div>
              <div className="ce-dev">
                {tamam}
                <small> / {secim.sandiklar.length}</small>
              </div>
              <div className="ce-aciklama">
                {bitti
                  ? t.kesinlesmedi > 0
                    ? `${t.kesinlesmedi} tutanak kesinleşmedi; sonuca dahil değil`
                    : "Bütün tutanaklar kesinleşti"
                  : `Sayım ${tarihSaat(secim.sayimBitis)} kapanır`}
              </div>
            </div>
            <ul className="ce-sandik-listesi">
              {ozetler.slice(0, EN_COK_SANDIK).map((o) => {
                const d = sandikDurumu(o, bitti);
                return (
                  <li key={o.sandik.id} className={d.sinif}>
                    <span>{o.sandik.ad}</span>
                    <strong>{d.metin}</strong>
                  </li>
                );
              })}
              {ozetler.length > EN_COK_SANDIK && <li className="bekliyor">+{ozetler.length - EN_COK_SANDIK} sandık daha</li>}
            </ul>
            {qr && (
              <div className="ce-qr-kod" role="img" aria-label="Tutanaklar sayfasının QR kodu" dangerouslySetInnerHTML={{ __html: qr }} />
            )}
            <div className="ce-qr-yazi">
              <strong>Tutanakları kendiniz denetleyin</strong>
              <span>
                {window.location.host}
                {hedefYol}
              </span>
            </div>
          </aside>
        </>
      ) : (
        <main className="ce-govde">
          <section className="ce-kart ce-katilim">
            <div className="ce-etiket">Kayıtlı seçmen</div>
            <div className="ce-dev">{sayi(secim.toplamSecmen)}</div>
            <div className="ce-aciklama">
              {secim.asama === "oylama"
                ? `${secim.sandiklar.length} sandıkta kâğıtla oy atılıyor`
                : `${secim.sandiklar.length} sandık hazırlanıyor`}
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
              <div className="ce-dev ce-sayac">{ASAMA_ADLARI[secim.asama]}</div>
            </section>
          )}

          <section className="ce-kart ce-bolgeler">
            <div className="ce-etiket">Sandıklar</div>
            <div className="ce-satirlar">
              {secim.sandiklar.slice(0, EN_COK_SANDIK).map((s) => (
                <div key={s.id} className="ce-satir">
                  <span className="ce-satir-ad">{s.ad}</span>
                  <span className="ce-ray">
                    <i style={{ width: `${secim.toplamSecmen ? (s.kayitliSecmen / secim.toplamSecmen) * 100 : 0}%` }} />
                  </span>
                  <strong>{sayi(s.kayitliSecmen)}</strong>
                  <span className="ce-satir-sayi">seçmen</span>
                </div>
              ))}
              {secim.sandiklar.length > EN_COK_SANDIK && (
                <div className="ce-aciklama">+{secim.sandiklar.length - EN_COK_SANDIK} sandık daha</div>
              )}
            </div>
            <p className="ce-not">
              <Lock className="ikon" aria-hidden="true" />
              Oylar kâğıtla atılıyor. Oylama bitince her sandığın kurulu sayar ve tutanağı zincire yazar.
            </p>
          </section>

          <section className="ce-kart ce-qr">
            {qr && (
              <div className="ce-qr-kod" role="img" aria-label="Seçim sayfasının QR kodu" dangerouslySetInnerHTML={{ __html: qr }} />
            )}
            <div className="ce-qr-yazi">
              <strong>Tutanakları ve sonucu izleyin</strong>
              <span>
                {window.location.host}
                {hedefYol}
              </span>
            </div>
          </section>
        </main>
      )}

      <footer className="ce-alt">
        <span>Tüm veriler doğrudan blokzincirden okunur · 8 saniyede bir yenilenir</span>
        <span>Saat {saat}</span>
      </footer>
    </div>,
    document.body,
  );
}
