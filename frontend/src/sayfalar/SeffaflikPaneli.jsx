// ŞEFFAFLIK PANELİ: gözlemcilerin seçimi kendilerinin denetlediği sayfa.

import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, IlerlemeCubugu } from "../bilesenler/Ortak.jsx";
import { kayitNotlariGetir, ciftKayitlariBul, oyZamanSerisi } from "../veri/kaynak.js";
import Grafik from "../bilesenler/Grafik.jsx";
import { useVeri } from "../veri/useVeri.js";
import { SayanSayi } from "../bilesenler/Canli.jsx";
import Terim from "../bilesenler/Terim.jsx";
import { sayi, tarihSaat, yuzde } from "../yardimcilar/bicim.js";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function OzetSayilar({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + p.toplamOy, 0);
  const tamListe = secim.bolgeler.filter((b) => b.listeTamam).length;
  return (
    <div className="ozet-sayilar">
      <div className="ozet-sayi">
        <div className="deger"><SayanSayi deger={secim.toplamSecmen} /></div>
        <div className="etiket">kayıtlı seçmen</div>
      </div>
      <div className="ozet-sayi">
        <div className="deger"><SayanSayi deger={toplamOy} /></div>
        <div className="etiket">kullanılan oy (tüm pusulalar)</div>
      </div>
      <div className="ozet-sayi">
        <div className="deger">
          <SayanSayi deger={tamListe} />/{secim.bolgeler.length}
        </div>
        <div className="etiket">bölgenin listesi tam</div>
      </div>
      <div className="ozet-sayi">
        <div className="deger"><SayanSayi deger={secim.pusulalar.length} /></div>
        <div className="etiket">pusula</div>
      </div>
    </div>
  );
}

function BolgeKatilimi({ secim }) {
  // Her bölge için, o bölgede geçerli pusulalardaki en yüksek oy sayısı ≈ bölgede oy kullanan seçmen
  const satirlar = secim.bolgeler.map((b) => {
    const oy = Math.max(
      0,
      ...secim.pusulalar.map((p) => (p.bolgeSonuclari[b.id] ?? []).reduce((t, x) => t + x, 0)),
    );
    return { ...b, oy };
  });
  return (
    <div className="kart">
      {satirlar.map((b, i) => (
        <div key={b.id} className={`bolge-satiri seri-${(i % 4) + 1}`} style={{ marginBottom: 14 }}>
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
            <th className="sayi">Zincirde yayınlanan</th>
            <th>Parmak izi ile tutarlı mı?</th>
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
                  <span className="rozet rozet-durum-iyi">✓ Tutarlı</span>
                ) : (
                  <span className="rozet rozet-durum-kotu">✗ Uyuşmazlık</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="soluk kucuk">
        Site, zincirdeki seçmen notlarını okuyup listenin <Terim ad="parmakIzi">parmak izini</Terim> <strong>kendisi yeniden hesaplar</strong> ve görevlinin
        kaydettiği parmak iziyle karşılaştırır. Uyuşmazlık, listeye gizlice seçmen eklendiğini gösterir.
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
        <strong>✓ Çift kayıt yok.</strong> Hiçbir cüzdan adresi birden fazla bölgenin listesinde değil.
      </div>
    );
  return (
    <div className="bilgi-kutusu hata">
      <strong>✗ {ciftler.length} adres birden fazla bölgede kayıtlı.</strong> Bu seçmenler aynı pusulaya iki kez oy veremez
      (sözleşme engeller), ama bölgeye özel iki farklı pusulada oy kullanabilir.
      <ul className="hata-listesi">
        {ciftler.slice(0, 10).map((c) => (
          <li key={c.adres}>
            <Adres adres={c.adres} /> → {c.bolgeler.join(", ")}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Kullanılan oyların zaman içindeki birikimi (tek seri: legend yok, başlık adlandırır). */
function OyZamanGrafigi({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + p.toplamOy, 0);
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
  if (!notlar) return null;
  if (notlar.length === 0) return <p className="soluk">Bu seçim için kayıt notu yok.</p>;
  return (
    <div className="kart">
      <ol className="zaman-cizelgesi">
        {notlar.map((n, i) => (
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
