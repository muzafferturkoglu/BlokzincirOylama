// NASIL ÇALIŞIR: bir oyun cüzdandan blokzincire yolculuğu, animasyonlu şemayla.
// Projeyi hiç bilmeyen birine anlatmak için: teknik terimler sade dille açıklanır.

import { ArrowRight, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import Terim from "../bilesenler/Terim.jsx";

const DURAKLAR = [
  {
    ad: "Seçmen",
    alt: "Cüzdanla imzalar",
    metin:
      "Seçmen pusulada bir seçenek işaretler ve cüzdanında (MetaMask) onaylar. Bu onay, kimsenin taklit edemeyeceği dijital bir imzadır.",
  },
  {
    ad: "Kontroller",
    alt: "Akıllı sözleşme",
    metin:
      "Blokzincirdeki program üç şeyi kontrol eder: oylama şu an açık mı, bu cüzdan seçmen listesinde mi, bu pusulada daha önce oy vermiş mi. Biri bile tutmazsa oy reddedilir.",
  },
  {
    ad: "Blok",
    alt: "Kalıcı kayıt",
    metin:
      "Kontrolleri geçen oy, birkaç saniye içinde yeni bir bloğa yazılır. Bu kayıt sonradan silinemez, değiştirilemez; seçim yöneticisi bile dokunamaz.",
  },
  {
    ad: "Sonuç",
    alt: "Herkes sayabilir",
    metin:
      "Sayım, oylar geldikçe sözleşmenin içinde yapılır. Sonuçları ve tüm oy kayıtlarını herkes, hiçbir izin gerekmeden kendisi kontrol edebilir.",
  },
];

/** Dört duraklı şema: kırmızı oy soldan sağa akar, sıradaki durak yanar. */
function Sema() {
  const [aktif, setAktif] = useState(0);
  const [durdu, setDurdu] = useState(false);
  useEffect(() => {
    if (durdu) return;
    const z = setInterval(() => setAktif((a) => (a + 1) % DURAKLAR.length), 2600);
    return () => clearInterval(z);
  }, [durdu]);

  return (
    <section className="nc-sema" aria-label="Bir oyun yolculuğu">
      <div className="nc-hat" aria-hidden="true">
        <div className="nc-hat-dolu" style={{ width: `${(aktif / (DURAKLAR.length - 1)) * 100}%` }} />
        <div className="nc-oy" style={{ left: `${(aktif / (DURAKLAR.length - 1)) * 100}%` }} />
      </div>
      <ol className="nc-duraklar">
        {DURAKLAR.map((d, i) => (
          <li key={d.ad} className={i < aktif ? "gecti" : i === aktif ? "aktif" : ""}>
            <button
              type="button"
              onClick={() => {
                setAktif(i);
                setDurdu(true);
              }}
              aria-pressed={i === aktif}
            >
              <span className="nc-no">{String(i + 1).padStart(2, "0")}</span>
              <span className="nc-ad">{d.ad}</span>
              <span className="etiket-mono nc-alt">{d.alt}</span>
            </button>
          </li>
        ))}
      </ol>
      <div key={aktif} className="nc-aciklama" aria-live="polite">
        <span className="nc-aciklama-no">{String(aktif + 1).padStart(2, "0")}</span>
        <p>{DURAKLAR[aktif].metin}</p>
      </div>
      <div className="nc-sema-alt etiket-mono soluk">
        {durdu ? (
          <button type="button" className="nc-oynat" onClick={() => setDurdu(false)}>
            <Play className="ikon" aria-hidden="true" /> Otomatik oynat
          </button>
        ) : (
          "Bir durağa tıklayarak durdurabilirsiniz"
        )}
      </div>
    </section>
  );
}

const SORULAR = [
  [
    "Seçmen listesi nasıl gizli kalıyor?",
    <>
      Listede isim ya da kimlik numarası yoktur, yalnızca cüzdan adresleri vardır. Blokzincire listenin tamamı yerine
      kısa bir <Terim ad="parmakIzi">parmak izi</Terim> yazılır. Oy verirken site, listede olduğunuzu{" "}
      <Terim ad="merkle">Merkle kanıtı</Terim> ile ispatlar.
    </>,
  ],
  [
    "Biri iki kez oy verebilir mi?",
    "Hayır. Sözleşme her cüzdanın her pusulada oy verip vermediğini kaydeder; ikinci deneme blokzincir tarafından reddedilir. Bunu site değil, blokzincirdeki program uygular.",
  ],
  [
    "Seçimi kuran kişi kuralları sonradan değiştirebilir mi?",
    "Oylama başlayana kadar bölge, pusula ve saatleri düzenleyebilir. Oylama başladığı anda her şey kilitlenir; yönetici dahil kimse değiştiremez.",
  ],
  [
    "Oyumun doğru sayıldığını nasıl bilirim?",
    <>
      Oy verince bir <Terim ad="islemKodu">işlem kodu</Terim> (makbuz) alırsınız. Bu kodu{" "}
      <Link to="/dogrula">Oyumu doğrula</Link> sayfasına girdiğinizde, oyunuzun hangi seçeneğe kaydedildiği doğrudan
      blokzincirden okunur.
    </>,
  ],
  [
    "Oylar gizli mi?",
    "Bu sürümde oylar açıktır: hangi cüzdanın hangi seçeneği seçtiği görülebilir, ama cüzdanın kime ait olduğu görülmez. Bu, denetlenebilirliği en üst düzeyde tutar.",
  ],
];

const ROLLER = [
  ["Yönetici", "Seçimi kurar; bölgeleri, pusulaları ve saatleri belirler."],
  ["Bölge görevlisi", "Kendi bölgesinin seçmen listesini yükler."],
  ["Seçmen", "Listedeyse, bölgesinde geçerli her pusulada bir kez oy verir."],
  ["Gözlemci", "Cüzdan bile gerekmeden her şeyi izler ve denetler."],
];

export default function NasilCalisir() {
  return (
    <>
      <div className="sayfa-basligi">
        <div className="etiket-mono giris-ust">Nasıl çalışır</div>
        <h1>Bir oyun yolculuğu</h1>
        <p>Oy pusulasından sonuç tablosuna kadar her adım blokzincirde, herkesin gözü önünde gerçekleşir.</p>
      </div>

      <Sema />

      <section className="bolum">
        <div className="bolum-basligi bolum-cizgili">
          <h2>Kim ne yapar?</h2>
        </div>
        <div className="nc-roller">
          {ROLLER.map(([ad, metin], i) => (
            <div key={ad} className="nc-rol kart-tabani" style={{ "--sira": i }}>
              <span className="nc-rol-no">{String(i + 1).padStart(2, "0")}</span>
              <h3>{ad}</h3>
              <p>{metin}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bolum">
        <div className="bolum-basligi bolum-cizgili">
          <h2>Sık sorulanlar</h2>
        </div>
        <div className="nc-sorular">
          {SORULAR.map(([soru, cevap]) => (
            <details key={soru} className="nc-soru">
              <summary>{soru}</summary>
              <div className="nc-cevap">{cevap}</div>
            </details>
          ))}
        </div>
      </section>

      <section className="nc-cagri kart-tabani">
        <h2>Denemeye hazır mısınız?</h2>
        <div className="satir">
          <Link to="/" className="dugme">
            Seçimlere göz at <ArrowRight className="ikon" aria-hidden="true" />
          </Link>
          <Link to="/secim/yeni" className="dugme dugme-ikincil">
            Seçim oluştur
          </Link>
        </div>
      </section>
    </>
  );
}
