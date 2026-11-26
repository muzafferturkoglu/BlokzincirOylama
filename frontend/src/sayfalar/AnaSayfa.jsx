// ANA SAYFA
// 1) Giriş: platformun tek cümlelik iddiası ve iki ana eylem
// 2) Canlı sayılar: doğrudan blokzincirden (seçim, oy, seçmen, oylaması süren)
// 3) Nasıl çalışır: üç adım
// 4) Cüzdan bağlıysa: oy verebileceğiniz seçimler
// 5) Tüm seçimler: tipografik liste

import { useEffect, useRef, useState } from "react";
import YeniOyBildirimi from "../bilesenler/YeniOyBildirimi.jsx";
import { Link } from "react-router";
import { secimleriGetir, simdikiZaman, oyVerebilecegimSecimler, platformOyIstatistigi } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { AsamaRozeti, Yukleniyor, HataKutusu } from "../bilesenler/Ortak.jsx";
import { SayanSayi, CanliBlokSeridi } from "../bilesenler/Canli.jsx";
import KayanCizgi from "../bilesenler/KayanCizgi.jsx";
import { OneCikanSecim, SecimKarti, SecimSatiriZengin, GorunumDugmesi } from "../bilesenler/SecimKartlari.jsx";
import { sayi, sureMetni, tarihSaat } from "../yardimcilar/bicim.js";

const ayni = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();

// ---------------------------------------------------------------------------

function Giris() {
  return (
    <section className="giris">
      <div className="etiket-mono giris-ust">Blokzincir tabanlı oylama platformu</div>
      <h1 className="giris-baslik">
        Oylar silinmez.
        <br />
        Sonuçlar <span className="vurgu-metin">herkesindir.</span>
      </h1>
      <p className="giris-metin">
        Apartman toplantısından ülke seçimine kadar her seçimi blokzincir üzerinde kurun. Kurallar değiştirilemez,
        oylar silinemez ve sonuçları herkes kendisi denetleyebilir.
      </p>
      <div className="satir giris-eylemler">
        <Link to="/secim/yeni" className="dugme">
          Seçim oluştur →
        </Link>
        <Link to="/dogrula" className="dugme dugme-ikincil">
          Oyumu doğrula
        </Link>
      </div>
    </section>
  );
}

function CanliSayilar({ secimler }) {
  const { veri: oy } = useVeri(platformOyIstatistigi, [secimler?.length], 10000);
  const oylamada = secimler.filter((s) => s.asama === "oylama").length;
  const secmen = secimler.reduce((t, s) => t + s.toplamSecmen, 0);
  const kutular = [
    { deger: secimler.length, etiket: "Seçim" },
    { deger: oylamada, etiket: "Oylaması süren", canli: oylamada > 0 },
    { deger: oy ? oy.toplamOy : "–", etiket: "Kullanılan oy" },
    { deger: secmen, etiket: "Kayıtlı seçmen" },
  ];
  return (
    <section className="canli-sayilar" aria-label="Platformun canlı sayıları">
      {kutular.map((k) => (
        <div key={k.etiket} className="canli-sayi">
          <div className="canli-deger">
            {typeof k.deger === "number" ? <SayanSayi deger={k.deger} /> : k.deger}
            {k.canli && <span className="canli-nokta" aria-label="canlı" />}
          </div>
          <div className="etiket-mono canli-etiket">{k.etiket}</div>
        </div>
      ))}
      <div className="etiket-mono canli-kaynak">
        Doğrudan blokzincirden · 10 saniyede bir güncellenir
        {oy?.sonOyZamani && <> · Son oy {tarihSaat(oy.sonOyZamani)}</>}
      </div>
    </section>
  );
}

function NasilCalisir() {
  const adimlar = [
    ["Kur", "Seçimi, bölgeleri ve pusulaları oluşturun. Seçimi kuran kişi yöneticisi olur."],
    ["Listeyi yükle", "Seçmenlerin cüzdan adreslerini yükleyin. Liste herkese açıktır, kişisel bilgi içermez."],
    ["Oy ver, doğrula", "Oylama başlayınca her şey kilitlenir. Her oy bir makbuz bırakır; herkes kendisi kontrol eder."],
  ];
  return (
    <section className="nasil">
      {adimlar.map(([baslik, metin], i) => (
        <div key={baslik} className="nasil-adim">
          <div className="nasil-no">{String(i + 1).padStart(2, "0")}</div>
          <h3>{baslik}</h3>
          <p>{metin}</p>
        </div>
      ))}
      <Link to="/nasil-calisir" className="nasil-baglanti etiket-mono">
        Adım adım anlatım →
      </Link>
    </section>
  );
}

// ---------------------------------------------------------------------------

/** Cüzdan bağlıysa: oylaması süren ve seçmen listesinde olunan seçimler. */
function OyVerebileceklerim({ secimler }) {
  const { adres, agDogru } = useCuzdan();
  const baglandi = adres && agDogru;
  const { veri: liste } = useVeri(
    () => (baglandi ? oyVerebilecegimSecimler(adres, secimler) : Promise.resolve(null)),
    [baglandi, adres, secimler],
  );
  if (!baglandi || !liste || liste.length === 0) return null;

  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Oy verebileceğiniz seçimler</h2>
        <span className="etiket-mono soluk">Cüzdanınıza göre</span>
      </div>
      <div className="secim-kartlari">
        {liste.map((s, i) => {
          const secim = secimler.find((x) => x.id === s.secimId);
          return secim ? <SecimKarti key={s.secimId} secim={secim} sira={i} bekleyen={s.bekleyen} /> : null;
        })}
      </div>
    </section>
  );
}

