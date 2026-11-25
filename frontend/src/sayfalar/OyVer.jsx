// OY VER: bağlı cüzdanın bölgesinde geçerli pusulalara oy verme.
//
// Akış:
//   1) Cüzdan bağlanır → site, zincirdeki seçmen listelerinden seçmenin bölgesini bulur
//      ve Merkle kanıtını kendisi üretir (seçmen bununla uğraşmaz).
//   2) Seçmen bir seçenek işaretler → onay ekranı → cüzdanda imzalar.
//   3) İşlem blokzincire yazılınca "oy makbuzu" (işlem kodu) gösterilir.

import { useState } from "react";
import { Link } from "react-router";
import SecimSayfasi from "../bilesenler/SecimSayfasi.jsx";
import { Adres, Yukleniyor, HataKutusu } from "../bilesenler/Ortak.jsx";
import { secmenDurumuGetir } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { cuzdanlaCalistir } from "../veri/cuzdan.js";
import { hataMesaji } from "../yardimcilar/hataMesajlari.js";

function OyMakbuzu({ islemKodu }) {
  return (
    <div className="makbuz">
      <div className="etiket-mono kucuk soluk">Oy makbuzu · işlem kodu</div>
      <code className="makbuz-kod">{islemKodu}</code>
      <p className="kucuk" style={{ margin: 0 }}>
        Bu kodu saklayın. Oyunuzun doğru kaydedildiğini istediğiniz zaman{" "}
        <Link to={`/dogrula?kod=${islemKodu}`}>Oyumu doğrula</Link> sayfasında kontrol edebilirsiniz.
      </p>
    </div>
  );
}

/** Pusulanın siyah üst şeridi: "OY PUSULASI · 004" ve türü. */
function PusulaUst({ pusula, sag }) {
  return (
    <div className="pusula-ust">
      <span>Oy pusulası · {String(pusula.id).padStart(3, "0")}</span>
      <span>{sag ?? (pusula.tur === "referandum" ? "Referandum" : "Aday seçimi")}</span>
    </div>
  );
}

