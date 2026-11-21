// SEÇİM DETAYI: seçimin bölgeleri, pusulaları ve aşamaya göre yapılabilecekler.

import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres } from "../bilesenler/Ortak.jsx";
import { sayi } from "../yardimcilar/bicim.js";

function AsamaMesaji({ secim }) {
  const yol = `/secim/${secim.id}`;
  switch (secim.asama) {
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
  return secim.pusulalar.map((p) => (
    <div className="kart" key={p.id}>
      <div className="bolum-basligi">
        <h3 style={{ margin: 0 }}>{p.baslik}</h3>
        <span className="rozet rozet-notr">{p.tur === "referandum" ? "Referandum" : "Aday seçimi"}</span>
      </div>
      <p className="soluk kucuk" style={{ marginTop: 0 }}>
        Geçerli olduğu bölgeler: {p.bolgeler.length === 0 ? "Tüm bölgeler" : p.bolgeler.map(bolgeAdi).join(", ")}
      </p>
      <div className="satir">
        {p.secenekler.map((s) => (
          <span key={s} className="rozet rozet-notr">
            {s}
          </span>
        ))}
      </div>
    </div>
  ));
}

export default function SecimDetay() {
  return (
    <SecimSayfasi>
      {(secim) => (
        <>
          <AsamaMesaji secim={secim} />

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
