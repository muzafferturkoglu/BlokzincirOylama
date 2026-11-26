// CANLI GÖRSEL PARÇALAR
// Sayarak artan sayılar, saniye saniye geri sayım, zaman çizelgesi ve canlı blok şeridi.
// Bilgisayarında "hareketi azalt" ayarı açık olanlar için animasyonlar kapanır.

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { simdikiZaman, sonBloklar } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { sayi as sayiBicimi } from "../yardimcilar/bicim.js";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Her saniye yeniden çizilmek için zincir saatini döndürür. */
export function useSaniye() {
  const [simdi, setSimdi] = useState(simdikiZaman);
  useEffect(() => {
    const z = setInterval(() => setSimdi(simdikiZaman()), 1000);
    return () => clearInterval(z);
  }, []);
  return simdi;
}

/** Değer değişince eski değerden yenisine yumuşakça sayar; artınca kısa bir parlama yapar. */
export function SayanSayi({ deger, bicim = sayiBicimi, sure = 1200 }) {
  const [gosterilen, setGosterilen] = useState(hareketAzalt() ? deger : 0);
  const [parla, setParla] = useState(false);
  const onceki = useRef(gosterilen);
  useEffect(() => {
    const bas = onceki.current;
    if (bas === deger) return;
    if (bas !== 0 && deger > bas) {
      setParla(true);
      setTimeout(() => setParla(false), 700);
    }
    if (hareketAzalt()) {
      onceki.current = deger;
      setGosterilen(deger);
      return;
    }
    const t0 = performance.now();
    let kare;
    const adim = (t) => {
      const k = Math.min(1, (t - t0) / sure);
      const v = bas + (deger - bas) * (1 - Math.pow(1 - k, 3));
      onceki.current = v;
      setGosterilen(v);
      if (k < 1) kare = requestAnimationFrame(adim);
    };
    kare = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(kare);
  }, [deger, sure]);
  const yuvarlak = Number.isInteger(deger) ? Math.round(gosterilen) : gosterilen;
  return <span className={`sayan-sayi${parla ? " parla" : ""}`}>{bicim(yuvarlak)}</span>;
}

/**
 * Kayan rakamlar: her rakam 0–9'luk dikey bir şerit; değer değişince şerit yukarı/aşağı
 * kayarak yeni rakama gelir (eski kilometre sayaçları gibi). Rakam olmayan karakterler aynen yazılır.
 */
