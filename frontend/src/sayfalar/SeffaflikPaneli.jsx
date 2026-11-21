// ŞEFFAFLIK PANELİ: gözlemcilerin seçimi kendilerinin denetlediği sayfa.

import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, IlerlemeCubugu } from "../bilesenler/Ortak.jsx";
import { kayitNotlariGetir } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { sayi, tarihSaat, yuzde } from "../yardimcilar/bicim.js";

function OzetSayilar({ secim }) {
  const toplamOy = secim.pusulalar.reduce((t, p) => t + p.toplamOy, 0);
  const tamListe = secim.bolgeler.filter((b) => b.listeTamam).length;
  return (
    <div className="ozet-sayilar">
      <div className="ozet-sayi">
        <div className="deger">{sayi(secim.toplamSecmen)}</div>
        <div className="etiket">kayıtlı seçmen</div>
      </div>
      <div className="ozet-sayi">
        <div className="deger">{sayi(toplamOy)}</div>
        <div className="etiket">kullanılan oy (tüm pusulalar)</div>
      </div>
      <div className="ozet-sayi">
        <div className="deger">
          {tamListe}/{secim.bolgeler.length}
        </div>
        <div className="etiket">bölgenin listesi tam</div>
      </div>
      <div className="ozet-sayi">
        <div className="deger">{secim.pusulalar.length}</div>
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
      {satirlar.map((b) => (
        <div key={b.id} style={{ marginBottom: 14 }}>
          <div className="cubuk-ust">
            <span>{b.ad}</span>
            <span className="cubuk-deger">
              {sayi(b.oy)} / {sayi(b.secmenSayisi)} · <strong>{yuzde(b.oy, b.secmenSayisi)}</strong>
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
        Site, zincirdeki seçmen notlarını okuyup listenin parmak izini <strong>kendisi yeniden hesaplar</strong> ve görevlinin
        kaydettiği parmak iziyle karşılaştırır. Uyuşmazlık, listeye gizlice seçmen eklendiğini gösterir.
      </p>
      <div className="bilgi-kutusu">
        <strong>Çift kayıt kontrolü:</strong> Aynı cüzdan adresinin birden fazla bölgenin listesinde olup olmadığı burada
        gösterilecek (Aşama 7).
      </div>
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
