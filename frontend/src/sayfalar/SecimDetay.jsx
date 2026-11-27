// SEÇİM DETAYI: seçimin bölgeleri, pusulaları ve aşamaya göre yapılabilecekler.

import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres } from "../bilesenler/Ortak.jsx";
import { sayi } from "../yardimcilar/bicim.js";
import OyAkisi from "../bilesenler/OyAkisi.jsx";
import KatilimPaneli from "../bilesenler/KatilimPaneli.jsx";

function AsamaMesaji({ secim }) {
  const yol = `/secim/${secim.id}`;
  switch (secim.asama) {
    case "acilis":
      return (
        <div className="bilgi-kutusu uyari satir">
          <span>
            <strong>Oylama bitti, zarflar açılıyor.</strong> Bu seçim kapalı zarf yöntemiyle oylandı: oylar, seçmenler zarflarını açtıkça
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
                {b.listeTamam && b.listeTutarli === false ? (
                  <span className="rozet rozet-durum-kotu" title="Zincirdeki notlar sözleşmedeki kayıtlarla uyuşmuyor">
                    Tutarsız
                  </span>
                ) : b.listeTamam ? (
                  <span className="rozet rozet-durum-iyi" title="Tüm adresler sözleşmeye kaydedildi ve notlarla tutarlı">
                    Tamam
                  </span>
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
