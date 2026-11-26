// ANA SAYFA VİTRİN PARÇALARI
// - PusulaGorseli: girişin sağında hafifçe süzülen, kendi kendine işaretlenen bir oy pusulası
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
          <span className="ikonlu"><Lock className="ikon" aria-hidden="true" /> Gizli</span>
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
        { simge: <FlaskConical className="ikon" />, deger: "95", etiket: "Otomatik test" },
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
    baslik: "Gizli oy",
    metin: "Oylar kapalı zarfta durur. Yönetici dahil kimse ara sonucu göremez; zarflar oylama bitince açılır ve oylar o zaman sayılır.",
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
  ["Kur", "Seçimi, bölgeleri ve pusulaları oluşturun. Hazır şablonlarla bir dakika."],
  ["Listeyi yükle", "Seçmenlerin cüzdan adreslerini CSV ile yükleyin. Kişisel bilgi yazılmaz."],
  ["Oy ver, doğrula", "Oylama başlayınca her şey kilitlenir. Her oy bir makbuz bırakır."],
];

/** Kırmızı çizgiyle birbirine bağlı üç adım. */
export function BagliAdimlar() {
  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Üç adımda seçim</h2>
      </div>
      <ol className="bagli-adimlar">
        {ADIMLAR.map(([baslik, metin], i) => (
          <li key={baslik} style={{ "--sira": i }}>
            <span className="bagli-adim-no">{i + 1}</span>
            <h3>{baslik}</h3>
            <p>{metin}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Sayfa sonundaki çağrı bandı. */
export function KapanisBandi() {
  return (
    <section className="kapanis-bandi">
      <div>
        <h2>İlk seçiminizi iki dakikada kurun</h2>
        <p>Hazır şablonlarla: apartman, kulüp, öğrenci temsilciliği, genel seçim. Açık ya da gizli oy.</p>
      </div>
      <Link to="/secim/yeni" className="dugme kapanis-dugme">
        Başla <ArrowRight className="ikon" aria-hidden="true" />
      </Link>
    </section>
  );
}