function PusulaKarti({ pusula, bolgeId, kanit, oyKullanildi, makbuz, oyVerildi }) {
  const [secilen, setSecilen] = useState(null);
  const [onayAsamasi, setOnayAsamasi] = useState(false);
  const [gonderim, setGonderim] = useState({ durum: "bos" }); // bos | imza | yaziliyor | hata

  if (oyKullanildi) {
    return (
      <div className="pusula">
        <PusulaUst pusula={pusula} sag="✓ Oy kullanıldı" />
        <div className="pusula-govde">
          <h3>{pusula.baslik}</h3>
          {makbuz ? (
            <>
              <p className="pusula-kullanildi">Oyunuz blokzincire kaydedildi. Artık değiştirilemez.</p>
              <OyMakbuzu islemKodu={makbuz} />
            </>
          ) : (
            <p className="soluk" style={{ margin: "8px 0 0" }}>
              Bu pusulada oyunuzu kullandınız. Her pusulada yalnızca bir kez oy verilebilir.
            </p>
          )}
        </div>
      </div>
    );
  }

  const gonder = async () => {
    let arayuz;
    try {
      setGonderim({ durum: "imza" });
      const islem = await cuzdanlaCalistir((sozlesme) => {
        arayuz = sozlesme.interface;
        return sozlesme.oyVer(pusula.id, bolgeId, secilen, kanit);
      });
      setGonderim({ durum: "yaziliyor", islemKodu: islem.hash });
      await islem.wait(); // blokzincire yazılmasını bekle
      oyVerildi(pusula.id, islem.hash);
    } catch (hata) {
      setGonderim({ durum: "hata", mesaj: hataMesaji(hata, arayuz) });
    }
  };

  const mesgul = gonderim.durum === "imza" || gonderim.durum === "yaziliyor";

  return (
    <div className="pusula">
      <PusulaUst pusula={pusula} />
      <div className="pusula-govde">
      <h3>{pusula.baslik}</h3>
      <p className="soluk" style={{ margin: 0 }}>Tek bir seçenek işaretleyin.</p>

      <fieldset className="pusula-secenekleri" disabled={onayAsamasi} style={{ borderLeft: 0, borderRight: 0, borderBottom: 0, padding: 0 }}>
        <legend className="sr-only">{pusula.baslik} seçenekleri</legend>
        {pusula.secenekler.map((s, i) => (
          <label key={s} className="secenek">
            <input type="radio" name={`pusula-${pusula.id}`} checked={secilen === i} onChange={() => setSecilen(i)} />
            <span className="secenek-no">{String(i + 1).padStart(2, "0")}</span>
            <span>{s}</span>
            <span className="secenek-isaret" aria-hidden="true">{secilen === i ? "✕" : ""}</span>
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
            <button className="dugme" onClick={gonder} disabled={mesgul}>
              {gonderim.durum === "imza" ? "Cüzdanda onay bekleniyor…" : gonderim.durum === "yaziliyor" ? "Blokzincire yazılıyor…" : "Onayla ve gönder"}
            </button>
            <button
              className="dugme dugme-ikincil"
              disabled={mesgul}
              onClick={() => {
                setOnayAsamasi(false);
                setGonderim({ durum: "bos" });
              }}
            >
              Geri dön
            </button>
          </div>
          {gonderim.durum === "imza" && (
            <p className="soluk kucuk" style={{ marginBottom: 0 }}>
              MetaMask penceresinde işlemi onaylayın.
            </p>
          )}
          {gonderim.durum === "hata" && (
            <div className="bosluk-ust">
              <HataKutusu>{gonderim.mesaj}</HataKutusu>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}

function CuzdanGerekli() {
  const { cuzdanVar, adres, agDogru, bekleniyor, bagla, agiDegistir } = useCuzdan();
  if (!cuzdanVar)
    return (
      <div className="bilgi-kutusu uyari">
        Oy vermek için tarayıcınızda <strong>MetaMask</strong> cüzdanı kurulu olmalı.{" "}
        <a href="https://metamask.io/download/" target="_blank" rel="noreferrer">
          MetaMask'i indirin
        </a>
        , ardından bu sayfayı yenileyin.
      </div>
    );
  if (!adres)
    return (
      <div className="bilgi-kutusu satir">
        <span>Oy vermek için cüzdanınızı bağlayın. Site, seçmen listesinde olup olmadığınızı kendisi kontrol edecek.</span>
        <button className="dugme" onClick={bagla} disabled={bekleniyor}>
          Cüzdan bağla
        </button>
      </div>
    );
  if (!agDogru)
    return (
      <div className="bilgi-kutusu uyari satir">
        <span>Cüzdanınız başka bir ağda. Oy vermek için demo ağına geçin.</span>
        <button className="dugme" onClick={agiDegistir}>
          Demo ağına geç
        </button>
      </div>
    );
  return null;
}

function OyVerIcerik({ secim }) {
  const { adres, agDogru } = useCuzdan();
  const [yenile, setYenile] = useState(0);
  const [makbuzlar, setMakbuzlar] = useState({}); // pusulaId → işlem kodu (bu oturumda verilen oylar)
  const { veri: durum, yukleniyor, hata } = useVeri(
    () => secmenDurumuGetir(secim.id, adres),
    [secim.id, adres, yenile],
  );

  if (secim.asama === "hazirlik")
    return <div className="bilgi-kutusu uyari">Oylama henüz başlamadı. Seçim başladığında bu sayfadan oy verebilirsiniz.</div>;
  if (secim.asama === "bitti")
    return (
      <div className="bilgi-kutusu">
        Oylama bitti; artık oy verilemez. <Link to={`/secim/${secim.id}/sonuclar`}>Sonuçları görün →</Link>
      </div>
    );
  if (secim.asama === "iptal") return <div className="bilgi-kutusu">Bu seçim iptal edildi.</div>;

  if (!adres || !agDogru) return <CuzdanGerekli />;
  if (yukleniyor && !durum) return <Yukleniyor />;
  if (hata) return <HataKutusu>Seçmen bilgisi okunamadı: {hata.message}</HataKutusu>;

  if (!durum?.bolgeId)
    return (
      <div className="bilgi-kutusu hata">
        Bağlı cüzdan (<Adres adres={adres} />) bu seçimin hiçbir bölgesinin seçmen listesinde yok. MetaMask'te başka bir
        hesaba geçebilirsiniz; sayfa otomatik güncellenir.
      </div>
    );

  const bolge = secim.bolgeler.find((b) => b.id === durum.bolgeId);
  const gecerliPusulalar = secim.pusulalar.filter((p) => p.bolgeler.length === 0 || p.bolgeler.includes(bolge.id));
  const oyVerildi = (pusulaId, islemKodu) => {
    setMakbuzlar((m) => ({ ...m, [pusulaId]: islemKodu }));
    setYenile((y) => y + 1); // seçmen durumunu zincirden yeniden oku
  };

  return (
    <>
      <div className="bilgi-kutusu basari">
        Cüzdan <Adres adres={adres} /> · <strong>{bolge.ad}</strong> bölgesinin seçmen listesinde kayıtlı. Bölgenizde{" "}
        <strong>{gecerliPusulalar.length} pusula</strong> geçerli.
        <div className="kucuk soluk">
          Listede olduğunuzu gösteren Merkle kanıtı, zincirdeki listeden otomatik üretildi ({durum.kanit.length} adım).
        </div>
      </div>
      {!bolge.listeTamam && (
        <div className="bilgi-kutusu hata">Bu bölgenin seçmen listesi tamamen yayınlanmadığı için şu an oy kullanılamıyor.</div>
      )}
      <div className="bosluk-ust">
        {gecerliPusulalar.map((p) => (
          <PusulaKarti
            key={p.id}
            pusula={p}
            bolgeId={bolge.id}
            kanit={durum.kanit}
            oyKullanildi={durum.oyKullandigiPusulalar.includes(p.id)}
            makbuz={makbuzlar[p.id]}
            oyVerildi={oyVerildi}
          />
        ))}
      </div>
    </>
  );
}

export default function OyVer() {
  return <SecimSayfasi>{(secim) => <OyVerIcerik secim={secim} />}</SecimSayfasi>;
}
