// ANA SAYFA VİTRİN PARÇALARI
// - PusulaGorseli: girişin sağında hafifçe süzülen, kendi kendine işaretlenen bir oy pusulası (eski tasarım, yedek)
// - PusulaGorseliKocanli: aynı pusulanın sitenin güncel diliyle (pusula + koçan) yeni hâli
// - GuvenSeridi:   canlı sayılar + projenin güvence sayıları (test, kapsam, sunucu)
// - OzellikIzgarasi: farklı boyutlu kutulardan oluşan özellik ızgarası
// - BagliAdimlar:  "Kur → Listeyi yükle → Oy ver, doğrula" (kırmızı çizgiyle bağlı)
// - KapanisBandi:  sayfa sonunda siyah çağrı bandı

import { ArrowRight, BadgeCheck, Check, CheckCheck, Eye, FlaskConical, Link2, Lock, Mail, Map, Radio, ServerOff, ShieldCheck, Vote, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { platformOyIstatistigi } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { SayanSayi } from "./Canli.jsx";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const ORNEK = {
  baslik: "Kulüp Başkanı",
  secenekler: ["Deniz Arslan", "Zeynep Aydın", "Can Öztürk"],
};

/** Girişteki canlı pusula: sırayla bir seçenek mühürlenir, alttaki zincire yeni blok eklenir. */
export function PusulaGorseli() {
  const [secili, setSecili] = useState(1);
  const [blok, setBlok] = useState(1925);
  useEffect(() => {
    if (hareketAzalt()) return;
    const z = setInterval(() => {
      setSecili((s) => (s + 1) % ORNEK.secenekler.length);
      setBlok((b) => b + 1);
    }, 2800);
    return () => clearInterval(z);
  }, []);
  // Son 7 blok: oy olanlar kırmızı (seçim değiştikçe sola kayar)
  const bloklar = Array.from({ length: 7 }, (_, i) => (blok - 6 + i) % 3 !== 0);

  return (
    <div className="vitrin-pusula-kabi" aria-hidden="true">
      <div className="vitrin-pusula">
        <div className="vitrin-pusula-ust">
          <span>Oy pusulası · 004</span>
          <span className="ikonlu"><Lock className="ikon" aria-hidden="true" /> Kapalı zarf</span>
        </div>
        <div className="vitrin-pusula-baslik">{ORNEK.baslik}</div>
        {ORNEK.secenekler.map((ad, i) => (
          <div key={ad} className={`vitrin-secenek${i === secili ? " secili" : ""}`}>
            <span className="vitrin-secenek-no">{String(i + 1).padStart(2, "0")}</span>
            {ad}
            <span key={i === secili ? `m${blok}` : "bos"} className="vitrin-isaret">
              {i === secili ? <X className="ikon" aria-hidden="true" strokeWidth={3} /> : ""}
            </span>
          </div>
        ))}
        <div className="vitrin-zincir">
          {bloklar.map((oy, i) => (
            <span key={blok - 6 + i} className={oy ? "oy" : ""} />
          ))}
          <span className="vitrin-zincir-yazi">blok #{blok} <Check className="ikon" aria-hidden="true" /></span>
        </div>
      </div>
      <div className="vitrin-makbuz">
        <span className="vitrin-makbuz-tik"><Check className="ikon" aria-hidden="true" strokeWidth={3} /></span>
        Zincire kaydedildi
      </div>
    </div>
  );
}

/** Adın baş harfleri: "Deniz Arslan" → "DA". */
const basHarfler = (ad) =>
  ad
    .split(" ")
    .map((k) => k[0])
    .join("")
    .slice(0, 2)
    .toLocaleUpperCase("tr-TR");

/**
 * Girişteki canlı pusula (yeni tasarım): oy verme sayfasındaki pusulanın aynısı ve sağında seçim
 * kartlarındaki gibi kesik çizgili koçan (blok numarası, katılım). Sırayla bir aday seçilir, blok ve katılım artar.
 * Eski tasarım PusulaGorseli olarak yukarıda duruyor; geri dönmek için AnaSayfa.jsx'te onu kullanmak yeter.
 */
export function PusulaGorseliKocanli() {
  const [secili, setSecili] = useState(0);
  const [adim, setAdim] = useState(0);
  useEffect(() => {
    if (hareketAzalt()) return;
    const z = setInterval(() => {
      setSecili((s) => (s + 1) % ORNEK.secenekler.length);
      setAdim((a) => a + 1);
    }, 2800);
    return () => clearInterval(z);
  }, []);
  const blok = 1976 + adim;
  const TOPLAM = 60;
  const oy = 40 + (adim % 15);
  const yuzde = Math.round((oy / TOPLAM) * 100);

  return (
    <div className="vitrin-pusula-kabi" aria-hidden="true">
      <div className="vitrin-kocanli">
        <div className="vitrin-kocanli-govde">
          <div className="vitrin-kocanli-ust">
            <span>Oy pusulası · 004</span>
            <span className="pusula-tur"><Lock className="ikon" aria-hidden="true" /> Kapalı zarf</span>
          </div>
          <div className="vitrin-kocanli-baslik">{ORNEK.baslik}</div>
          <div className="vitrin-adaylar">
            {ORNEK.secenekler.map((ad, i) => (
              <div key={ad} className={`vitrin-aday${i === secili ? " secili" : ""}`}>
                <span className="vitrin-aday-simge">{basHarfler(ad)}</span>
                <span className="vitrin-aday-ad">{ad}</span>
                <span className="vitrin-aday-isaret">{i === secili && <Check className="ikon" strokeWidth={3} aria-hidden="true" />}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="kocan vitrin-kocan">
          <div>
            <div className="kocan-etiket">Son blok</div>
            <div className="kocan-deger">#{blok}</div>
          </div>
          <div className="katilim-yuksek">
            <div className="kocan-etiket">Katılım</div>
            <div className="kocan-deger kocan-yuzde">%{yuzde}</div>
            <div className="kocan-alt">{oy}/{TOPLAM} seçmen</div>
            <div className="kocan-cubuk"><i style={{ width: `${yuzde}%` }} /></div>
          </div>
          <div className="kocan-no">No 000004</div>
        </div>
      </div>
      <div className="vitrin-makbuz">
        <span className="vitrin-makbuz-tik"><Check className="ikon" aria-hidden="true" strokeWidth={3} /></span>
        Zincire kaydedildi
      </div>
    </div>
  );
}

/** Canlı sayılar ve projenin güvence sayıları: iki gruplu cam şerit. */
export function GuvenSeridi({ secimler }) {
  const { veri: oy } = useVeri(platformOyIstatistigi, [secimler?.length], 10000);
  const oylamada = secimler.filter((s) => s.asama === "oylama").length;
  const gruplar = [
    {
      ad: "Canlı · doğrudan blokzincirden",
      canli: true,
      hucreler: [
        { simge: <Vote className="ikon" />, deger: <SayanSayi deger={secimler.length} />, etiket: "Seçim" },
        { simge: <Radio className="ikon" />, deger: <SayanSayi deger={oylamada} />, etiket: "Oylaması süren", nabiz: oylamada > 0 },
        { simge: <CheckCheck className="ikon" />, deger: oy ? <SayanSayi deger={oy.toplamOy} /> : "–", etiket: "Kullanılan oy", nabiz: true },
      ],
    },
    {
      ad: "Güvence",
      hucreler: [
        { simge: <FlaskConical className="ikon" />, deger: "146", etiket: "Otomatik test" },
        { simge: <ShieldCheck className="ikon" />, deger: "%100", etiket: "Kod kapsamı" },
        { simge: <ServerOff className="ikon" />, deger: "0", etiket: "Sunucu · veritabanı" },
      ],
    },
  ];
  return (
    <section className="guven-seridi" aria-label="Platformun sayıları">
      {gruplar.map((g) => (
        <div key={g.ad} className={`guven-grup${g.canli ? " canli" : " guvence"}`}>
          <div className="etiket-mono guven-grup-ad">
            {g.canli && <span className="canli-nokta-kucuk" />}
            {g.ad}
          </div>
          <div className="guven-hucreler">
            {g.hucreler.map((h) => (
              <div key={h.etiket} className="guven-hucre">
                <span className="guven-simge" aria-hidden="true">
                  {h.simge}
                </span>
                <div className="guven-metin">
                  <div className="guven-deger">
                    {h.deger}
                    {h.nabiz && <span className="guven-nabiz" aria-label="canlı" />}
                  </div>
                  <div className="etiket-mono guven-etiket">{h.etiket}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

const OZELLIKLER = [
  {
    simge: <Mail className="ikon" />,
    baslik: "Kapalı zarf",
    metin: "İstenirse oylama sürerken seçimler kapalı zarfta durur; yönetici dahil kimse ara sonucu göremez. Zarflar oylama bitince açılır ve oylar o zaman sayılır.",
  },
  { simge: <Lock className="ikon" />, baslik: "Değiştirilemez", metin: "Kurallar kilitlenir, oylar silinemez.", vurgu: true },
  { simge: <Check className="ikon" />, baslik: "Kendin doğrula", metin: "QR'lı makbuz ve bağımsız yeniden sayım.", vurgu: true },
  { simge: <Map className="ikon" />, baslik: "Her ölçekte", metin: "Apartmandan ülke seçimine." },
  { simge: <Eye className="ikon" />, baslik: "Şeffaflık paneli", metin: "Liste doğrulama, çift kayıt taraması, kayıt notları." },
];

/** Farklı boyutlu kutulardan oluşan özellik ızgarası. */
export function OzellikIzgarasi() {
  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Neden AçıkSandık?</h2>
        <Link to="/nasil-calisir" className="etiket-mono vitrin-baglanti">
          Nasıl çalışır <ArrowRight className="ikon" aria-hidden="true" />
        </Link>
      </div>
      <div className="neden-izgara">
        <article className="neden-one kart-tabani">
          <div className="neden-one-ust">
            <span className="soluk kucuk">Öne çıkan</span>
            <span className="neden-muhur" aria-hidden="true">{OZELLIKLER[0].simge}</span>
          </div>
          <div>
            <h3>{OZELLIKLER[0].baslik}</h3>
            <p>{OZELLIKLER[0].metin}</p>
          </div>
        </article>
        <ul className="neden-liste kart-tabani">
          {OZELLIKLER.slice(1).map((o, i) => (
            <li key={o.baslik} style={{ "--sira": i }}>
              <div>
                <h3>{o.baslik}</h3>
                <p>{o.metin}</p>
              </div>
              <span className={`neden-simge${o.vurgu ? " vurgulu" : ""}`} aria-hidden="true">{o.simge}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const ADIMLAR = [
  ["Kur", "Hazır şablonla bölgeleri ve pusulaları bir dakikada oluşturun."],
  ["Listeyi yükle", "Seçmenlerin cüzdan adreslerini CSV ile yükleyin; kişisel bilgi yazılmaz."],
  ["Oy ver, doğrula", "Oylama başlayınca her şey kilitlenir; her oy bir makbuz bırakır."],
];

/** Her adımın küçük ekran önizlemesi. */
function AdimOnizleme({ i }) {
  if (i === 0)
    return (
      <div className="adim-onizleme">
        <div className="adim-sablonlar">
          <span>Apartman</span>
          <span className="secili">Kulüp</span>
          <span>Okul</span>
        </div>
        <i className="adim-satir" style={{ width: "82%" }} />
        <i className="adim-satir" style={{ width: "56%" }} />
      </div>
    );
  if (i === 1)
    return (
      <div className="adim-onizleme adim-mono">
        <span>0x3C44…93BC</span>
        <span>0x90F7…b906</span>
        <span className="adim-tamam"><Check className="ikon" aria-hidden="true" /> 10 adres yüklendi</span>
      </div>
    );
  return (
    <div className="adim-onizleme">
      <span className="adim-aday">
        <b className="adim-aday-simge" aria-hidden="true">AY</b>
        Ayşe Yılmaz
        <span className="adim-aday-isaret" aria-hidden="true"><Check className="ikon" strokeWidth={3} /></span>
      </span>
      <span className="adim-oy">Makbuz <code>0x8a…f2</code></span>
      <span className="adim-tamam"><Check className="ikon" aria-hidden="true" /> Zincire kaydedildi</span>
    </div>
  );
}

/** Üç adım: her biri küçük bir ekran önizlemesiyle cam kart. */
export function BagliAdimlar() {
  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Üç adımda seçim</h2>
      </div>
      <ol className="adim-kartlari">
        {ADIMLAR.map(([baslik, metin], i) => (
          <li key={baslik} className="adim-karti kart-tabani" style={{ "--sira": i }}>
            <AdimOnizleme i={i} />
            <div>
              <div className="soluk kucuk">Adım {i + 1}</div>
              <h3>{baslik}</h3>
              <p>{metin}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * İkinci yöntemin tanıtımı: Sandık bölümü (kâğıtla oy, zincirde tutanak). Sağdaki örnek tutanak süstür;
 * demodaki "9-A sınıfı" tutanağının sayılarını gösterir.
 */
export function SandikTanitimi() {
  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Kâğıtla oy, zincirde tutanak</h2>
        <Link to="/sandik" className="etiket-mono vitrin-baglanti">
          Sandık <ArrowRight className="ikon" aria-hidden="true" />
        </Link>
      </div>
      <div className="sandik-tanitim">
        <div className="sandik-tanitim-metin">
          <span className="soluk kucuk">İkinci yöntem</span>
          <h3>Seçmenin cüzdanı gerekmez</h3>
          <p>
            Seçmenler sandığa kâğıtla oy atar. Oylama bitince her sandığın kurulu oyları sayar ve tutanağı zincire
            yazar. Kurul üyeleri birebir aynı sayıları girince tutanak kesinleşir; bir daha değiştirilemez ve herkes
            denetleyebilir.
          </p>
          <Link to="/sandik" className="dugme dugme-ikincil">
            Sandıklı seçimlere bak <ArrowRight className="ikon" aria-hidden="true" />
          </Link>
        </div>
        <div className="sandik-tanitim-tutanak" aria-hidden="true">
          <div className="stt-ust">
            <span>Tutanak · 9-A sınıfı</span>
            <span className="sayim-durum ayni">
              <Check className="ikon" strokeWidth={3} /> Kesinleşti
            </span>
          </div>
          {[
            ["Ayşe Kaya", 12],
            ["Mehmet Demir", 9],
            ["Zeynep Çelik", 6],
          ].map(([ad, oy]) => (
            <div key={ad} className="stt-satir">
              <span>{ad}</span>
              <b>{oy}</b>
            </div>
          ))}
          <div className="stt-satir stt-gecersiz">
            <span>Geçersiz</span>
            <b>1</b>
          </div>
          <div className="stt-alt">
            <span>
              <code>0x7099…79C8</code> <code>0x3C44…93BC</code>
            </span>
            <span>2/2 kurul üyesi aynı sayıları girdi</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Sayfa sonundaki çağrı bandı. */
export function KapanisBandi() {
  return (
    <section className="kapanis-bandi">
      <div>
        <h2>İlk seçiminizi iki dakikada kurun</h2>
        <p>Hazır şablonlarla: apartman, kulüp, öğrenci temsilciliği, genel seçim. Açık oy ya da kapalı zarf.</p>
      </div>
      <Link to="/secim/yeni" className="dugme kapanis-dugme">
        Başla <ArrowRight className="ikon" aria-hidden="true" />
      </Link>
    </section>
  );
}
