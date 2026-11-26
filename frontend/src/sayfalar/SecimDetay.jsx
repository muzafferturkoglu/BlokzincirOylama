// SEÇİM DETAYI: seçimin bölgeleri, pusulaları ve aşamaya göre yapılabilecekler.

import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres } from "../bilesenler/Ortak.jsx";
import { sayi } from "../yardimcilar/bicim.js";
import { KatilimHalkasi } from "../bilesenler/Canli.jsx";
import OyAkisi from "../bilesenler/OyAkisi.jsx";
import KatilimPaneli from "../bilesenler/KatilimPaneli.jsx";
import { bolgeKatilimi } from "../veri/kaynak.js";

function AsamaMesaji({ secim }) {
  const yol = `/secim/${secim.id}`;
  switch (secim.asama) {
    case "acilis":
      return (
        <div className="bilgi-kutusu uyari satir">
          <span>
            <strong>Oylama bitti, zarflar açılıyor.</strong> Bu seçim gizli oyludur: oylar, seçmenler zarflarını açtıkça
            sayılır. Zarf atıp henüz açmadıysanız şimdi açın; açılmayan zarf sayılmaz.
          </span>
          <Link to={`${yol}/oy-ver`} className="dugme">
            Zarfımı aç
          </Link>
        </div>
      );
    case "hazirlik":
      return (
        <div className="bilgi-kutusu uyari">
          <strong>Hazırlık aşaması.</strong> Yönetici bölge ve pusula ekleyebilir, görevliler seçmen listelerini
          yükleyebilir. Oylama başladığında tüm ayarlar <strong>kilitlenir</strong> ve kimse değiştiremez.
        </div>
      );
    case "oylama":
      return (
        <div className="bilgi-kutusu basari satir">
          <span>
            <strong>Oylama sürüyor.</strong> Seçmen listesindeyseniz oyunuzu kullanabilirsiniz.
          </span>
          <Link to={`${yol}/oy-ver`} className="dugme">
            Oy ver
          </Link>
        </div>
      );
    case "bitti":
      return (
        <div className="bilgi-kutusu satir">
          <span>
            <strong>Oylama bitti.</strong> Sonuçlar kesinleşti.
          </span>
          <Link to={`${yol}/sonuclar`} className="dugme">
            Sonuçları gör
          </Link>
        </div>
      );
    default:
      return (
        <div className="bilgi-kutusu">
          <strong>Bu seçim iptal edildi.</strong> İptal, oylama başlamadan önce yönetici tarafından yapıldı ve zincirde
          kayıtlıdır.
        </div>
      );
  }
}

