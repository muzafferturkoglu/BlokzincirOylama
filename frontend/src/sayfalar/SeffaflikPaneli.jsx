// ŞEFFAFLIK PANELİ: gözlemcilerin seçimi kendilerinin denetlediği sayfa.

import { ArrowRight, Check, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, IlerlemeCubugu } from "../bilesenler/Ortak.jsx";
import { kayitNotlariGetir, ciftKayitlariBul, oyZamanSerisi, bolgeKatilimi } from "../veri/kaynak.js";
import Grafik from "../bilesenler/Grafik.jsx";
import { useVeri } from "../veri/useVeri.js";
import { SayanSayi } from "../bilesenler/Canli.jsx";
import { sayi, tarihSaat, yuzde } from "../yardimcilar/bicim.js";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Kullanılan oyların zaman içindeki birikimini gösteren küçük eğilim çizgisi. */
function OyEgilimi({ secim, toplam }) {
  const { veri: seri } = useVeri(() => oyZamanSerisi(secim.id), [secim.id, toplam]);
  if (!seri || seri.length < 2) return null;
  const bas = seri[0].zaman;
  const son = Math.max(bas + 1, seri[seri.length - 1].zaman);
  const noktalar = seri.map((o, i) => `${(((o.zaman - bas) / (son - bas)) * 100).toFixed(1)},${(22 - ((i + 1) / seri.length) * 20).toFixed(1)}`);
  return (
    <svg className="ozet-egilim" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={`0,22 ${noktalar.join(" ")}`} />
    </svg>
  );
}

function OzetSayilar({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + p.katilim, 0);
  const tamListe = secim.bolgeler.filter((b) => b.listeTamam).length;
  return (
    <div className="ozet-sayilar">
      <div className="ozet-sayi">
        <div className="deger"><SayanSayi deger={secim.toplamSecmen} /></div>
        <div className="etiket">Kayıtlı seçmen</div>
      </div>
      <div className="ozet-sayi">
        <div className="deger"><SayanSayi deger={toplamOy} /></div>
        <div className="etiket">{secim.gizli ? "Atılan zarf · tüm pusulalar" : "Kullanılan oy · tüm pusulalar"}</div>
        <OyEgilimi secim={secim} toplam={toplamOy} />
      </div>
      <div className="ozet-sayi">
        <div className="deger">
          <SayanSayi deger={tamListe} />/{secim.bolgeler.length}
        </div>
        <div className="etiket">Bölgenin listesi tam</div>
        <div className="ozet-parcalar" aria-hidden="true">
          {secim.bolgeler.map((b) => (
            <i key={b.id} className={b.listeTamam ? "tam" : ""} />
          ))}
        </div>
      </div>
      <div className="ozet-sayi">
        <div className="deger"><SayanSayi deger={secim.pusulalar.length} /></div>
        <div className="etiket">Pusula</div>
      </div>
    </div>
  );
}

function BolgeKatilimi({ secim }) {
  // Her bölge için, o bölgede geçerli pusulalardaki en yüksek oy sayısı ≈ bölgede oy kullanan seçmen
  const satirlar = secim.bolgeler.map((b) => {
    const oy = bolgeKatilimi(secim, b.id);
    return { ...b, oy, oran: b.secmenSayisi ? oy / b.secmenSayisi : 0 };
  });
  const enYuksek = Math.max(0, ...satirlar.map((b) => b.oran));
  return (
    <div className="kart">
      {satirlar.map((b, i) => (
        <div key={b.id} className={`bolge-satiri${b.oran === enYuksek && enYuksek > 0 ? " onde" : ""}`} style={{ marginBottom: 14 }}>
          <div className="cubuk-ust">
            <span>{b.ad}</span>
            <span className="cubuk-deger">
              <SayanSayi deger={b.oy} /> / {sayi(b.secmenSayisi)} · <strong>{yuzde(b.oy, b.secmenSayisi)}</strong>
            </span>
          </div>
          <IlerlemeCubugu deger={b.oy} toplam={b.secmenSayisi} etiket={`${b.ad} katılım`} />
        </div>
      ))}
      <p className="soluk kucuk" style={{ marginBottom: 0 }}>
        Bölgede en çok oy kullanılan pusulaya göre hesaplanır.
      </p>
    </div>
  );
}

