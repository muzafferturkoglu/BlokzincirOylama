// ŞEFFAFLIK PANELİ: gözlemcilerin seçimi kendilerinin denetlediği sayfa.

import { ArrowRight, Check, ShieldCheck, X } from "lucide-react";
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

/**
 * Üstteki dört sayı: ana sayfadaki sayı şeridi gibi tek panelde.
 * Her sayının altında onu açıklayan kısa bir satır vardır (hepsi zincirden okunan bilgiler).
 */
function OzetSayilar({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + p.katilim, 0);
  const bolgeSayisi = secim.bolgeler.length;
  const tamListe = secim.bolgeler.filter((b) => b.listeTamam).length;
  const eksik = bolgeSayisi - tamListe;
  const referandum = secim.pusulalar.filter((p) => p.tur === "referandum").length;
  const adaySecimi = secim.pusulalar.length - referandum;
  const pusulaTurleri = [
    adaySecimi > 0 && `${adaySecimi} aday seçimi`,
    referandum > 0 && `${referandum} referandum`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="sonuc-pano seffaf-ozet">
      <div className="sonuc-kpi">
        <div>
          <small>Kayıtlı seçmen</small>
          <span className="sonuc-kpi-deger"><SayanSayi deger={secim.toplamSecmen} /></span>
          <span className="ozet-baglam">{bolgeSayisi === 1 ? `${secim.bolgeler[0].ad} bölgesi` : `${bolgeSayisi} bölgede`}</span>
        </div>
        <div>
          <small>{secim.gizli ? "Atılan zarf" : "Kullanılan oy"}</small>
          <span className="sonuc-kpi-deger"><SayanSayi deger={toplamOy} /></span>
          <span className="ozet-baglam">{secim.pusulalar.length} pusulada toplam</span>
        </div>
        <div>
          <small>{bolgeSayisi === 1 ? "Bölgenin listesi tam" : "Bölge listesi tam"}</small>
          <span className="sonuc-kpi-deger"><SayanSayi deger={tamListe} /></span>
          <span className="sonuc-kpi-birim"> / {bolgeSayisi}</span>
          <span className={`ozet-baglam ${eksik === 0 ? "iyi" : "kotu"}`}>
            {eksik === 0 ? "✓ Tüm bölge listeleri tam" : `${eksik} bölgenin listesi eksik`}
          </span>
        </div>
        <div>
          <small>Pusula</small>
          <span className="sonuc-kpi-deger"><SayanSayi deger={secim.pusulalar.length} /></span>
          {pusulaTurleri && <span className="ozet-baglam">{pusulaTurleri}</span>}
        </div>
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
  const sinif = (o) => (o >= 0.6 ? "katilim-yuksek" : o >= 0.3 ? "katilim-orta" : "katilim-dusuk");
  // Sonuçlar sayfasındaki katılım satırlarıyla aynı görünüm: ad, ince çubuk, "3/4", yüzde
  return (
    <div className="kart sonuc-katilim-tablo">
      <ul>
        {satirlar.map((b, i) => (
          <li key={b.id} className={sinif(b.oran)} style={{ "--sira": i }}>
            <span className="sonuc-katilim-ad" title={b.ad}>{b.ad}</span>
            <span className="sonuc-katilim-cubuk" aria-hidden="true">
              <i style={{ width: `${Math.min(100, b.oran * 100)}%` }} />
            </span>
            <span className="sonuc-katilim-oran">
              <SayanSayi deger={b.oy} />/{sayi(b.secmenSayisi)}
            </span>
            <strong className="sonuc-katilim-yuzde">{yuzde(b.oy, b.secmenSayisi)}</strong>
          </li>
        ))}
      </ul>
      <p className="soluk kucuk" style={{ margin: "10px 0 0" }}>
        Bölgede en çok oy kullanılan pusulaya göre hesaplanır.
      </p>
    </div>
  );
}

function ListeDogrulama({ secim }) {
  const durum = (b) =>
    !b.listeTamam ? (
      <span className="sayim-durum farkli"><X className="ikon" aria-hidden="true" strokeWidth={3} /> Liste yarım</span>
    ) : b.listeTutarli === null ? (
      <span className="soluk">Kontrol edilemedi</span>
    ) : b.listeTutarli ? (
      <span className="sayim-durum ayni"><Check className="ikon" aria-hidden="true" strokeWidth={3} /> Tutarlı</span>
    ) : (
      <span className="sayim-durum farkli"><X className="ikon" aria-hidden="true" strokeWidth={3} /> Uyuşmazlık</span>
    );
  return (
    <div className="kart sayim-kart">
      <table className="sayim-tablosu liste-tablosu" style={{ marginTop: 0 }}>
        <thead>
          <tr>
            <th>Bölge</th>
            <th className="sayi">Beyan edilen</th>
            <th className="sayi">Sözleşmede kayıtlı</th>
            <th className="sayi">Durum</th>
          </tr>
        </thead>
        <tbody>
          {secim.bolgeler.map((b) => (
            <tr key={b.id}>
              <td className="sayim-ad">{b.ad}</td>
              <td className="sayi sayim-sayi">{sayi(b.secmenSayisi)}</td>
              <td className="sayi soluk">{sayi(b.yayinlananSayisi)}</td>
              <td className="sayi">{durum(b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <CiftKayitKontrolu secimId={secim.id} bolgeSayisi={secim.bolgeler.length} />
      <details className="sonuc-durum-neden liste-neden">
        <summary>Bu kontrol nasıl yapılıyor?</summary>
        <p>
          Oy hakkının tek kaynağı, sözleşmedeki seçmen kayıtlarıdır. Site, zincirdeki seçmen notlarından listeyi
          kendisi yeniden kurar ve her adresin sözleşmede gerçekten bu bölgeye kayıtlı olduğunu, adres sayısının beyan
          edilenle aynı olduğunu tek tek kontrol eder. Notlarda görünmeyen bir adres sözleşmeye kaydedilemez; bu yüzden
          listede görmediğiniz bir cüzdan oy veremez. Listesi yarım kalan bölgede kimse oy kullanamaz.
        </p>
      </details>
    </div>
  );
}

/** Aynı adresin birden fazla bölgenin listesinde olup olmadığını tarar (tehdit modeli T-14). */
function CiftKayitKontrolu({ secimId, bolgeSayisi }) {
  const { veri: ciftler, hata } = useVeri(() => ciftKayitlariBul(secimId), [secimId]);
  if (bolgeSayisi < 2) return null;
  if (hata) return <p className="soluk kucuk">Çift kayıt kontrolü yapılamadı: {hata.message}</p>;
  if (!ciftler) return <p className="soluk kucuk">Çift kayıt kontrolü yapılıyor…</p>;
  if (ciftler.length === 0)
    return (
      <div className="sayim-ozet ayni" role="status">
        <span className="sayim-ozet-simge" aria-hidden="true"><Check className="ikon" strokeWidth={3} /></span>
        <span>
          <strong>Çift kayıt yok.</strong> Hiçbir cüzdan birden fazla bölgenin listesinde değil. Sözleşme bunu zaten
          reddeder; bu tarama zincirdeki notlardan yapılan bağımsız bir doğrulamadır.
        </span>
      </div>
    );
  return (
    <div className="sayim-ozet farkli" role="status">
      <span className="sayim-ozet-simge" aria-hidden="true"><X className="ikon" strokeWidth={3} /></span>
      <span>
        <strong>{ciftler.length} adres birden fazla bölgenin notlarında görünüyor.</strong> Sözleşme bunu reddettiği
        için olmamalı; bir hata olabilir. Aynı pusulada ikinci oy yine de sözleşme tarafından engellenir.
        <ul className="hata-listesi">
          {ciftler.slice(0, 10).map((c) => (
            <li key={c.adres}>
              <span className="ikonlu"><Adres adres={c.adres} /> <ArrowRight className="ikon" aria-hidden="true" /> {c.bolgeler.join(", ")}</span>
            </li>
          ))}
        </ul>
      </span>
    </div>
  );
}

/** Kullanılan oyların zaman içindeki birikimi (tek seri: legend yok, başlık adlandırır). */
function OyZamanGrafigi({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + p.katilim, 0);
  const { veri: seri } = useVeri(() => oyZamanSerisi(secim.id), [secim.id, toplamOy]);
  if (!seri) return null;
  if (seri.length === 0) return <p className="soluk">Henüz oy kullanılmadı.</p>;

  // Grafik ilk oydan başlar (oylamanın başındaki boş bekleme gösterilmez; başlangıç saati alttaki özette)
  const ilkZaman = seri[0].zaman;
  const sonZaman = seri.at(-1).zaman;
  const aralik = Math.max(1, sonZaman - ilkZaman);
  const bas = ilkZaman - Math.max(1, Math.round(aralik * 0.04));
  const noktalar = [{ x: bas, y: 0 }, ...seri.map((o) => ({ x: o.zaman, y: o.toplam }))];
  // Az oyda her oy bir basamak; çok oyda düz eğri
  const basamakli = seri.length <= 40;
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
        yukseklik={170}
        bagimliliklar={[seri.length, secim.baslangic]}
        ayarlar={(r) => ({
          type: "line",
          data: {
            datasets: [
              {
                label: "Kullanılan oy",
                data: noktalar,
                stepped: basamakli,
                tension: basamakli ? 0 : 0.25,
                borderColor: r.basari,
                backgroundColor: r.basari + "1f",
                fill: true,
                borderWidth: 1.5,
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
                min: bas,
                max: sonZaman + Math.max(1, Math.round(aralik * 0.03)),
                ticks: { callback: (d) => saat(d), maxTicksLimit: 4 },
                grid: { display: false },
                border: { color: r.eksen },
              },
              y: { beginAtZero: true, ticks: { precision: 0, maxTicksLimit: 4 }, grid: { color: r.cizgi, drawTicks: false }, border: { display: false } },
            },
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { title: (c) => saat(c[0].parsed.x), label: (c) => ` ${sayi(c.parsed.y)} oy` } },
            },
          },
        })}
      />
      <div className="zaman-ozet">
        <span>Oylama başladı <b>{saat(secim.baslangic)}</b></span>
        <span>İlk oy <b>{saat(seri[0].zaman)}</b></span>
        <span>Son oy <b>{saat(sonZaman)}</b></span>
        <span>Toplam <b>{sayi(seri.at(-1).toplam)}</b> oy</span>
      </div>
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
    <div className="kart kayit-gunlugu">
      <ol>
        {(hepsi ? notlar : notlar.slice(0, 8)).map((n, i) => (
          <li key={i} className={n.tur === "Oy kullanıldı" || n.tur.startsWith("Zarf") ? "oy" : ""} style={{ "--sira": i }}>
            <time className="kayit-zaman">{tarihSaat(n.zaman)}</time>
            <span className="kayit-nokta" aria-hidden="true" />
            <div className="kayit-metin">
              <strong>{n.tur}</strong>
              {n.ayrinti && <span>{n.ayrinti}</span>}
            </div>
            <div className="kayit-kim">
              {n.kim && <Adres adres={n.kim} />}
              {n.tur === "Oy kullanıldı" && n.islemKodu && <Link to={`/dogrula?kod=${n.islemKodu}`}>Doğrula</Link>}
            </div>
          </li>
        ))}
      </ol>
      {notlar.length > 8 && (
        <button type="button" className="kayit-tumu" onClick={() => setHepsi((h) => !h)}>
          {hepsi ? "Daha az göster" : `Hepsini göster · ${notlar.length} not`}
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
          <p className="seffaf-not">
            <ShieldCheck className="ikon" aria-hidden="true" />
            <span>
              <strong>Bu sayfadaki her bilgi doğrudan blokzincirden okunur.</strong> Cüzdan gerekmez; herkes seçimi
              kendisi denetleyebilir.
            </span>
          </p>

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