function BolgeTablosu({ secim }) {
  if (secim.bolgeler.length === 0) return <p className="soluk">Bu seçimde bölge yok.</p>;
  return (
    <div className="kart tablo-kabi">
      <table>
        <thead>
          <tr>
            <th>Bölge</th>
            <th>Görevli</th>
            <th className="sayi">Seçmen</th>
            <th>Seçmen listesi</th>
          </tr>
        </thead>
        <tbody>
          {secim.bolgeler.map((b) => (
            <tr key={b.id}>
              <td>{b.ad}</td>
              <td>{b.gorevli ? <Adres adres={b.gorevli} /> : <span className="soluk">Yok (yönetici)</span>}</td>
              <td className="sayi">{sayi(b.secmenSayisi)}</td>
              <td>
                {b.listeTamam ? (
                  <span className="rozet rozet-durum-iyi">Tamam</span>
                ) : b.secmenSayisi === 0 ? (
                  <span className="rozet rozet-notr">Yüklenmedi</span>
                ) : (
                  <span className="rozet rozet-durum-kotu">
                    Yarım ({sayi(b.yayinlananSayisi)}/{sayi(b.secmenSayisi)})
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PusulaListesi({ secim }) {
  if (secim.pusulalar.length === 0) return <p className="soluk">Bu seçimde pusula yok.</p>;
  const bolgeAdi = (id) => secim.bolgeler.find((b) => b.id === id)?.ad ?? `#${id}`;
  return (
    <div className="pusula-izgarasi">
      {secim.pusulalar.map((p) => (
        <div className="pusula-ozet" key={p.id}>
          <div className="etiket-mono pusula-ozet-ust">
            <span>Pusula {String(p.id).padStart(3, "0")}</span>
            <span>{p.tur === "referandum" ? "Referandum" : "Aday seçimi"}</span>
          </div>
          <h3>{p.baslik}</h3>
          <ol className="pusula-ozet-secenekler">
            {p.secenekler.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <div className="etiket-mono soluk pusula-ozet-alt">
            {p.bolgeler.length === 0 ? "Tüm bölgelerde geçerli" : `Geçerli: ${p.bolgeler.map(bolgeAdi).join(", ")}`}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Seçim geneli ve bölge bölge katılım halkaları (bölgede en çok oy alan pusulaya göre). */
function KatilimOzeti({ secim }) {
  if (secim.asama === "hazirlik" || secim.toplamSecmen === 0) return null;
  const bolgeler = secim.bolgeler.map((b) => ({
    ...b,
    oy: bolgeKatilimi(secim, b.id),
  }));
  const toplamOy = bolgeler.reduce((t, b) => t + b.oy, 0);
  return (
    <section className="katilim-ozeti bosluk-ust" aria-label="Katılım">
      <KatilimHalkasi oran={toplamOy / secim.toplamSecmen} etiket="Genel" alt={`${sayi(toplamOy)} / ${sayi(secim.toplamSecmen)} seçmen`} />
      {bolgeler.length > 1 &&
        bolgeler.length <= 4 &&
        bolgeler.map((b, i) => (
          <div key={b.id} className={`seri-${(i % 4) + 1}`}>
            <KatilimHalkasi oran={b.secmenSayisi ? b.oy / b.secmenSayisi : 0} etiket={b.ad} alt={`${sayi(b.oy)} / ${sayi(b.secmenSayisi)}`} />
          </div>
        ))}
    </section>
  );
}

/**
 * Bölge karoları: her bölge bir karo; katılım arttıkça karo koyulaşır (küçük bir ısı haritası).
 * Ülke seçiminde onlarca bölge bile tek bakışta okunur.
 */
function BolgeKarolari({ secim }) {
  if (secim.asama === "hazirlik" || secim.bolgeler.length < 2) return null;
  const karolar = secim.bolgeler.map((b) => {
    const oy = bolgeKatilimi(secim, b.id);
    return { ...b, oy, oran: b.secmenSayisi ? oy / b.secmenSayisi : 0 };
  });
  const yuzdeMetni = (o) => `%${(o * 100).toLocaleString("tr-TR", { maximumFractionDigits: 0 })}`;
  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Bölge haritası</h2>
        <span className="karo-lejant etiket-mono soluk">
          %0 <span className="karo-lejant-serit" aria-hidden="true" /> %100 katılım
        </span>
      </div>
      <div className="karolar">
        {karolar.map((k, i) => (
          <div
            key={k.id}
            className={`karo${k.oran >= 0.55 ? " koyu" : ""}`}
            style={{ "--oran": k.oran, "--sira": i }}
            title={`${k.ad}: ${k.oy} / ${k.secmenSayisi} seçmen oy kullandı`}
          >
            <span className="karo-ad">{k.ad}</span>
            <span className="karo-yuzde">{yuzdeMetni(k.oran)}</span>
            <span className="karo-alt">
              {sayi(k.oy)}/{sayi(k.secmenSayisi)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function SecimDetay() {
  return (
    <SecimSayfasi>
      {(secim) => (
        <>
          <AsamaMesaji secim={secim} />
          <KatilimPaneli secim={secim} />
          <OyAkisi secim={secim} />

          <section className="bolum bosluk-ust">
            <div className="bolum-basligi">
              <h2>Bölgeler</h2>
              <span className="soluk kucuk">Toplam {sayi(secim.toplamSecmen)} seçmen</span>
            </div>
            <BolgeTablosu secim={secim} />
          </section>

          <section className="bolum">
            <div className="bolum-basligi">
              <h2>Pusulalar</h2>
              <span className="soluk kucuk">{secim.pusulalar.length} pusula</span>
            </div>
            <PusulaListesi secim={secim} />
          </section>
        </>
      )}
    </SecimSayfasi>
  );
}
