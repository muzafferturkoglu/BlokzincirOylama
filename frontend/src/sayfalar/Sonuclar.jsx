// SONUÇLAR: oylama sürerken yalnızca katılım, seçim bitince tam sonuçlar.

import { Check, Star, X } from "lucide-react";
import { useMemo } from "react";
import YenidenOynat from "../bilesenler/YenidenOynat.jsx";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { CubukListesi, IlerlemeCubugu } from "../bilesenler/Ortak.jsx";
import Grafik from "../bilesenler/Grafik.jsx";
import { sayi, yuzde, tarihSaat } from "../yardimcilar/bicim.js";
import { SayanSayi, useSaniye } from "../bilesenler/Canli.jsx";
import { bolgeKatilimi, katilimHesapla, oyZamanSerisi } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import SayimiKendinYap from "../bilesenler/SayimiKendinYap.jsx";
import VeriIndir from "../bilesenler/VeriIndir.jsx";
import KazananAnonsu, { useAnons } from "../bilesenler/KazananAnonsu.jsx";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const ondalik = (v) => v.toLocaleString("tr-TR", { maximumFractionDigits: 1, minimumFractionDigits: v % 1 ? 1 : 0 });

/** Pusulanın geçerli olduğu bölgeler (boş liste = tüm bölgeler). */
const pusulaBolgeleri = (secim, pusula) =>
  pusula.bolgeler.length === 0 ? secim.bolgeler : secim.bolgeler.filter((b) => pusula.bolgeler.includes(b.id));

/** Pusulada oy verebilecek toplam seçmen sayısı. */
const hakSahibi = (secim, pusula) => pusulaBolgeleri(secim, pusula).reduce((t, b) => t + b.secmenSayisi, 0);

/** "%85,7" yerine büyük rakam + küçük yüzde işareti: [sayı metni] */
const yuzdeSayisi = (pay, payda) =>
  payda ? ((pay / payda) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) : "0";

/** Seçeneğin solundaki daire: baş harfler; referandumda Evet için ✓, Hayır için ✗ (oy pusulasıyla aynı). */
function secenekSimgesi(ad, referandum) {
  const temiz = ad.trim();
  if (referandum && /^evet$/i.test(temiz)) return <Check className="ikon" aria-hidden="true" />;
  if (referandum && /^hay[ıi]r$/i.test(temiz)) return <X className="ikon" aria-hidden="true" />;
  return temiz
    .split(/\s+/)
    .slice(0, 2)
    .map((kelime) => kelime[0])
    .join("")
    .toLocaleUpperCase("tr-TR");
}

/**
 * Bir pusulanın kesin sonucu: üstte kazanan kartı (ad, oy, ikinciyle fark, büyük yüzde),
 * altında bütün seçenekler sıralı; baş harfli daireler oy pusulasındakiyle aynı.
 * Eşitlik varsa kazanan gösterilmez, eşit olanlar yazılır.
 */
