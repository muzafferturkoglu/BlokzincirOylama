// TÜM SEÇİMLER: iki görünüm
//  - "kart"  (varsayılan): oylaması süren en kalabalık seçim üstte büyük pano, diğerleri kart
//  - "liste": zengin satırlar (solda tarih kutusu, ortada katılım, sağda geri sayım)
// Ziyaretçinin seçtiği görünüm tarayıcıda hatırlanır.

import { ArrowRight, LayoutGrid, List, Star } from "lucide-react";
import { Link } from "react-router";
import { GecisLink } from "./GecisLink.jsx";
import { useSaniye } from "./Canli.jsx";
import { AsamaRozeti, GizliRozet } from "./Ortak.jsx";
import { katilimHesapla } from "../veri/kaynak.js";
import { sayi } from "../yardimcilar/bicim.js";

const no = (id) => String(id).padStart(3, "0");

/** Aşamaya göre zaman bilgisi: [etiket, hedef zaman] ya da [etiket, null]. */
function zaman(secim) {
  if (secim.asama === "oylama") return ["Bitmesine", secim.bitis];
  if (secim.asama === "hazirlik") return ["Başlamasına", secim.baslangic];
  if (secim.asama === "acilis") return ["Zarf açmanın bitmesine", secim.acmaBitis];
  if (secim.asama === "bitti") return ["Oylama bitti", null];
  return ["İptal edildi", null];
}

/**
 * Pusulaların kimi kapsadığı: herkesin oy verdiği ortak pusulalar ve bölgeye göre değişenler.
 * Bölgeye özel pusulalar adlarının ilk kısmına göre gruplanır ("Milletvekili – Ankara 1" → "Milletvekili").
 */
function pusulaKapsami(secim) {
  const tumBolgeSayisi = secim.bolgeler.length;
  const bolgeAdi = Object.fromEntries(secim.bolgeler.map((b) => [b.id, b.ad]));
  const herkes = [];
  const gruplar = new Map();
  for (const p of secim.pusulalar) {
    if (!p.baslik) continue;
    const bolgeler = p.bolgeler ?? [];
    if (bolgeler.length === 0 || bolgeler.length >= tumBolgeSayisi) {
      herkes.push(p.baslik);
      continue;
    }
    const ad = p.baslik.split(/\s[–-]\s/)[0];
    if (!gruplar.has(ad)) gruplar.set(ad, []);
    const liste = gruplar.get(ad);
    bolgeler.forEach((id) => {
      const bolge = bolgeAdi[id];
      if (bolge && !liste.includes(bolge)) liste.push(bolge);
    });
  }
  return { herkes, gruplar: [...gruplar] };
}