export function KayanRakam({ metin }) {
  return (
    <span className="kayan-rakam" aria-label={metin}>
      {String(metin)
        .split("")
        .map((k, i) =>
          /\d/.test(k) ? (
            <span key={i} className="rakam-sutun" aria-hidden="true">
              <span className="rakam-serit" style={{ transform: `translateY(${-Number(k) * 10}%)` }}>
                {"0123456789".split("").map((r) => (
                  <span key={r}>{r}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i} aria-hidden="true">
              {k}
            </span>
          ),
        )}
    </span>
  );
}

/** Tek hane kutusu (geri sayım): rakamlar yuvarlanarak değişir. */
function Hane({ deger }) {
  return (
    <span className="hane">
      <KayanRakam metin={deger} />
    </span>
  );
}

/** Hedef zamana saniye saniye geri sayım (gün varsa gün de gösterilir). */
export function GeriSayim({ hedef, etiket }) {
  const simdi = useSaniye();
  const kalan = Math.max(0, hedef - simdi);
  const gun = Math.floor(kalan / 86400);
  const parcalar = [
    ...(gun > 0 ? [[gun, "gün"]] : []),
    [Math.floor((kalan % 86400) / 3600), "saat"],
    [Math.floor((kalan % 3600) / 60), "dk"],
    [kalan % 60, "sn"],
  ];
  return (
    <div className="geri-sayim" role="timer" aria-label={`${etiket}: ${gun} gün ${parcalar.map((p) => p.join(" ")).join(" ")}`}>
      <div className="etiket-mono geri-sayim-etiket">{etiket}</div>
      <div className="geri-sayim-haneler" aria-hidden="true">
        {parcalar.map(([v, ad], i) => (
          <span key={ad} className="geri-sayim-parca">
            {i > 0 && <span className="geri-sayim-ayrac">:</span>}
            <span className="geri-sayim-kutu">
              <Hane deger={String(v).padStart(2, "0")} />
              <span className="geri-sayim-birim">{ad}</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Başlangıç → bitiş çizelgesi; "şimdi" işareti saniye saniye ilerler. */
export function ZamanCizelgesi({ baslangic, bitis, asama, basEtiket, bitEtiket }) {
  const simdi = useSaniye();
  const oran = Math.min(1, Math.max(0, (simdi - baslangic) / (bitis - baslangic)));
  const yuzdeMetni = `%${(oran * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}`;
  return (
    <div className={`zaman-cizelgesi zaman-${asama}`}>
      <div className="zaman-ray" role="progressbar" aria-valuenow={Math.round(oran * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Oylama süresinin geçen kısmı">
        <div className="zaman-dolu" style={{ width: `${oran * 100}%` }} />
        {asama === "oylama" && <div className="zaman-simdi" style={{ left: `${oran * 100}%` }} />}
      </div>
      <div className="zaman-etiketler etiket-mono">
        <span>{basEtiket}</span>
        <strong>{asama === "hazirlik" ? "Henüz başlamadı" : asama === "oylama" ? `${yuzdeMetni} geçti` : "Tamamlandı"}</strong>
        <span>{bitEtiket}</span>
      </div>
    </div>
  );
}

/** Zincirdeki son blokları renkli kareler olarak gösterir; yeni blok kayarak eklenir. */
// Blok gezgini paneli yalnızca bir bloğa tıklanınca yüklenir
const BlokPaneli = lazy(() => import("./BlokPaneli.jsx"));

export function CanliBlokSeridi({ adet = 16 }) {
  const { veri: bloklar } = useVeri(() => sonBloklar(adet), [adet], 3000);
  const [secili, setSecili] = useState(null);
  if (!bloklar) return null;
  const sirali = [...bloklar].reverse();
  return (
    <section className="blok-seridi" aria-label="Canlı blokzincir">
      <div className="blok-seridi-ust">
        <span className="etiket-mono">
          <span className="canli-nokta-kucuk" /> Canlı blokzincir · son blok {sirali[0]?.no.toLocaleString("tr-TR")}
        </span>
        <span className="etiket-mono blok-aciklama">
          <i className="blok-renk blok-oy" /> oy <i className="blok-renk blok-islem" /> işlem <i className="blok-renk blok-bos" /> boş
        </span>
      </div>
      <ol className="blok-listesi">
        {sirali.map((b) => (
          <li key={b.no} className={`blok blok-${b.tur}${secili === b.no ? " secili" : ""}`}>
            <button
              type="button"
              className="blok-dugme"
              title={`Blok #${b.no} · ${b.islemSayisi} işlem · ayrıntı için tıklayın`}
              aria-label={`Blok ${b.no}, ${b.islemSayisi} işlem. Ayrıntıyı aç`}
              onClick={() => setSecili(b.no)}
            >
              <span className="blok-no">#{b.no}</span>
              <span className="blok-icerik">
                {b.tur === "bos" ? "Boş" : b.tur === "oy" ? `${b.islemSayisi} oy` : `${b.islemSayisi} işlem`}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="etiket-mono soluk blok-ipucu">Bir bloğa tıklayarak içine bakabilirsiniz</div>
      {secili != null && (
        <Suspense fallback={null}>
          <BlokPaneli blokNo={secili} kapat={() => setSecili(null)} degistir={(n) => setSecili(Math.max(0, n))} />
        </Suspense>
      )}
    </section>
  );
}

/** Katılım oranını dolan bir halka olarak gösterir (oran: 0–1). */
export function KatilimHalkasi({ oran, etiket = "Katılım", alt }) {
  const r = 52;
  const cevre = 2 * Math.PI * r;
  const [dolu, setDolu] = useState(hareketAzalt() ? oran : 0);
  useEffect(() => {
    const z = setTimeout(() => setDolu(oran), 80);
    return () => clearTimeout(z);
  }, [oran]);
  return (
    <div className="katilim-halkasi">
      <svg viewBox="0 0 128 128" role="img" aria-label={`${etiket}: yüzde ${Math.round(oran * 100)}`}>
        <circle cx="64" cy="64" r={r} className="halka-zemin" />
        <circle
          cx="64"
          cy="64"
          r={r}
          className="halka-dolu"
          strokeDasharray={cevre}
          strokeDashoffset={cevre * (1 - dolu)}
          transform="rotate(-90 64 64)"
        />
      </svg>
      <div className="halka-ic" aria-hidden="true">
        <span className="halka-deger">
          %<SayanSayi deger={Math.round(oran * 1000) / 10} bicim={(v) => (Math.round(v * 10) / 10).toLocaleString("tr-TR")} />
        </span>
        <span className="etiket-mono halka-etiket">{etiket}</span>
      </div>
      {alt && <div className="etiket-mono halka-alt">{alt}</div>}
    </div>
  );
}
