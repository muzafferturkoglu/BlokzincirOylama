// OY VER: seçmenin bölgesinde geçerli pusulalara oy vermesi.
// Aşama 5'te bağlı cüzdan yerine örnek bir seçmen kullanılır; oy gönderme Aşama 6'da
// cüzdanla imzalanacak.

import { useState } from "react";
import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, Yukleniyor } from "../bilesenler/Ortak.jsx";
import { secmenDurumuGetir } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { ORNEK_ADRESLER, ornekOyMakbuzu } from "../veri/ornekVeri.js";

function PusulaKarti({ pusula, oyKullanildi }) {
  const [secilen, setSecilen] = useState(null);
  const [onayAsamasi, setOnayAsamasi] = useState(false);
  const [onizleme, setOnizleme] = useState(false);

  if (oyKullanildi) {
    return (
      <div className="kart">
        <div className="bolum-basligi">
          <h3 style={{ margin: 0 }}>{pusula.baslik}</h3>
          <span className="rozet rozet-durum-iyi">✓ Oy kullanıldı</span>
        </div>
        <p className="soluk kucuk" style={{ margin: 0 }}>
          Bu pusulada oyunuzu kullandınız. Her pusulada yalnızca bir kez oy verilebilir.{" "}
          <Link to="/dogrula">Oyumu doğrula →</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="kart">
      <div className="bolum-basligi">
        <h3 style={{ margin: 0 }}>{pusula.baslik}</h3>
        <span className="rozet rozet-notr">{pusula.tur === "referandum" ? "Referandum" : "Aday seçimi"}</span>
      </div>

      <fieldset className="pusula-secenekleri" disabled={onayAsamasi} style={{ border: 0, padding: 0 }}>
        <legend className="soluk kucuk">Bir seçenek işaretleyin:</legend>
        {pusula.secenekler.map((s, i) => (
          <label key={s} className="secenek">
            <input type="radio" name={`pusula-${pusula.id}`} checked={secilen === i} onChange={() => setSecilen(i)} />
            {s}
          </label>
        ))}
      </fieldset>

      {!onayAsamasi ? (
        <button className="dugme" disabled={secilen === null} onClick={() => setOnayAsamasi(true)}>
          Devam et
        </button>
      ) : (
        <div className="alt-kart">
          <p style={{ marginTop: 0 }}>
            <strong>“{pusula.secenekler[secilen]}”</strong> seçeneğine oy vermek üzeresiniz. Oy verildikten sonra{" "}
            <strong>değiştirilemez.</strong>
          </p>
          <div className="satir">
            <button className="dugme" onClick={() => setOnizleme(true)}>
              Onayla ve gönder
            </button>
            <button className="dugme dugme-ikincil" onClick={() => { setOnayAsamasi(false); setOnizleme(false); }}>
              Geri dön
            </button>
          </div>
          {onizleme && (
            <div className="bilgi-kutusu uyari bosluk-ust">
              <strong>Önizleme:</strong> Aşama 6'da bu düğme cüzdanınızı açacak ve işlemi imzalamanızı isteyecek. Oy
              kaydedildiğinde size şuna benzer bir <strong>oy makbuzu</strong> gösterilecek:
              <div className="alt-kart bosluk-ust">
                <div className="kucuk soluk">İşlem kodu (oy makbuzu)</div>
                <code className="adres">{ornekOyMakbuzu.islemKodu}</code>
                <p className="kucuk" style={{ marginBottom: 0 }}>
                  Bu kodu saklayın. <Link to="/dogrula">Oyumu doğrula</Link> sayfasında oyunuzun doğru kaydedildiğini istediğiniz
                  zaman kontrol edebilirsiniz.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function OyVerIcerik({ secim }) {
  const adres = ORNEK_ADRESLER.secmen; // Aşama 6: bağlı cüzdanın adresi
  const { veri: durum, yukleniyor } = useVeri(() => secmenDurumuGetir(secim.id, adres), [secim.id, adres]);

  if (secim.asama === "hazirlik")
    return <div className="bilgi-kutusu uyari">Oylama henüz başlamadı. Seçim başladığında bu sayfadan oy verebilirsiniz.</div>;
  if (secim.asama === "bitti")
    return (
      <div className="bilgi-kutusu">
        Oylama bitti; artık oy verilemez. <Link to={`/secim/${secim.id}/sonuclar`}>Sonuçları görün →</Link>
      </div>
    );
  if (secim.asama === "iptal") return <div className="bilgi-kutusu">Bu seçim iptal edildi.</div>;
  if (yukleniyor) return <Yukleniyor />;

  if (!durum?.bolgeId)
    return (
      <div className="bilgi-kutusu hata">
        Bağlı cüzdan (<Adres adres={adres} />) bu seçimin hiçbir bölgesinin seçmen listesinde yok.
      </div>
    );

  const bolge = secim.bolgeler.find((b) => b.id === durum.bolgeId);
  const gecerliPusulalar = secim.pusulalar.filter((p) => p.bolgeler.length === 0 || p.bolgeler.includes(bolge.id));

  return (
    <>
      <div className="bilgi-kutusu basari">
        Cüzdan <Adres adres={adres} /> · <strong>{bolge.ad}</strong> bölgesinin seçmen listesinde kayıtlı. Bölgenizde{" "}
        <strong>{gecerliPusulalar.length} pusula</strong> geçerli.
        <div className="kucuk soluk">
          Listede olduğunuzu gösteren Merkle kanıtı otomatik üretildi; sizin bir şey yapmanıza gerek yok.
        </div>
      </div>
      {!bolge.listeTamam && (
        <div className="bilgi-kutusu hata">
          Bu bölgenin seçmen listesi tamamen yayınlanmadığı için şu an oy kullanılamıyor.
        </div>
      )}
      <div className="bosluk-ust">
        {gecerliPusulalar.map((p) => (
          <PusulaKarti key={p.id} pusula={p} oyKullanildi={durum.oyKullandigiPusulalar.includes(p.id)} />
        ))}
      </div>
    </>
  );
}

export default function OyVer() {
  return <SecimSayfasi>{(secim) => <OyVerIcerik secim={secim} />}</SecimSayfasi>;
}