/** İki satır: "Herkes" → ortak pusulalar, "Bölgeye göre" → bölgeye özel pusulalar ve bölgeleri. */
export function PusulaKapsami({ secim }) {
  const { herkes, gruplar } = pusulaKapsami(secim);
  if (herkes.length === 0 && gruplar.length === 0) return null;
  return (
    <dl className="pusula-kapsami">
      {herkes.length > 0 && (
        <div>
          <dt>Herkes:</dt>{" "}
          <dd>{herkes.join(" · ")}</dd>
        </div>
      )}
      {gruplar.map(([ad, bolgeler]) => (
        <div key={ad}>
          <dt>Bölgeye göre:</dt>{" "}
          <dd>
            {ad}
            {bolgeler.length > 0 && <span> · {bolgeler.join(", ")}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Katılıma göre renk sınıfı: %60 ve üstü yüksek (yeşil), %30–60 orta (sarı), altı düşük (gri). */
const katilimSeviyesi = (oran) => (oran >= 0.6 ? "katilim-yuksek" : oran >= 0.3 ? "katilim-orta" : "katilim-dusuk");

function KatilimCubugu({ secim }) {
  const k = katilimHesapla(secim);
  if (!k || secim.asama === "hazirlik") return null;
  return (
    <div className={`kart-katilim ${katilimSeviyesi(k.oran)}`}>
      <div className="kart-katilim-ust etiket-mono">
        <span>Katılım</span>
        <strong>%{(k.oran * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</strong>
      </div>
      <div className="cubuk-zemin">
        <div className="cubuk-dolu" style={{ width: `${k.oran * 100}%` }} />
      </div>
    </div>
  );
}

function Eylemler({ secim, bekleyen, children }) {
  const yol = `/secim/${secim.id}`;
  return (
    <div className="kart-eylemler">
      {secim.asama === "oylama" && bekleyen !== 0 && (
        <GecisLink to={`${yol}/oy-ver`} className="dugme dugme-kucuk">
          Oy ver <ArrowRight className="ikon" aria-hidden="true" />
        </GecisLink>
      )}
      {secim.asama === "acilis" && bekleyen !== 0 && (
        <Link to={`${yol}/oy-ver`} className="dugme dugme-kucuk">
          Zarfımı aç <ArrowRight className="ikon" aria-hidden="true" />
        </Link>
      )}
      {secim.asama === "bitti" && (
        <Link to={`${yol}/sonuclar`} className="dugme dugme-kucuk">
          Sonuçlar <ArrowRight className="ikon" aria-hidden="true" />
        </Link>
      )}
      <GecisLink to={yol} className="dugme dugme-ikincil dugme-kucuk">
        Ayrıntı
      </GecisLink>
      {children}
    </div>
  );
}

/** Kalan süre kısa yazıyla: "2 gün 4 sa", "23 sa 38 dk" ya da son saatte "12 dk 5 sn". */
function KalanSure({ hedef }) {
  const simdi = useSaniye();
  const kalan = Math.max(0, hedef - simdi);
  const gun = Math.floor(kalan / 86400);
  const sa = Math.floor((kalan % 86400) / 3600);
  const dk = Math.floor((kalan % 3600) / 60);
  const parcalar =
    gun > 0 ? [[gun, "gün"], [sa, "sa"]] : sa > 0 ? [[sa, "sa"], [dk, "dk"]] : [[dk, "dk"], [kalan % 60, "sn"]];
  return (
    <div className="kocan-deger" role="timer">
      {parcalar.map(([deger, birim]) => (
        <span key={birim}>
          {deger}
          <small>{birim}</small>
        </span>
      ))}
    </div>
  );
}

/**
 * Pusula koçanı: kartın sağında kesik çizgiyle ayrılan bölüm.
 * Gerçek oy pusulasındaki koçandan esinlenir: kalan süre, katılım ve seçim numarası.
 */
function Kocan({ secim, buyuk = false }) {
  const [etiket, hedef] = zaman(secim);
  const k = secim.asama === "hazirlik" ? null : katilimHesapla(secim);
  return (
    <div className={`kocan${buyuk ? " kocan-buyuk" : ""}`}>
      <div>
        <div className="kocan-etiket">{etiket}</div>
        {hedef && <KalanSure hedef={hedef} />}
      </div>
      {k && (
        <div className={katilimSeviyesi(k.oran)}>
          <div className="kocan-etiket">Katılım</div>
          <div className="kocan-deger kocan-yuzde">
            %{(k.oran * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}
          </div>
          {buyuk && (
            <div className="kocan-alt">
              {sayi(k.oyKullanan)}/{sayi(secim.toplamSecmen)} seçmen
            </div>
          )}
          <div className="kocan-cubuk">
            <i style={{ width: `${k.oran * 100}%` }} />
          </div>
        </div>
      )}
      <div className="kocan-no">No {String(secim.id).padStart(6, "0")}</div>
    </div>
  );
}

function Olcu({ secim }) {
  return (
    <div className="kart-olcu">
      <span><b>{secim.bolgeler.length}</b> bölge</span>
      <span><b>{secim.pusulalar.length}</b> pusula</span>
      <span><b>{sayi(secim.toplamSecmen)}</b> seçmen</span>
    </div>
  );
}

// ---------------------------------------------------------------------------

/** Öne çıkan seçim: büyük pano; sağında kalan süre ve katılımı gösteren koçan. */
export function OneCikanSecim({ secim, yonetici, gecisAdi = true }) {
  return (
    <article className="one-cikan kart-tabani">
      <div className="one-cikan-sol">
        <div className="one-cikan-ust">
          <span className="etiket-mono one-cikan-etiket"><Star className="ikon" aria-hidden="true" /> Öne çıkan · Seçim {no(secim.id)}</span>
          <AsamaRozeti asama={secim.asama} />
          {secim.gizli && <GizliRozet />}
          {yonetici && <span className="etiket-mono soluk">Yöneticisiniz</span>}
        </div>
        <h3 className="one-cikan-ad">
          <GecisLink to={`/secim/${secim.id}`} className="kart-baglanti" style={gecisAdi ? { viewTransitionName: `secim-ad-${secim.id}` } : undefined}>
            {secim.ad}
          </GecisLink>
        </h3>
        <PusulaKapsami secim={secim} />
        <Olcu secim={secim} />
        <Eylemler secim={secim} />
      </div>
      <Kocan secim={secim} buyuk />
    </article>
  );
}

/** Kart görünümündeki tek seçim. */
/**
 * Kart görünümündeki tek seçim.
 * bekleyen verilirse (cüzdana göre oy verilmemiş pusula sayısı) kartta rozet olarak gösterilir.
 */
export function SecimKarti({ secim, yonetici, sira, bekleyen, gecisAdi = false }) {
  return (
    <article className="secim-karti kart-tabani" style={{ "--sira": sira }}>
      <div className="secim-karti-govde">
        <div className="secim-karti-ust">
          <span className="etiket-mono soluk">Seçim {no(secim.id)}</span>
          <AsamaRozeti asama={secim.asama} />
          {secim.gizli && <GizliRozet />}
        </div>
        <h3 className="secim-karti-ad">
          <GecisLink to={`/secim/${secim.id}`} className="kart-baglanti" style={gecisAdi ? { viewTransitionName: `secim-ad-${secim.id}` } : undefined}>
            {secim.ad}
          </GecisLink>
        </h3>
        {yonetici && <span className="etiket-mono soluk">Yöneticisiniz</span>}
        <Olcu secim={secim} />
        <Eylemler secim={secim} bekleyen={bekleyen}>
          {/* Harekete geçilecek yerde dursun: düğmelerin hemen yanında */}
          {bekleyen != null && (
            <span className={`rozet ${bekleyen > 0 ? "rozet-oylama" : "rozet-durum-iyi"} kart-bekleyen`}>
              {bekleyen > 0 ? `${bekleyen} pusula sizi bekliyor` : "Tüm oylarınızı kullandınız"}
            </span>
          )}
        </Eylemler>
      </div>
      <Kocan secim={secim} />
    </article>
  );
}

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

/** Liste görünümündeki zengin satır. */
export function SecimSatiriZengin({ secim, yonetici, sira, gecisAdi = true }) {
  const [etiket, hedef] = zaman(secim);
  const tarih = new Date((secim.asama === "hazirlik" ? secim.baslangic : secim.bitis) * 1000);
  return (
    <article className="zengin-satir kart-tabani" style={{ "--sira": sira }}>
      <div className="zengin-tarih" aria-label={secim.asama === "hazirlik" ? "Başlangıç tarihi" : "Bitiş tarihi"}>
        <span className="zengin-gun">{tarih.getDate()}</span>
        <span className="etiket-mono">{AYLAR[tarih.getMonth()]}</span>
      </div>
      <div className="zengin-orta">
        <div className="zengin-baslik">
          <h3>
            <GecisLink to={`/secim/${secim.id}`} className="kart-baglanti" style={gecisAdi ? { viewTransitionName: `secim-ad-${secim.id}` } : undefined}>
              {secim.ad}
            </GecisLink>
          </h3>
          <AsamaRozeti asama={secim.asama} />
          {secim.gizli && <GizliRozet />}
          {yonetici && <span className="etiket-mono soluk">Yöneticisiniz</span>}
        </div>
        <PusulaKapsami secim={secim} />
        <div className="zengin-alt">
          <KatilimCubugu secim={secim} />
          <span className="etiket-mono soluk">
            {secim.bolgeler.length} bölge · {secim.pusulalar.length} pusula · {sayi(secim.toplamSecmen)} seçmen
          </span>
        </div>
      </div>
      <div className="zengin-sag">
        <div className="kocan-etiket">{etiket}</div>
        {hedef && <KalanSure hedef={hedef} />}
        <Eylemler secim={secim} />
      </div>
    </article>
  );
}

/** Kart / Liste görünüm düğmesi. */
export function GorunumDugmesi({ gorunum, degistir }) {
  return (
    <div className="gorunum-dugmesi" role="group" aria-label="Görünüm">
      {[
        ["kart", <LayoutGrid key="k" className="ikon" />, "Kart görünümü"],
        ["liste", <List key="l" className="ikon" />, "Liste görünümü"],
      ].map(([anahtar, simge, ad]) => (
        <button
          key={anahtar}
          type="button"
          className={gorunum === anahtar ? "secili" : ""}
          aria-pressed={gorunum === anahtar}
          title={ad}
          onClick={() => degistir(anahtar)}
        >
          <span aria-hidden="true">{simge}</span> {anahtar === "kart" ? "Kart" : "Liste"}
        </button>
      ))}
      <span className={`gorunum-kayan gorunum-kayan-${gorunum}`} aria-hidden="true" />
    </div>
  );
}
