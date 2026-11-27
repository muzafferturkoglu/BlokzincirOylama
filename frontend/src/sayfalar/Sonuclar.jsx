// SONUÇLAR: oylama sürerken yalnızca katılım, seçim bitince tam sonuçlar.

import { Star } from "lucide-react";
import YenidenOynat from "../bilesenler/YenidenOynat.jsx";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { CubukListesi, IlerlemeCubugu } from "../bilesenler/Ortak.jsx";
import Grafik from "../bilesenler/Grafik.jsx";
import { sayi, yuzde, tarihSaat } from "../yardimcilar/bicim.js";
import { SayanSayi } from "../bilesenler/Canli.jsx";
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

/**
 * Bir pusulanın sonucu: en çok oy alan DEV RAKAMLA üstte, diğer seçenekler altında satır satır.
 * Eşitlik varsa kazanan gösterilmez, eşit olanlar yazılır.
 */
function SonucTablosu({ pusula }) {
  if (pusula.toplamOy === 0) return <p className="soluk">Bu pusulada oy kullanılmadı.</p>;
  const sirali = pusula.secenekler
    .map((ad, i) => ({ ad, oy: pusula.sonuclar[i] }))
    .sort((a, b) => b.oy - a.oy);
  const enYuksek = sirali[0].oy;
  const ondekiler = sirali.filter((s) => s.oy === enYuksek);
  const esitlik = ondekiler.length > 1;

  return (
    <>
      {esitlik ? (
        <div className="kazanan">
          <div>
            <div className="kazanan-etiket">Eşitlik · {sayi(enYuksek)} oy</div>
            <div className="esitlik">{ondekiler.map((s) => s.ad).join(" = ")}</div>
          </div>
        </div>
      ) : (
        <div className="kazanan">
          <div>
            <div className="kazanan-etiket">
              En çok oy <span className="kazandi-bandi">Önde</span>
            </div>
            <div className="kazanan-ad">{sirali[0].ad}</div>
            <div className="kazanan-oy">
              <SayanSayi deger={enYuksek} /> oy
            </div>
            <div className="kazanan-cubuk" aria-hidden="true">
              <span style={{ width: `${(enYuksek / pusula.toplamOy) * 100}%` }} />
            </div>
          </div>
          <div className="kazanan-yuzde">
            <small>%</small>
            <SayanSayi deger={Math.round((enYuksek / pusula.toplamOy) * 1000) / 10} bicim={(v) => ondalik(Math.round(v * 10) / 10)} sure={1500} />
          </div>
        </div>
      )}
      <div className="sonuc-satirlari">
        {sirali.slice(esitlik ? 0 : 1).map((s, i) => (
          <div className="sonuc-satiri" key={s.ad} style={{ "--sira": i }}>
            <span className="sonuc-satiri-ad">{s.ad}</span>
            <span className="sonuc-satiri-oy"><SayanSayi deger={s.oy} /> oy</span>
            <span className="sonuc-satiri-yuzde">%{yuzdeSayisi(s.oy, pusula.toplamOy)}</span>
            <span className="sonuc-satiri-cubuk" aria-hidden="true">
              <span style={{ width: `${(s.oy / pusula.toplamOy) * 100}%` }} />
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * Bölge bölge oy payları: her bölge bir satır, adaylar %100'e tamamlanan dilimler.
 * Seçenek sayısı paletteki renk sayısını (4) aşarsa yalnızca tablo gösterilir.
 */
function BolgeGrafigi({ bolgeler, pusula }) {
  const paylar = bolgeler.map((b) => {
    const oylar = pusula.bolgeSonuclari[b.id] ?? pusula.secenekler.map(() => 0);
    const toplam = oylar.reduce((a, c) => a + c, 0);
    return { oylar, toplam };
  });
  return (
    <Grafik
      etiket={`${pusula.baslik}: bölge bölge oy payları`}
      yukseklik={60 + bolgeler.length * 44}
      bagimliliklar={[JSON.stringify(pusula.bolgeSonuclari)]}
      ayarlar={(r) => ({
        type: "bar",
        data: {
          labels: bolgeler.map((b) => b.ad),
          datasets: pusula.secenekler.map((ad, i) => ({
            label: ad,
            data: paylar.map((p) => (p.toplam ? (p.oylar[i] / p.toplam) * 100 : 0)),
            oylar: paylar.map((p) => p.oylar[i]),
            backgroundColor: r.seriler[i],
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
 * Seçim geneli toplam: birden fazla pusulada AYNI ADLA geçen seçeneklerin toplamı.
 * Ör. üç milletvekili pusulasındaki "Mavi Parti" oylarının toplamı.
 */
function SecimGeneliToplam({ secim }) {
  const toplamlar = new Map(); // seçenek adı → { oy, pusulaSayisi }
  for (const p of secim.pusulalar) {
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
        <span className="soluk kucuk">Birden fazla pusulada aynı adla yer alan seçenekler</span>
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
      {bitti && (
        <button type="button" className="anons-tekrar etiket-mono" onClick={anons.ac}>
          <Star className="ikon" aria-hidden="true" /> Kazanan anonsunu oynat
        </button>
      )}
      {!bitti && secim.asama === "oylama" && (
        <div className="bilgi-kutusu uyari">
          <strong>Oylama sürüyor.</strong>{" "}
          {secim.gizli
            ? "Bu seçim kapalı zarf yöntemiyle oylanıyor: oylama sürerken zincirde yalnızca zarfların parmak izi var, seçimler görünmez. Sonuçlar zarflar açılınca belli olur."
            : "Bu seçim açık oyludur: her oy, cüzdan adresi ve seçimiyle birlikte zincire herkese açık yazılır; ara sonucu isteyen herkes hesaplayabilir (ör. canlı oy akışındaki “Doğrula” ile). Site toplamları kolaylık olsun diye seçim bitince gösterir; bu bir gizlilik önlemi değildir."}
        </div>
      )}
      {secim.asama === "acilis" && (
        <div className="bilgi-kutusu uyari">
          <strong>Zarflar açılıyor.</strong> Oylar seçmenler zarflarını açtıkça sayılıyor. Açılan her zarfın seçimi o andan
          itibaren zincirde herkese açıktır. Kesin sonuçlar açma süresi bitince ({tarihSaat(secim.acmaBitis)}) gösterilecek.
        </div>
      )}

      {!bitti && <KatilimListesi secim={secim} />}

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

/** Oylama sürerken: her pusulanın katılımı tek kartta, ince çubuklarla; en yüksek katılım vurgulu. */
function KatilimListesi({ secim }) {
  const satirlar = secim.pusulalar.map((p) => {
    const hak = hakSahibi(secim, p);
    return { p, hak, oran: hak ? p.katilim / hak : 0 };
  });
  const enYuksek = Math.max(0, ...satirlar.map((s) => s.oran));
  return (
    <section className="bolum bosluk-ust">
      <div className="kart katilim-listesi">
        {satirlar.map(({ p, hak, oran }, i) => (
          <div key={p.id} className={`katilim-satiri${oran === enYuksek && enYuksek > 0 ? " onde" : ""}`} style={{ "--sira": i }}>
            <div className="katilim-satiri-ust">
              <span className="katilim-satiri-ad">{p.baslik}</span>
              <span className="katilim-satiri-deger">
                {sayi(p.katilim)} / {sayi(hak)} · <strong>{yuzde(p.katilim, hak)}</strong>
                {secim.gizli && <> · {sayi(p.toplamOy)} zarf açıldı</>}
              </span>
            </div>
            <div className="katilim-cubuk"><i style={{ width: `${oran * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Sonuclar() {
  return <SecimSayfasi>{(secim) => <SonuclarIcerik secim={secim} />}</SecimSayfasi>;
}
