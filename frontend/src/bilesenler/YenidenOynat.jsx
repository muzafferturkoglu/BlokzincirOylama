// SEÇİMİ YENİDEN OYNAT: biten seçimde oyların zincire yazılış sırasını baştan oynatır.
// Sonuç çubukları oy oy büyür; zaman çubuğundaki çentikler liderliğin değiştiği anlardır.
// Veriler zincirdeki OyVerildi kayıtlarından okunur (gizli oyda: zarfların açıldığı sıra).

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { secimOylariniOku } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { kisaAdres, sayi, tarihSaat } from "../yardimcilar/bicim.js";

const HIZLAR = [1, 4, 16];
const ADIM_MS = 900; // 1× hızda iki oy arası süre

const yuzdeMetni = (pay, payda) => `%${payda ? ((pay / payda) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) : 0}`;

/** Oy dizisinden her pusula için "o ana kadarki" sayımları ve liderlik değişimlerini hesaplar. */
function hazirla(secim, oylar) {
  const sayac = Object.fromEntries(secim.pusulalar.map((p) => [p.id, p.secenekler.map(() => 0)]));
  const lider = {};
  const anlar = []; // her oydan sonraki sayımların kopyası
  const degisimler = [];
  oylar.forEach((o, i) => {
    const s = sayac[o.pusulaId];
    if (!s) return anlar.push(null);
    s[o.secenekNo] += 1;
    const enCok = s.indexOf(Math.max(...s));
    if (lider[o.pusulaId] !== undefined && lider[o.pusulaId] !== enCok) degisimler.push({ i, pusulaId: o.pusulaId });
    lider[o.pusulaId] = enCok;
    anlar.push(Object.fromEntries(Object.entries(sayac).map(([k, v]) => [k, [...v]])));
  });
  return { anlar, degisimler };
}

export default function YenidenOynat({ secim }) {
  const { veri: oylar } = useVeri(() => secimOylariniOku(secim.id, { zamanlar: true }), [secim.id]);
  const [konum, setKonum] = useState(0); // gösterilen oy sayısı (0..N)
  const [oynuyor, setOynuyor] = useState(false);
  const [hiz, setHiz] = useState(4);

  const veri = useMemo(() => (oylar ? hazirla(secim, oylar) : null), [secim, oylar]);
  const N = oylar?.length ?? 0;

  useEffect(() => {
    if (!oynuyor) return;
    if (konum >= N) return setOynuyor(false);
    const z = setTimeout(() => setKonum((k) => k + 1), ADIM_MS / hiz);
    return () => clearTimeout(z);
  }, [oynuyor, konum, N, hiz]);

  if (!oylar || N === 0) return null;

  // Gösterilen andaki sayımlar (konum 0 → hepsi sıfır)
  let simdiki = null;
  for (let i = konum - 1; i >= 0 && !simdiki; i--) simdiki = veri.anlar[i];
  const son = konum > 0 ? oylar[konum - 1] : null;
  const degisimAni = veri.degisimler.find((d) => d.i === konum - 1);

  const baslat = () => {
    if (konum >= N) setKonum(0);
    setOynuyor((o) => !o);
  };

  return (
    <section className="bolum yeniden-oynat">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Seçimi yeniden oynat</h2>
        <span className="soluk kucuk">
          {sayi(konum)} / {sayi(N)} oy {son?.zaman ? `· ${tarihSaat(son.zaman)}` : ""}
        </span>
      </div>
      <div className="kart oynat-kart">
        <div className="oynat-pusulalar">
          {secim.pusulalar.map((p) => {
            const s = simdiki?.[p.id] ?? p.secenekler.map(() => 0);
            const toplam = s.reduce((a, x) => a + x, 0);
            const enCok = Math.max(...s);
            return (
              <div key={p.id} className={`oynat-pusula${degisimAni?.pusulaId === p.id ? " degisti" : ""}`}>
                <div className="oynat-pusula-ust">
                  <strong>{p.baslik}</strong>
                  <span className="soluk kucuk">{sayi(toplam)} oy</span>
                </div>
                {p.secenekler.map((ad, i) => (
                  <div key={ad} className={`oynat-satir${toplam > 0 && s[i] === enCok ? " onde" : ""}`}>
                    <span className="oynat-ad">{ad}</span>
                    <span className="oynat-ray"><i style={{ width: `${toplam ? (s[i] / toplam) * 100 : 0}%` }} /></span>
                    <span className="oynat-deger">
                      {yuzdeMetni(s[i], toplam)} · {sayi(s[i])}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <div className="oynat-kontrol">
          <button type="button" className="oynat-dugme" onClick={baslat} aria-label={oynuyor ? "Durdur" : "Oynat"}>
            {oynuyor ? <Pause className="ikon" aria-hidden="true" /> : konum >= N ? <RotateCcw className="ikon" aria-hidden="true" /> : <Play className="ikon" aria-hidden="true" />}
          </button>
          <div className="oynat-zaman">
            <div className="oynat-zaman-ray">
              <div className="oynat-zaman-dolu" style={{ width: `${(konum / N) * 100}%` }} />
              {veri.degisimler.map((d) => (
                <span key={`${d.i}-${d.pusulaId}`} className="oynat-centik" style={{ left: `${((d.i + 1) / N) * 100}%` }} title="Liderlik değişti" />
              ))}
              <input
                type="range"
                min={0}
                max={N}
                step={1}
                value={konum}
                onChange={(e) => {
                  setOynuyor(false);
                  setKonum(Number(e.target.value));
                }}
                aria-label="Oynatma konumu"
              />
            </div>
            <div className="oynat-zaman-alt">
              <span>Başlangıç</span>
              <span>{degisimAni ? "Liderlik değişti" : veri.degisimler.length ? `${veri.degisimler.length} liderlik değişimi` : ""}</span>
              <span>Bitiş</span>
            </div>
          </div>
          <div className="oynat-hizlar" role="group" aria-label="Oynatma hızı">
            {HIZLAR.map((h) => (
              <button key={h} type="button" className={h === hiz ? "secili" : ""} onClick={() => setHiz(h)} aria-pressed={h === hiz}>
                {h}×
              </button>
            ))}
          </div>
        </div>
        {son && (
          <div className="oynat-son">
            <i aria-hidden="true" /> Son gelen oy: <code>{kisaAdres(son.secmen)}</code> · blok {sayi(son.blokNo)}
          </div>
        )}
      </div>
    </section>
  );
}
