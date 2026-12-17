// NASIL ÇALIŞIR: bir oyun cüzdandan blokzincire yolculuğu, animasyonlu şemayla.
// Projeyi hiç bilmeyen birine anlatmak için: teknik terimler sade dille açıklanır.

import { ArrowRight, BarChart3, Box, Check, Lock, Play, ShieldCheck, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import Terim from "../bilesenler/Terim.jsx";

const DURAKLAR = [
  {
    ad: "İmzala",
    alt: "Seçmen cüzdanla onaylar",
    metin:
      "Seçmen pusulada bir seçenek işaretler ve cüzdanında (MetaMask) onaylar. Bu onay, kimsenin taklit edemeyeceği dijital bir imzadır.",
  },
  {
    ad: "Kontrol",
    alt: "Akıllı sözleşme denetler",
    metin:
      "Blokzincirdeki program üç şeyi kontrol eder: oylama şu an açık mı, bu cüzdan seçmen listesinde mi, bu pusulada daha önce oy vermiş mi. Biri bile tutmazsa oy reddedilir.",
  },
  {
    ad: "Bloğa yaz",
    alt: "Kalıcı, silinemez kayıt",
    metin:
      "Kontrolleri geçen oy, birkaç saniye içinde yeni bir bloğa yazılır. Bu kayıt sonradan silinemez, değiştirilemez; seçim yöneticisi bile dokunamaz.",
  },
  {
    ad: "Say",
    alt: "Herkes kendisi sayabilir",
    metin:
      "Sayım, oylar geldikçe sözleşmenin içinde yapılır. Sonuçları ve tüm oy kayıtlarını herkes, hiçbir izin gerekmeden kendisi kontrol edebilir.",
  },
];

const SIMGELER = [Wallet, ShieldCheck, Box, BarChart3];

/** Her durağın sağda gösterilen küçük canlı örneği. */
function Ornek({ adim }) {
  if (adim === 0)
    return (
      <div className="nc-ornek nc-ornek-cuzdan">
        <div className="nc-ornek-baslik">MetaMask · imza isteği</div>
        <div className="nc-ornek-satir"><span>Pusula</span><strong>Cumhurbaşkanlığı</strong></div>
        <div className="nc-ornek-satir"><span>Seçim</span><strong>Aday B</strong></div>
        <div className="nc-ornek-onay">Onayla</div>
      </div>
    );
  if (adim === 1)
    return (
      <div className="nc-ornek nc-ornek-kontrol">
        {["Oylama şu an açık", "Cüzdan seçmen listesinde", "Bu pusulada ilk oy"].map((m, i) => (
          <div key={m} className="nc-tik" style={{ "--sira": i }}>
            <Check className="ikon" aria-hidden="true" strokeWidth={3} /> {m}
          </div>
        ))}
      </div>
    );
  if (adim === 2)
    return (
      <div className="nc-ornek nc-ornek-blok">
        <div className="nc-blok-eski">#1285</div>
        <div className="nc-blok-yeni">
          <strong>Blok #1286</strong>
          <span>Oy: Aday B · pusula 1</span>
          <span className="nc-kalici"><Lock className="ikon" aria-hidden="true" /> Kalıcı olarak kaydedildi</span>
        </div>
      </div>
    );
  return (
    <div className="nc-ornek nc-ornek-sayim">
      {[["Aday A", 34], ["Aday B", 48], ["Aday C", 18]].map(([ad, y], i) => (
        <div key={ad} className={`nc-sayim-satir${i === 1 ? " onde" : ""}`} style={{ "--sira": i }}>
          <span>{ad}</span>
          <span className="nc-sayim-cubuk"><i style={{ width: `${y}%` }} /></span>
          <strong>%{y}</strong>
        </div>
      ))}
    </div>
  );
}

/** Dört duraklı sahne: oy soldan sağa ilerler, geçtiği durak yanar, sağda o adımın canlı örneği görünür. */
function Sema() {
  const [aktif, setAktif] = useState(0);
  const [durdu, setDurdu] = useState(false);
  useEffect(() => {
    if (durdu) return;
    const z = setInterval(() => setAktif((a) => (a + 1) % DURAKLAR.length), 3600);
    return () => clearInterval(z);
  }, [durdu]);
  const oran = (aktif / (DURAKLAR.length - 1)) * 100;

  return (
    <section className="nc-sahne" aria-label="Bir oyun yolculuğu">
      <div className="nc-yol">
        <div className="nc-yol-hat" aria-hidden="true">
          <div className="nc-yol-dolu" style={{ width: `${oran}%` }} />
          <div className="nc-yol-oy" style={{ left: `${oran}%` }} />
        </div>
        <ol className="nc-yol-duraklar">
          {DURAKLAR.map((d, i) => {
            const Simge = SIMGELER[i];
            return (
              <li key={d.ad} className={i < aktif ? "gecti" : i === aktif ? "aktif" : ""}>
                <button
                  type="button"
                  onClick={() => {
                    setAktif(i);
                    setDurdu(true);
                  }}
                  aria-pressed={i === aktif}
                >
                  <span className="nc-yol-simge"><Simge className="ikon" aria-hidden="true" /></span>
                  <span className="nc-yol-ad">{i + 1}. {d.ad}</span>
                  <span className="nc-yol-alt">{d.alt}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div key={aktif} className="nc-sahne-govde" aria-live="polite">
        <div className="nc-sahne-metin">
          <h3>{aktif + 1}. {DURAKLAR[aktif].ad}</h3>
          <p>{DURAKLAR[aktif].metin}</p>
          <div className="nc-sahne-alt">
            {durdu ? (
              <button type="button" className="nc-oynat" onClick={() => setDurdu(false)}>
                <Play className="ikon" aria-hidden="true" /> Otomatik oynat
              </button>
            ) : (
              <span className="nc-ilerleme" aria-hidden="true"><i /></span>
            )}
          </div>
        </div>
        <Ornek adim={aktif} />
      </div>
    </section>
  );
}

const SORULAR = [
  [
    "Seçmen listesinde ne var, kim görebilir?",
    <>
      Listede isim ya da kimlik numarası yoktur, yalnızca cüzdan adresleri vardır ve bu adresler zincirde herkese açıktır
      (denetlenebilsin diye). Her adres, kayıtlı olduğu bölgeyle birlikte doğrudan{" "}
      <Terim ad="akilliSozlesme">akıllı sözleşmeye</Terim> yazılır ve oy verirken sözleşme bu kayda bakar: listede
      görünmeyen bir adres oy veremez, bir adres iki bölgeye kaydedilemez. Hangi adresin kime ait olduğunu yalnızca
      listeyi hazırlayan görevli bilir.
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
    "Oylar gizli mi? Sistem anonim mi?",
    <>
      <strong>Açık oyda</strong> hangi cüzdanın hangi seçeneği seçtiği zincirde herkese açıktır; ara sonuç oylama sürerken
      de hesaplanabilir. <strong>Kapalı zarfta</strong> seçimler oylama süresince gizlidir, ama zarf açılınca o cüzdanın
      seçimi herkese açık olur. Zincirde isim yazmaz; yine de cüzdan ile kişi arasındaki bağı listeyi hazırlayan görevli
      bilir ve cüzdan başka işlemlerle de tanınabilir. Bu yüzden AçıkSandık <strong>anonimlik garantisi vermez</strong>;
      amacı gizlilik değil, herkesin denetleyebildiği doğru bir sayımdır. Oyun hiçbir kişiyle eşleşmemesi gerekiyorsa{" "}
      <Link to="/sandik">Sandık yöntemi</Link> kullanılır: oy kâğıtla atılır, zincire yalnızca sandık toplamları yazılır.
    </>,
  ],
];

// İKİ YÖNTEM: doğrudan oy (Seçimler) ve sandık tutanağı (Sandık bölümü). Her satır: soru, doğrudan oy, sandık.
const YONTEMLER = ["Doğrudan oy", "Sandık tutanağı"];
const KARSILASTIRMA = [
  ["Seçmen nasıl oy verir?", "Cüzdanıyla, oyu doğrudan zincire yazılır", "Kâğıtla, sandığa atar"],
  ["Seçmenin cüzdanı gerekir mi?", "Evet", "Hayır"],
  ["Zincirde ne var?", "Her oy tek tek", "Yalnızca sandık toplamları (tutanak)"],
  ["Oy gizliliği", "Açık oy ya da kapalı zarf; oy bir cüzdanla eşleşir", "Kâğıt sandıktaki gibi; oy kimseyle eşleşmez"],
  ["Seçmen kendi oyunu doğrulayabilir mi?", "Evet, oy makbuzuyla", "Hayır; güvence, kurulun birebir aynı tutanağıdır"],
  ["Sonucu kim denetler?", "Herkes: bütün oylar ve “Sayımı kendin yap”", "Herkes: bütün tutanak girişleri ve “Sayımı kendin yap”"],
];

/** Doğrudan oy ile sandık tutanağı yöntemini yan yana karşılaştırır (telefonda alt alta). */
function YontemKarsilastirmasi() {
  return (
    <div className="kart yontem-kabi">
      <table className="yontem-tablosu">
        <thead>
          <tr>
            <th scope="col"><span className="sr-only">Soru</span></th>
            {YONTEMLER.map((y) => (
              <th key={y} scope="col">{y}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {KARSILASTIRMA.map(([soru, ...cevaplar], i) => (
            <tr key={soru} style={{ "--sira": i }}>
              <th scope="row">{soru}</th>
              {cevaplar.map((c, j) => (
                <td key={j} data-yontem={YONTEMLER[j]}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="soluk kucuk yontem-not">
        Sandık yöntemi, kâğıt oyun gizliliğini korur; blokzincir sayımı ve tutanakları herkese açık, değiştirilemez
        kılar. Bir tutanak, sandık kurulunun onay eşiği kadar üyesi birebir aynı sayıları girince kesinleşir.{" "}
        <Link to="/sandik" className="yontem-git">
          Sandık bölümüne git <ArrowRight className="ikon" aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}

const ROLLER = ["Yönetici", "Bölge görevlisi", "Seçmen", "Gözlemci"];
// Her satır: yapılan iş ve sırasıyla dört rolün bunu yapıp yapamadığı
const YETKILER = [
  ["Seçimi kurar; bölge, pusula ve saatleri belirler", [1, 0, 0, 0]],
  ["Kendi bölgesinin seçmen listesini yükler", [0, 1, 0, 0]],
  ["Oy verir (her pusulada bir kez)", [0, 0, 1, 0]],
  ["Sonuçları ve tüm kayıtları denetler", [1, 1, 1, 1]],
  ["Oylama başlayınca kuralları değiştirir", [0, 0, 0, 0]],
];

/** Kim ne yapar: roller sütunlarda, işler satırlarda. Kimsenin yapamadığı iş de görünür. */
function YetkiTablosu() {
  return (
    <div className="kart yetki-kabi">
      <table className="yetki-tablosu">
        <thead>
          <tr>
            <th scope="col"><span className="sr-only">İş</span></th>
            {ROLLER.map((r) => (
              <th key={r} scope="col">{r}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {YETKILER.map(([is, izin], i) => (
            <tr key={is} style={{ "--sira": i }} className={izin.every((x) => !x) ? "kimse" : ""}>
              <th scope="row">
                {is}
                {izin.every((x) => !x) && <span className="yetki-kimse">kimse yapamaz</span>}
              </th>
              {izin.map((x, j) => (
                <td key={j} data-rol={ROLLER[j]} className={x ? "var" : "yok"} aria-label={`${ROLLER[j]}: ${x ? "evet" : "hayır"}`}>
                  {x ? <Check className="ikon yetki-tik" strokeWidth={3} aria-hidden="true" /> : <span className="yetki-yok">–</span>}
                </td>
              ))}
            </tr>
          ))}
          <tr className="yetki-cuzdan">
            <th scope="row">Cüzdan gerekir mi?</th>
            <td data-rol={ROLLER[0]}>Evet</td>
            <td data-rol={ROLLER[1]}>Evet</td>
            <td data-rol={ROLLER[2]}>Evet</td>
            <td data-rol={ROLLER[3]} className="hayir">Hayır</td>
          </tr>
        </tbody>
      </table>
      <p className="soluk kucuk yetki-not">Oylama başladıktan sonra kuralları kimse değiştiremez, yönetici bile.</p>
    </div>
  );
}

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
        <YetkiTablosu />
      </section>

      <section className="bolum">
        <div className="bolum-basligi bolum-cizgili">
          <h2>İki yöntem</h2>
          <span className="soluk kucuk">Doğrudan oy ya da sandık tutanağı</span>
        </div>
        <YontemKarsilastirmasi />
      </section>

      <section className="bolum">
        <div className="bolum-basligi bolum-cizgili">
          <h2>Sık sorulanlar</h2>
        </div>
        <div className="nc-sorular">
          {SORULAR.map(([soru, cevap]) => (
            <details key={soru} className="nc-soru nc-belir">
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
