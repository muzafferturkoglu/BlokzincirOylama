// SONUÇLAR: oylama sürerken yalnızca katılım, seçim bitince tam sonuçlar.

import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { CubukListesi, IlerlemeCubugu } from "../bilesenler/Ortak.jsx";
import Grafik from "../bilesenler/Grafik.jsx";
import { sayi, yuzde } from "../yardimcilar/bicim.js";

/** Pusulanın geçerli olduğu bölgeler (boş liste = tüm bölgeler). */
const pusulaBolgeleri = (secim, pusula) =>
  pusula.bolgeler.length === 0 ? secim.bolgeler : secim.bolgeler.filter((b) => pusula.bolgeler.includes(b.id));

/** Pusulada oy verebilecek toplam seçmen sayısı. */
const hakSahibi = (secim, pusula) => pusulaBolgeleri(secim, pusula).reduce((t, b) => t + b.secmenSayisi, 0);

function Kazanan({ pusula }) {
  if (pusula.toplamOy === 0) return <p className="soluk">Bu pusulada oy kullanılmadı.</p>;
  const enYuksek = Math.max(...pusula.sonuclar);
  const ondekiler = pusula.secenekler.filter((_, i) => pusula.sonuclar[i] === enYuksek);
  if (ondekiler.length > 1)
    return (
      <p>
        <span className="rozet rozet-durum-kotu">Eşitlik</span> {ondekiler.join(" ve ")} eşit oy aldı ({sayi(enYuksek)} oy).
      </p>
    );
  return (
    <p>
      <span className="rozet rozet-durum-iyi">En çok oy</span> <strong>{ondekiler[0]}</strong> · {sayi(enYuksek)} oy (
      {yuzde(enYuksek, pusula.toplamOy)})
    </p>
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
          animation: false,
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
  if (secim.asama === "iptal") return <div className="bilgi-kutusu">Bu seçim iptal edildi.</div>;
  if (secim.asama === "hazirlik")
    return <div className="bilgi-kutusu uyari">Oylama henüz başlamadı. Sonuçlar seçim bittiğinde burada yayınlanacak.</div>;

  const bitti = secim.asama === "bitti";
  return (
    <>
      {!bitti && (
        <div className="bilgi-kutusu uyari">
          <strong>Oylama sürüyor.</strong> Seçmenleri etkilememek için sonuçlar seçim bitince gösterilecek; şimdilik yalnızca
          katılım görünüyor.
        </div>
      )}

      <section className="bolum bosluk-ust">
        {secim.pusulalar.map((p) => {
          const hak = hakSahibi(secim, p);
          return (
            <div className="kart" key={p.id}>
              <div className="bolum-basligi">
                <h3 style={{ margin: 0 }}>{p.baslik}</h3>
                <span className="soluk kucuk">
                  {sayi(p.toplamOy)} / {sayi(hak)} seçmen oy kullandı · katılım {yuzde(p.toplamOy, hak)}
                </span>
              </div>
              {bitti ? (
                <>
                  <Kazanan pusula={p} />
                  <CubukListesi secenekler={p.secenekler} oylar={p.sonuclar} />
                  <BolgeKirilimi secim={secim} pusula={p} />
                </>
              ) : (
                <IlerlemeCubugu deger={p.toplamOy} toplam={hak} etiket={`${p.baslik} katılım`} />
              )}
            </div>
          );
        })}
      </section>

      {bitti && <SecimGeneliToplam secim={secim} />}
    </>
  );
}

export default function Sonuclar() {
  return <SecimSayfasi>{(secim) => <SonuclarIcerik secim={secim} />}</SecimSayfasi>;
}