function ListeDogrulama({ secim }) {
  return (
    <div className="kart tablo-kabi">
      <table>
        <thead>
          <tr>
            <th>Bölge</th>
            <th className="sayi">Beyan edilen</th>
            <th className="sayi">Sözleşmeye kaydedilen</th>
            <th>Sözleşme kayıtlarıyla tutarlı mı?</th>
          </tr>
        </thead>
        <tbody>
          {secim.bolgeler.map((b) => (
            <tr key={b.id}>
              <td>{b.ad}</td>
              <td className="sayi">{sayi(b.secmenSayisi)}</td>
              <td className="sayi">{sayi(b.yayinlananSayisi)}</td>
              <td>
                {!b.listeTamam ? (
                  <span className="rozet rozet-durum-kotu">Liste yarım – oy kullanılamaz</span>
                ) : b.listeTutarli === null ? (
                  <span className="rozet rozet-notr">Kontrol edilemedi</span>
                ) : b.listeTutarli ? (
                  <span className="rozet rozet-durum-iyi">Tutarlı</span>
                ) : (
                  <span className="rozet rozet-durum-kotu">Uyuşmazlık</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="soluk kucuk">
        Oy hakkının tek kaynağı, sözleşmedeki seçmen kayıtlarıdır. Site, zincirdeki seçmen notlarından listeyi{" "}
        <strong>kendisi yeniden kurar</strong> ve her adresin sözleşmede gerçekten bu bölgeye kayıtlı olduğunu, adres
        sayısının beyan edilenle aynı olduğunu tek tek kontrol eder. Notlarda görünmeyen bir adres sözleşmeye
        kaydedilemez; bu yüzden listede görmediğiniz bir cüzdan oy veremez.
      </p>
      <CiftKayitKontrolu secimId={secim.id} bolgeSayisi={secim.bolgeler.length} />
    </div>
  );
}

/** Aynı adresin birden fazla bölgenin listesinde olup olmadığını tarar (tehdit modeli T-14). */
function CiftKayitKontrolu({ secimId, bolgeSayisi }) {
  const { veri: ciftler, hata } = useVeri(() => ciftKayitlariBul(secimId), [secimId]);
  if (bolgeSayisi < 2) return null;
  if (hata) return <div className="bilgi-kutusu hata">Çift kayıt kontrolü yapılamadı: {hata.message}</div>;
  if (!ciftler) return <p className="soluk kucuk">Çift kayıt kontrolü yapılıyor…</p>;
  if (ciftler.length === 0)
    return (
      <div className="bilgi-kutusu basari">
        <strong className="ikonlu"><Check className="ikon" aria-hidden="true" /> Çift kayıt yok.</strong> Hiçbir cüzdan adresi
        birden fazla bölgenin listesinde değil (sözleşme bunu zaten reddeder; bu tarama zincirdeki notlardan bağımsız doğrulamadır).
      </div>
    );
  return (
    <div className="bilgi-kutusu hata">
      <strong className="ikonlu"><X className="ikon" aria-hidden="true" /> {ciftler.length} adres birden fazla bölgenin notlarında görünüyor.</strong>{" "}
      Sözleşme aynı adresin iki bölgeye kaydını reddettiği için bu durum olmamalı; bir hata olabilir. Aynı pusulada ikinci
      oy yine de sözleşme tarafından engellenir.
      <ul className="hata-listesi">
        {ciftler.slice(0, 10).map((c) => (
          <li key={c.adres}>
            <span className="ikonlu"><Adres adres={c.adres} /> <ArrowRight className="ikon" aria-hidden="true" /> {c.bolgeler.join(", ")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Kullanılan oyların zaman içindeki birikimi (tek seri: legend yok, başlık adlandırır). */
function OyZamanGrafigi({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + p.katilim, 0);
  const { veri: seri } = useVeri(() => oyZamanSerisi(secim.id), [secim.id, toplamOy]);
  if (!seri) return null;
  if (seri.length === 0) return <p className="soluk">Henüz oy kullanılmadı.</p>;

  // Grafik oylama başlangıcından (0 oy) başlar
  const noktalar = [{ x: secim.baslangic, y: 0 }, ...seri.map((o) => ({ x: o.zaman, y: o.toplam }))];
  const sonZaman = seri.at(-1).zaman;
  // Etiket hassasiyeti zaman aralığına göre: kısa aralıkta saniye, uzun aralıkta gün
  const aralik = sonZaman - secim.baslangic;
  const bicim =
    aralik < 3600
      ? { hour: "2-digit", minute: "2-digit", second: "2-digit" }
      : aralik < 86400
        ? { hour: "2-digit", minute: "2-digit" }
        : { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" };
  const saat = (s) => new Date(s * 1000).toLocaleString("tr-TR", bicim);
  return (
    <div className="kart">
      <Grafik
        etiket="Kullanılan oyların zaman içindeki birikimi"
        yukseklik={220}
        bagimliliklar={[seri.length, secim.baslangic]}
        ayarlar={(r) => ({
          type: "line",
          data: {
            datasets: [
              {
                label: "Kullanılan oy",
                data: noktalar,
                stepped: true, // her oy bir basamak
                borderColor: r.seriler[0],
                backgroundColor: r.seriler[0] + "22",
                fill: true,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 5,
              },
            ],
          },
          options: {
            maintainAspectRatio: false,
            animation: hareketAzalt() ? false : { duration: 1400, easing: "easeOutCubic" },
            animations: hareketAzalt() ? {} : { x: { from: (c) => c.chart.chartArea?.left ?? 0, duration: 1400, easing: "easeOutCubic" } },
            interaction: { mode: "index", intersect: false },
            scales: {
              x: {
                type: "linear",
                min: secim.baslangic,
                max: sonZaman + Math.max(1, Math.round(aralik * 0.03)),
                ticks: { callback: (d) => saat(d), maxTicksLimit: 5 },
                grid: { color: r.cizgi },
                border: { color: r.eksen },
              },
              y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: r.cizgi }, border: { color: r.eksen } },
            },
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { title: (c) => saat(c[0].parsed.x), label: (c) => ` ${sayi(c.parsed.y)} oy` } },
            },
          },
        })}
      />
      <p className="soluk kucuk" style={{ marginBottom: 0 }}>
        Her basamak, zincire yazılan bir oy. Kısa sürede gelen olağandışı oy yığılmaları burada görülebilir.
      </p>
    </div>
  );
}

function KayitNotlari({ secimId }) {
  const { veri: notlar } = useVeri(() => kayitNotlariGetir(secimId), [secimId]);
  const [hepsi, setHepsi] = useState(false);
  if (!notlar) return null;
  if (notlar.length === 0) return <p className="soluk">Bu seçim için kayıt notu yok.</p>;
  return (
    <div className="kart">
      <ol className="zaman-cizelgesi">
        {(hepsi ? notlar : notlar.slice(0, 8)).map((n, i) => (
          <li key={i}>
            <div className="not-baslik">{n.tur}</div>
            <div>{n.ayrinti}</div>
            <div className="soluk kucuk">
              {tarihSaat(n.zaman)}
              {n.kim && (
                <>
                  {" · "}
                  <Adres adres={n.kim} />
                </>
              )}
              {n.tur === "Oy kullanıldı" && n.islemKodu && (
                <>
                  {" · "}
                  <Link to={`/dogrula?kod=${n.islemKodu}`}>makbuzu doğrula</Link>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      {notlar.length > 8 && (
        <button type="button" className="katilim-tumu" onClick={() => setHepsi((h) => !h)}>
          {hepsi ? "Daha az göster" : `Hepsini göster (${notlar.length} not)`}
        </button>
      )}
    </div>
  );
}

export default function SeffaflikPaneli() {
  return (
    <SecimSayfasi>
      {(secim) => (
        <>
          <div className="bilgi-kutusu">
            Bu sayfadaki her bilgi <strong>doğrudan blokzincirden</strong> okunur. Cüzdan gerekmez; herkes seçimi kendisi
            denetleyebilir.
          </div>

          <section className="bolum bosluk-ust">
            <OzetSayilar secim={secim} />
          </section>

          {secim.bolgeler.length > 0 && (
            <>
              <section className="bolum">
                <h2>Bölge bölge katılım</h2>
                <BolgeKatilimi secim={secim} />
              </section>

              {secim.asama !== "hazirlik" && secim.asama !== "iptal" && (
                <section className="bolum">
                  <h2>Oylar zaman içinde</h2>
                  <OyZamanGrafigi secim={secim} />
                </section>
              )}

              <section className="bolum">
                <h2>Seçmen listesi doğrulama</h2>
                <ListeDogrulama secim={secim} />
              </section>
            </>
          )}

          <section className="bolum">
            <h2>Kayıt notları</h2>
            <p className="soluk kucuk">Seçimle ilgili her işlem zincirde silinemez bir not bırakır.</p>
            <KayitNotlari secimId={secim.id} />
          </section>
        </>
      )}
    </SecimSayfasi>
  );
}