function SonucTablosu({ pusula }) {
  // Gizli seçimde zarf atılmış ama hiçbiri açılmamışsa "oy kullanılmadı" demek yanlış olur
  if (pusula.toplamOy === 0)
    return (
      <p className="soluk">
        {pusula.toplamZarf > 0 ? "Bu pusulada hiçbir zarf açılmadı; sayılan oy yok." : "Bu pusulada oy kullanılmadı."}
      </p>
    );
  const referandum = pusula.tur === "referandum";
  const sirali = pusula.secenekler
    .map((ad, i) => ({ ad, oy: pusula.sonuclar[i] }))
    .sort((a, b) => b.oy - a.oy);
  const enYuksek = sirali[0].oy;
  const ondekiler = sirali.filter((s) => s.oy === enYuksek);
  const esitlik = ondekiler.length > 1;
  const fark = esitlik ? 0 : enYuksek - (sirali[1]?.oy ?? 0);

  return (
    <div className="sonuc-kazanan-kabi">
      {esitlik ? (
        <div className="sonuc-kazanan esitlik">
          <span className="sonuc-avatar" aria-hidden="true">=</span>
          <div className="sonuc-kazanan-metin">
            <small>Eşitlik · her biri {sayi(enYuksek)} oy</small>
            <b>{ondekiler.map((s) => s.ad).join(" = ")}</b>
          </div>
        </div>
      ) : (
        <div className="sonuc-kazanan">
          <span className="sonuc-avatar" aria-hidden="true">{secenekSimgesi(sirali[0].ad, referandum)}</span>
          <div className="sonuc-kazanan-metin">
            <small>{referandum ? "Sonuç" : "Kazanan"}</small>
            <b>{sirali[0].ad}</b>
            <span>
              <SayanSayi deger={enYuksek} /> oy
              {sirali.length > 1 && <> · ikinciden {sayi(fark)} oy önde</>}
            </span>
          </div>
          <div className="sonuc-kazanan-yuzde">
            <small>%</small>
            <SayanSayi deger={Math.round((enYuksek / pusula.toplamOy) * 1000) / 10} bicim={(v) => ondalik(Math.round(v * 10) / 10)} sure={1500} />
          </div>
        </div>
      )}
      <ol className="sonuc-sira">
        {sirali.map((s, i) => (
          <li key={s.ad} className={!esitlik && i === 0 ? "birinci" : ""} style={{ "--sira": i }}>
            <span className="sonuc-avatar" aria-hidden="true">{secenekSimgesi(s.ad, referandum)}</span>
            <div className="sonuc-sira-govde">
              <div className="sonuc-sira-ust">
                <span className="sonuc-sira-ad">{s.ad}</span>
                <span className="sonuc-sira-oy">
                  <SayanSayi deger={s.oy} /> oy · <b>%{yuzdeSayisi(s.oy, pusula.toplamOy)}</b>
                </span>
              </div>
              <span className="sonuc-sira-cubuk" aria-hidden="true">
                <i style={{ width: `${(s.oy / pusula.toplamOy) * 100}%` }} />
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Bölge bölge oy payları: her bölge bir satır, adaylar %100'e tamamlanan dilimler.
 * Seçenek sayısı paletteki renk sayısını (4) aşarsa yalnızca tablo gösterilir.
 */
/** "#0a0a0a" ya da "rgb(…)" rengini verilen saydamlıkta rgba'ya çevirir (grafik tuvali CSS değişkeni okuyamaz). */
function saydam(renk, alfa) {
  const hex = renk.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
  }
  const rgb = renk.match(/rgba?\(([^)]+)\)/);
  if (rgb) {
    const [r, g, bl] = rgb[1].split(/[\s,/]+/);
    return `rgba(${r}, ${g}, ${bl}, ${alfa})`;
  }
  return renk;
}

function BolgeGrafigi({ bolgeler, pusula }) {
  const paylar = bolgeler.map((b) => {
    const oylar = pusula.bolgeSonuclari[b.id] ?? pusula.secenekler.map(() => 0);
    const toplam = oylar.reduce((a, c) => a + c, 0);
    return { oylar, toplam };
  });
  // Renkler sonuç sırasına göre: genel kazanan kırmızı (kazanan kartıyla aynı), diğerleri sırayla açılan gri.
  // Eşitlikte kimse kırmızı olmaz. Dilimler de bu sırayla dizilir: kazanan en solda.
  const sira = pusula.secenekler.map((_, i) => i).sort((x, y) => pusula.sonuclar[y] - pusula.sonuclar[x]);
  const esitlik = sira.length > 1 && pusula.sonuclar[sira[0]] === pusula.sonuclar[sira[1]];
  const griSayisi = esitlik ? sira.length : sira.length - 1;
  // k. gri: koyudan (0,6) açığa (0,18) eşit adımlarla
  const gri = (r, k) => saydam(r.metin, 0.6 - (k * 0.42) / Math.max(1, griSayisi - 1));
  const renkSec = (r, k) => (esitlik ? gri(r, k) : k === 0 ? r.vurgu : gri(r, k - 1));
  return (
    <Grafik
      etiket={`${pusula.baslik}: bölge bölge oy payları`}
      yukseklik={60 + bolgeler.length * 44}
      bagimliliklar={[JSON.stringify(pusula.bolgeSonuclari), JSON.stringify(pusula.sonuclar)]}
      ayarlar={(r) => ({
        type: "bar",
        data: {
          labels: bolgeler.map((b) => b.ad),
          datasets: sira.map((i, k) => ({
            label: pusula.secenekler[i],
            data: paylar.map((p) => (p.toplam ? (p.oylar[i] / p.toplam) * 100 : 0)),
            oylar: paylar.map((p) => p.oylar[i]),
            backgroundColor: renkSec(r, k),
            borderColor: r.yuzey, // dilimler arasında ince boşluk
            borderWidth: { left: 0, right: 2, top: 0, bottom: 0 },
            borderSkipped: false,
            barThickness: 24,
          })),
        },
        options: {
          indexAxis: "y",
          maintainAspectRatio: false,
          animation: hareketAzalt() ? false : { duration: 1200, easing: "easeOutCubic", delay: (c) => c.datasetIndex * 120 },
          scales: {
            x: { stacked: true, max: 100, ticks: { callback: (d) => `%${d}` }, grid: { color: r.cizgi }, border: { color: r.eksen } },
            y: { stacked: true, grid: { display: false }, ticks: { color: r.metin } },
          },
          plugins: {
            legend: { position: "top", align: "start", labels: { boxWidth: 12, boxHeight: 12, color: r.metin } },
            tooltip: {
              callbacks: {
                label: (c) => ` ${c.dataset.label}: ${sayi(c.dataset.oylar[c.dataIndex])} oy (%${c.parsed.x.toLocaleString("tr-TR", { maximumFractionDigits: 1 })})`,
              },
            },
          },
        },
      })}
    />
  );
}

function BolgeKirilimi({ secim, pusula }) {
  const bolgeler = pusulaBolgeleri(secim, pusula);
  if (bolgeler.length < 2) return null;
  const grafikUygun = pusula.secenekler.length <= 4;
  return (
    <div className="bosluk-ust">
      <h4 style={{ margin: "0 0 8px" }}>Bölge bölge oy payları</h4>
      {grafikUygun && <BolgeGrafigi bolgeler={bolgeler} pusula={pusula} />}
      <details className="bosluk-ust" open={!grafikUygun}>
      <summary>Tablo görünümü</summary>
      <div className="tablo-kabi bosluk-ust">
        <table>
          <thead>
            <tr>
              <th>Bölge</th>
              {pusula.secenekler.map((s) => (
                <th key={s} className="sayi">
                  {s}
                </th>
              ))}
              <th className="sayi">Katılım</th>
            </tr>
          </thead>
          <tbody>
            {bolgeler.map((b) => {
              const oylar = pusula.bolgeSonuclari[b.id] ?? pusula.secenekler.map(() => 0);
              const toplam = oylar.reduce((a, c) => a + c, 0);
              const enYuksek = Math.max(...oylar);
              return (
                <tr key={b.id}>
                  <td>{b.ad}</td>
                  {oylar.map((o, i) => (
                    <td key={i} className="sayi" style={{ fontWeight: o === enYuksek && toplam > 0 ? 700 : 400 }}>
                      {sayi(o)}
                      <div className="soluk kucuk">{yuzde(o, toplam)}</div>
                    </td>
                  ))}
                  <td className="sayi">{yuzde(toplam, b.secmenSayisi)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </details>
    </div>
  );
}

/**
 * Seçim geneli toplam: birden fazla ADAY pusulasında AYNI ADLA geçen seçeneklerin toplamı.
 * Ör. üç milletvekili pusulasındaki "Mavi Parti" oylarının toplamı.
 * Referandumlar katılmaz: farklı soruların "Evet" ya da "Hayır" oylarını toplamanın bir anlamı yoktur.
 */
function SecimGeneliToplam({ secim }) {
  const toplamlar = new Map(); // seçenek adı → { oy, pusulaSayisi }
  for (const p of secim.pusulalar.filter((x) => x.tur === "aday")) {
    p.secenekler.forEach((ad, i) => {
      const anahtar = ad.trim();
      const kayit = toplamlar.get(anahtar) ?? { oy: 0, pusulaSayisi: 0 };
      toplamlar.set(anahtar, { oy: kayit.oy + p.sonuclar[i], pusulaSayisi: kayit.pusulaSayisi + 1 });
    });
  }
  const ortaklar = [...toplamlar.entries()].filter(([, v]) => v.pusulaSayisi > 1).sort((a, b) => b[1].oy - a[1].oy);
  if (ortaklar.length === 0) return null;

  return (
    <section className="bolum">
      <div className="bolum-basligi">
        <h2>Seçim geneli toplam</h2>
        <span className="soluk kucuk">Birden fazla aday pusulasında aynı adla yer alan seçenekler</span>
      </div>
      <div className="kart">
        <CubukListesi secenekler={ortaklar.map(([ad]) => ad)} oylar={ortaklar.map(([, v]) => v.oy)} />
        <p className="soluk kucuk" style={{ marginBottom: 0 }}>
          Örneğin bir partinin tüm milletvekili pusulalarında aldığı oyların toplamı. Sandalye dağılımı ülkeye özgü
          kurallara bağlı olduğu için hesaplanmaz.
        </p>
      </div>
    </section>
  );
}

function SonuclarIcerik({ secim }) {
  const anons = useAnons(secim);
  if (secim.asama === "iptal") return <div className="bilgi-kutusu">Bu seçim iptal edildi.</div>;
  if (secim.asama === "hazirlik")
    return <div className="bilgi-kutusu uyari">Oylama henüz başlamadı. Sonuçlar seçim bittiğinde burada yayınlanacak.</div>;

  const bitti = secim.asama === "bitti";
  return (
    <>
      {anons.acik && <KazananAnonsu secim={secim} kapat={anons.kapat} />}
      {bitti && anons.sonucVar && (
        <button type="button" className="anons-tekrar etiket-mono" onClick={anons.ac}>
          <Star className="ikon" aria-hidden="true" /> Kazanan anonsunu oynat
        </button>
      )}
      {!bitti && (
        <section className="bolum sonuc-katilim-bolumu">
          <SonucDurumu secim={secim} />
          <KatilimPanosu secim={secim} />
        </section>
      )}

      {bitti && <section className="bolum bosluk-ust">
        {secim.pusulalar.map((p) => {
          const hak = hakSahibi(secim, p);
          return (
            <div className="sonuc-blok" key={p.id}>
              <div className="sonuc-blok-ust">
                <h3>{p.baslik}</h3>
                <span className="sonuc-katilim">
                  {sayi(p.katilim)} / {sayi(hak)} seçmen · katılım {yuzde(p.katilim, hak)}
                  {secim.gizli && !bitti && <> · {sayi(p.toplamOy)} zarf açıldı</>}
                  {secim.gizli && bitti && p.toplamZarf > p.toplamOy && (
                    <> · {sayi(p.toplamZarf - p.toplamOy)} zarf açılmadığı için sayılmadı</>
                  )}
                </span>
              </div>
              {bitti ? (
                <>
                  <SonucTablosu pusula={p} />
                  <BolgeKirilimi secim={secim} pusula={p} />
                </>
              ) : (
                <IlerlemeCubugu deger={p.katilim} toplam={hak} etiket={`${p.baslik} katılım`} />
              )}
            </div>
          );
        })}
      </section>}

      {bitti && <YenidenOynat secim={secim} />}
      {bitti && <SecimGeneliToplam secim={secim} />}
      <SayimiKendinYap secim={secim} />
      <VeriIndir secim={secim} />
    </>
  );
}

/** Katılıma göre renk sınıfı (seçim kartlarıyla aynı): %60+ yeşil, %30–60 sarı, altı gri. */
const katilimSinifi = (oran) => (oran >= 0.6 ? "katilim-yuksek" : oran >= 0.3 ? "katilim-orta" : "katilim-dusuk");

/** Oylama sürerken sayfanın başındaki ince durum satırı. Uzun açıklama "Neden?" altında. */
function SonucDurumu({ secim }) {
  // Sayfa verisi her yenilendiğinde saat güncellenir
  const guncelleme = useMemo(
    () => new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [secim],
  );
  const acilis = secim.asama === "acilis";
  const baslik = acilis ? "Zarflar açılıyor" : "Oylama sürüyor";
  const ne = acilis
    ? `kesin sonuçlar zarf açma süresi bitince açıklanacak · ${tarihSaat(secim.acmaBitis)}`
    : secim.gizli
      ? `sonuçlar zarflar açılınca belli olacak · bitiş ${tarihSaat(secim.bitis)}`
      : `sonuçlar oylama bitince açıklanacak · bitiş ${tarihSaat(secim.bitis)}`;
  const neden = acilis
    ? "Oylar seçmenler zarflarını açtıkça sayılıyor. Açılan her zarfın seçimi o andan itibaren zincirde herkese açıktır. Kesin sonuçlar açma süresi bitince gösterilir."
    : secim.gizli
      ? "Bu seçim kapalı zarf yöntemiyle oylanıyor: oylama sürerken zincirde yalnızca zarfların parmak izi var, seçimler görünmez. Sonuçlar zarflar açılınca belli olur."
      : "Bu seçim açık oyludur: her oy, cüzdan adresi ve seçimiyle birlikte zincire herkese açık yazılır; ara sonucu isteyen herkes hesaplayabilir (ör. canlı oy akışındaki “Doğrula” ile). Site toplamları kolaylık olsun diye seçim bitince gösterir; bu bir gizlilik önlemi değildir.";
  return (
    <div className="sonuc-durum" role="status">
      <span className="sonuc-durum-nokta" aria-hidden="true" />
      <span className="sonuc-durum-metin">
        <strong>{baslik}</strong> · {ne} · son güncelleme {guncelleme}
      </span>
      <details className="sonuc-durum-neden">
        <summary>Neden şimdi gösterilmiyor?</summary>
        <p>{neden}</p>
      </details>
    </div>
  );
}

const saatDakika = (t) => new Date(t * 1000).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** Kartın altında ince oy akışı şeridi: oylama başından şimdiye birikimli oy, yanında ilk ve son oyun saati. */
function OyAkisiSeridi({ secim, simdi }) {
  const toplam = secim.pusulalar.reduce((t, p) => t + (p.katilim ?? 0), 0);
  const { veri: seri } = useVeri(() => oyZamanSerisi(secim.id), [secim.id, toplam]);
  const G = 600;
  const Y = 32;
  let cizgi = "";
  if (seri?.length) {
    const bas = secim.baslangic;
    const son = Math.max(bas + 60, Math.min(simdi, secim.bitis));
    const enFazla = seri.at(-1).toplam;
    const x = (t) => Math.min(G, Math.max(0, ((t - bas) / (son - bas)) * G));
    const y = (v) => Y - 2 - (v / enFazla) * (Y - 6);
    let onceki = 0;
    cizgi = `M0 ${y(0).toFixed(1)}`;
    for (const o of seri) {
      const xx = x(o.zaman).toFixed(1);
      cizgi += ` L${xx} ${y(onceki).toFixed(1)} L${xx} ${y(o.toplam).toFixed(1)}`;
      onceki = o.toplam;
    }
    cizgi += ` L${G} ${y(onceki).toFixed(1)}`;
  }
  return (
    <div className="sonuc-akis-serit">
      <span>{secim.gizli ? "Zarf akışı" : "Oy akışı"}</span>
      <svg viewBox={`0 0 ${G} ${Y}`} preserveAspectRatio="none" aria-hidden="true">
        {cizgi && <path d={cizgi} vectorEffect="non-scaling-stroke" />}
      </svg>
      <span>
        {!seri ? "okunuyor…" : seri.length === 0 ? "henüz oy yok" : `ilk ${saatDakika(seri[0].zaman)} · son ${saatDakika(seri.at(-1).zaman)}`}
      </span>
    </div>
  );
}

/** "Pusulalara göre" / "Bölgelere göre": ad, ince çubuk, "3/4" ve yüzde; sayılar sağa hizalı. */
function KatilimTablosu({ baslik, satirlar }) {
  return (
    <div className="sonuc-katilim-tablo">
      <div className="sonuc-katilim-tablo-baslik">{baslik}</div>
      <ul>
        {satirlar.map((r, i) => {
          const oran = r.payda ? r.pay / r.payda : 0;
          return (
            <li key={r.anahtar} className={katilimSinifi(oran)} style={{ "--sira": i }}>
              <span className="sonuc-katilim-ad" title={r.ad}>
                {r.ad}
                {r.ek && <small>{r.ek}</small>}
              </span>
              <span className="sonuc-katilim-cubuk" aria-hidden="true">
                <i style={{ width: `${Math.min(100, oran * 100)}%` }} />
              </span>
              <span className="sonuc-katilim-oran">
                {sayi(r.pay)}/{sayi(r.payda)}
              </span>
              <strong className="sonuc-katilim-yuzde">{yuzde(r.pay, r.payda)}</strong>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Oylama sürerken: üstte dört temel sayı, altta pusula ve bölge katılımı yan yana, en altta oy akışı. */
function KatilimPanosu({ secim }) {
  const simdi = useSaniye();
  const k = katilimHesapla(secim);
  const oran = k?.oran ?? 0;
  const acilis = secim.asama === "acilis";
  const kullanilan = secim.pusulalar.reduce((t, p) => t + (p.katilim ?? 0), 0);
  const kalan = Math.max(0, (acilis ? secim.acmaBitis : secim.bitis) - simdi);
  const gun = Math.floor(kalan / 86400);
  const sa = Math.floor((kalan % 86400) / 3600);
  const dk = Math.floor((kalan % 3600) / 60);

  const pusulaSatirlari = secim.pusulalar.map((p) => ({
    anahtar: p.id,
    ad: p.baslik,
    pay: p.katilim,
    payda: hakSahibi(secim, p),
    ek: acilis ? `${sayi(p.toplamOy)} zarf açıldı` : null,
  }));
  const bolgeSatirlari =
    secim.bolgeler.length > 1
      ? secim.bolgeler.map((b) => ({ anahtar: b.id, ad: b.ad, pay: bolgeKatilimi(secim, b.id), payda: b.secmenSayisi }))
      : null;

  return (
    <div className="sonuc-pano" aria-label="Katılım">
      <div className="sonuc-kpi">
        <div className={katilimSinifi(oran)}>
          <small>Katılım</small>
          <span className="sonuc-kpi-deger sonuc-kpi-yuzde">
            %<SayanSayi deger={Math.round(oran * 1000) / 10} bicim={(v) => ondalik(Math.round(v * 10) / 10)} />
          </span>
        </div>
        <div>
          <small>{secim.gizli ? "Zarf atan seçmen" : "Oy veren seçmen"}</small>
          <span className="sonuc-kpi-deger">{sayi(k?.oyKullanan ?? 0)}</span>
          <span className="sonuc-kpi-birim"> / {sayi(secim.toplamSecmen)}</span>
        </div>
        <div>
          <small>{secim.gizli ? "Atılan zarf" : "Kullanılan oy"}</small>
          <span className="sonuc-kpi-deger">{sayi(kullanilan)}</span>
        </div>
        <div>
          <small>{acilis ? "Zarf açmanın bitmesine" : "Oylamanın bitmesine"}</small>
          {gun > 0 && (
            <>
              <span className="sonuc-kpi-deger">{gun}</span>
              <span className="sonuc-kpi-birim">gün </span>
            </>
          )}
          <span className="sonuc-kpi-deger">{sa}</span>
          <span className="sonuc-kpi-birim">sa </span>
          <span className="sonuc-kpi-deger">{dk}</span>
          <span className="sonuc-kpi-birim">dk</span>
        </div>
      </div>
      <div className={`sonuc-katilim-sutunlar${bolgeSatirlari ? "" : " tek"}`}>
        <KatilimTablosu baslik="Pusulalara göre" satirlar={pusulaSatirlari} />
        {bolgeSatirlari && <KatilimTablosu baslik="Bölgelere göre" satirlar={bolgeSatirlari} />}
      </div>
      <OyAkisiSeridi secim={secim} simdi={simdi} />
    </div>
  );
}

export default function Sonuclar() {
  return <SecimSayfasi>{(secim) => <SonuclarIcerik secim={secim} />}</SecimSayfasi>;
}
