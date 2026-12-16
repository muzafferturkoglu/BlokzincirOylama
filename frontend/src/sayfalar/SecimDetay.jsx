// SEÇİM DETAYI: seçimin bölgeleri, pusulaları ve aşamaya göre yapılabilecekler.

import { ArrowRight, Check, X } from "lucide-react";
import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres } from "../bilesenler/Ortak.jsx";
import { sayi } from "../yardimcilar/bicim.js";
import OyAkisi from "../bilesenler/OyAkisi.jsx";
import KatilimPaneli from "../bilesenler/KatilimPaneli.jsx";

/** Aşamaya göre tek satırlık durum: renkli nokta + kısa yazı + (varsa) asıl eylem düğmesi. */
function AsamaMesaji({ secim }) {
  const yol = `/secim/${secim.id}`;
  const satir = {
    acilis: {
      ton: "uyari",
      baslik: "Oylama bitti, zarflar açılıyor.",
      metin: "Zarf attıysanız şimdi açın; açılmayan zarf sayılmaz.",
      eylem: { yol: `${yol}/oy-ver`, ad: "Zarfımı aç" },
    },
    hazirlik: {
      ton: "uyari",
      baslik: "Hazırlık aşaması.",
      metin: "Bölge, pusula ve seçmen listeleri hazırlanıyor; oylama başlayınca hepsi kilitlenir.",
    },
    oylama: {
      ton: "canli",
      baslik: "Oylama sürüyor.",
      metin: "Seçmen listesindeyseniz oyunuzu kullanabilirsiniz.",
      eylem: { yol: `${yol}/oy-ver`, ad: "Oy ver" },
    },
    bitti: {
      ton: "bitti",
      baslik: "Oylama bitti.",
      metin: "Sonuçlar kesinleşti.",
      eylem: { yol: `${yol}/sonuclar`, ad: "Sonuçları gör" },
    },
  }[secim.asama] ?? {
    ton: "bitti",
    baslik: "Bu seçim iptal edildi.",
    metin: "İptal, oylama başlamadan önce yönetici tarafından yapıldı ve zincirde kayıtlıdır.",
  };
  return (
    <div className={`genel-durum ${satir.ton}`}>
      <span className="genel-durum-nokta" aria-hidden="true" />
      <span className="genel-durum-metin">
        <strong>{satir.baslik}</strong> {satir.metin}
      </span>
      {satir.eylem && (
        <Link to={satir.eylem.yol} className="dugme dugme-kucuk">
          {satir.eylem.ad} <ArrowRight className="ikon" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function BolgeTablosu({ secim }) {
  if (secim.bolgeler.length === 0) return <p className="soluk">Bu seçimde bölge yok.</p>;
  const durum = (b) =>
    b.listeTamam && b.listeTutarli === false ? (
      <span className="sayim-durum farkli" title="Zincirdeki notlar sözleşmedeki kayıtlarla uyuşmuyor">
        <X className="ikon" aria-hidden="true" strokeWidth={3} /> Tutarsız
      </span>
    ) : b.listeTamam ? (
      <span className="sayim-durum ayni" title="Tüm adresler sözleşmeye kaydedildi ve notlarla tutarlı">
        <Check className="ikon" aria-hidden="true" strokeWidth={3} /> Tamam
      </span>
    ) : b.secmenSayisi === 0 ? (
      <span className="soluk">Yüklenmedi</span>
    ) : (
      <span className="sayim-durum farkli">
        <X className="ikon" aria-hidden="true" strokeWidth={3} /> Yarım ({sayi(b.yayinlananSayisi)}/{sayi(b.secmenSayisi)})
      </span>
    );
  return (
    <div className="kart sayim-kart">
      <table className="sayim-tablosu" style={{ marginTop: 0 }}>
        <thead>
          <tr>
            <th>Bölge</th>
            <th>Görevli</th>
            <th className="sayi">Seçmen</th>
            <th className="sayi">Seçmen listesi</th>
          </tr>
        </thead>
        <tbody>
          {secim.bolgeler.map((b) => (
            <tr key={b.id}>
              <td className="sayim-ad">{b.ad}</td>
              <td>{b.gorevli ? <Adres adres={b.gorevli} /> : <span className="soluk">Yok · yönetici</span>}</td>
              <td className="sayi sayim-sayi">{sayi(b.secmenSayisi)}</td>
              <td className="sayi">{durum(b)}</td>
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