const FILTRELER = [
  { anahtar: "hepsi", ad: "Tümü" },
  { anahtar: "oylama", ad: "Oylama sürüyor" },
  { anahtar: "hazirlik", ad: "Hazırlık" },
  { anahtar: "bitti", ad: "Bitti" },
  { anahtar: "iptal", ad: "İptal" },
];

// Aşamalar bu sırayla gösterilir: önce oylaması sürenler
const SIRA = { oylama: 0, acilis: 1, hazirlik: 2, bitti: 3, iptal: 4 };

export default function AnaSayfa() {
  const filtreRef = useRef(null);
  // Ana sayfada arka plandaki dağınık ışıklar kapalı; yalnızca girişteki tek ışık görünür
  useEffect(() => {
    document.body.classList.add("ana-sayfa");
    return () => document.body.classList.remove("ana-sayfa");
  }, []);
  const [filtre, setFiltre] = useState("hepsi");
  const [arama, setArama] = useState("");
  // Kart / liste görünümü: ziyaretçinin seçimi tarayıcıda hatırlanır
  const [gorunum, setGorunum] = useState(() => {
    try {
      return localStorage.getItem("aciksandik-gorunum") === "liste" ? "liste" : "kart";
    } catch {
      return "kart";
    }
  });
  const gorunumDegistir = (g) => {
    setGorunum(g);
    try {
      localStorage.setItem("aciksandik-gorunum", g);
    } catch {
      /* gizli sekme: hatırlanmaz ama çalışır */
    }
  };
  // 10 saniyede bir arka planda yenilenir (yeni seçimler, aşama değişimleri)
  const { veri: secimler, yukleniyor, hata } = useVeri(secimleriGetir, [], 10000);
  const { adres } = useCuzdan();
  const gosterilen = secimler
    ?.filter((s) => filtre === "hepsi" || s.asama === filtre)
    .filter((s) => {
      // Arama: seçimin adında ya da pusula adlarında geçiyor mu (Türkçe büyük/küçük harf duyarsız)
      const q = arama.trim().toLocaleLowerCase("tr-TR");
      if (!q) return true;
      return [s.ad, ...s.pusulalar.map((p) => p.baslik ?? "")].some((m) => m.toLocaleLowerCase("tr-TR").includes(q));
    })
    .sort((a, b) => SIRA[a.asama] - SIRA[b.asama] || b.id - a.id);
  // Öne çıkan: oylaması süren seçimlerden en çok seçmenlisi (kart görünümünde en üstte büyük pano)
  const oneCikan =
    gorunum === "kart"
      ? gosterilen?.filter((s) => s.asama === "oylama").sort((a, b) => b.toplamSecmen - a.toplamSecmen)[0]
      : null;
  const digerleri = gosterilen?.filter((s) => s !== oneCikan);

  return (
    <>
      <Giris />
      <YeniOyBildirimi />
      {secimler && <CanliSayilar secimler={secimler} />}
      {secimler && <CanliBlokSeridi />}
      <NasilCalisir />

      {secimler && <OyVerebileceklerim secimler={secimler} />}

      <section className="bolum">
        <div className="bolum-basligi bolum-cizgili">
          <h2>Tüm seçimler</h2>
          <GorunumDugmesi gorunum={gorunum} degistir={gorunumDegistir} />
          <div ref={filtreRef} className="filtreler" role="group" aria-label="Aşamaya göre filtrele" style={{ marginBottom: 0 }}>
            {FILTRELER.map((f) => (
              <button
                key={f.anahtar}
                className={`filtre ${filtre === f.anahtar ? "secili" : ""}`}
                onClick={() => setFiltre(f.anahtar)}
                aria-pressed={filtre === f.anahtar}
              >
                {f.ad}
              </button>
            ))}
            <KayanCizgi ad="filtre" kapRef={filtreRef} secici="button.secili" tetik={filtre} />
          </div>
        </div>

        {secimler && secimler.length > 0 && (
          <div className="arama">
            <span className="arama-simge" aria-hidden="true">⌕</span>
            <input
              type="search"
              className="arama-kutusu"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Seçim ya da pusula ara… (ör. apartman, milletvekili)"
              aria-label="Seçimlerde ara"
            />
            {arama && (
              <>
                <span className="etiket-mono soluk arama-sonuc">{gosterilen.length} sonuç</span>
                <button type="button" className="arama-temizle" onClick={() => setArama("")} aria-label="Aramayı temizle">
                  ×
                </button>
              </>
            )}
          </div>
        )}
        {yukleniyor && !secimler && <Yukleniyor />}
        {hata && <HataKutusu>Seçimler yüklenemedi: {hata.message}</HataKutusu>}
        {gosterilen &&
          (gosterilen.length === 0 ? (
            <p className="soluk">{arama ? `“${arama}” ile eşleşen seçim yok.` : "Bu filtreye uyan seçim yok."}</p>
          ) : (
            <div key={`${filtre}-${gorunum}`} className={`secim-gorunumu gorunum-${gorunum}`}>
              {oneCikan && <OneCikanSecim secim={oneCikan} yonetici={ayni(adres, oneCikan.yonetici)} />}
              {gorunum === "kart" ? (
                <div className="secim-kartlari">
                  {digerleri.map((s, i) => (
                    <SecimKarti key={s.id} secim={s} sira={i + 1} yonetici={ayni(adres, s.yonetici)} />
                  ))}
                </div>
              ) : (
                <div className="zengin-liste">
                  {digerleri.map((s, i) => (
                    <SecimSatiriZengin key={s.id} secim={s} sira={i} yonetici={ayni(adres, s.yonetici)} />
                  ))}
                </div>
              )}
            </div>
          ))}
      </section>
    </>
  );
}
