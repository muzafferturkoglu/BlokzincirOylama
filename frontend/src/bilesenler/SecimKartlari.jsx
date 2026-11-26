// TÜM SEÇİMLER: iki görünüm
//  - "kart"  (varsayılan): oylaması süren en kalabalık seçim üstte büyük pano, diğerleri kart
//  - "liste": zengin satırlar (solda tarih kutusu, ortada katılım, sağda geri sayım)
// Ziyaretçinin seçtiği görünüm tarayıcıda hatırlanır.

import { ArrowRight, LayoutGrid, List, Star } from "lucide-react";
import { Link } from "react-router";
import { GecisLink } from "./GecisLink.jsx";
import { useSaniye, KayanRakam } from "./Canli.jsx";
import { AsamaRozeti, GizliRozet } from "./Ortak.jsx";
import { katilimHesapla } from "../veri/kaynak.js";
import { sayi } from "../yardimcilar/bicim.js";
import OyGrafigiMini from "./OyGrafigiMini.jsx";

const RENKLER = ["var(--aksan-1)", "var(--aksan-2)", "var(--aksan-3)", "var(--aksan-4)"];
const renk = (secim) => (secim.asama === "hazirlik" ? "var(--amber)" : RENKLER[(secim.id - 1) % 4]);
const no = (id) => String(id).padStart(3, "0");

/** Kısa geri sayım: "1 gün 02:10:44" ya da "23:41:09" (siyah kutucuklarla). */
function KisaSayac({ hedef }) {
  const simdi = useSaniye();
  const kalan = Math.max(0, hedef - simdi);
  const gun = Math.floor(kalan / 86400);
  const parcalar = [Math.floor((kalan % 86400) / 3600), Math.floor((kalan % 3600) / 60), kalan % 60].map((v) =>
    String(v).padStart(2, "0"),
  );
  return (
    <span className="kisa-sayac" role="timer">
      {gun > 0 && <span className="kisa-sayac-gun">{gun} gün</span>}
      {parcalar.map((p, i) => (
        <span key={i} className="kisa-sayac-parca">
          {i > 0 && <b>:</b>}
          <span className="kisa-sayac-hane"><KayanRakam metin={p} /></span>
        </span>
      ))}
    </span>
  );
}

/** Aşamaya göre zaman bilgisi: [etiket, hedef zaman] ya da [etiket, null]. */
function zaman(secim) {
  if (secim.asama === "oylama") return ["Bitmesine", secim.bitis];
  if (secim.asama === "hazirlik") return ["Başlamasına", secim.baslangic];
  if (secim.asama === "acilis") return ["Zarf açmanın bitmesine", secim.acmaBitis];
  if (secim.asama === "bitti") return ["Oylama bitti", null];
  return ["İptal edildi", null];
}

const pusulaAdlari = (secim) =>
  secim.pusulalar
    .map((p) => p.baslik)
    .filter(Boolean)
    .join(" · ");

function KatilimCubugu({ secim }) {
  const k = katilimHesapla(secim);
  if (!k || secim.asama === "hazirlik") return null;
  return (
    <div className="kart-katilim">
      <div className="kart-katilim-ust etiket-mono">
        <span>Katılım</span>
        <strong>%{(k.oran * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</strong>
      </div>
      <div className="cubuk-zemin">
        <div className="cubuk-dolu" style={{ width: `${k.oran * 100}%`, background: renk(secim) }} />
      </div>
    </div>
  );
}

function Eylemler({ secim, bekleyen }) {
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
    </div>
  );
}

function Olcu({ secim }) {
  return (
    <div className="kart-olcu">
      <span>{secim.bolgeler.length} bölge</span>
      <span>{secim.pusulalar.length} pusula</span>
      <span>{sayi(secim.toplamSecmen)} seçmen</span>
    </div>
  );
}

// ---------------------------------------------------------------------------

/** Öne çıkan seçim: büyük pano, geri sayım ve katılım halkası. */
export function OneCikanSecim({ secim, yonetici, gecisAdi = true }) {
  const k = katilimHesapla(secim);
  const [etiket, hedef] = zaman(secim);
  const r = 46;
  const cevre = 2 * Math.PI * r;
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
        {pusulaAdlari(secim) && <div className="etiket-mono soluk one-cikan-pusulalar">{pusulaAdlari(secim)}</div>}
        <Olcu secim={secim} />
        <Eylemler secim={secim} />
      </div>
      <div className="one-cikan-sag">
        <div>
          <div className="etiket-mono soluk">{etiket}</div>
          {hedef && (
            <div className="one-cikan-sayac">
              <KisaSayac hedef={hedef} />
            </div>
          )}
        </div>
        {k && (
          <div className="one-cikan-halka">
            <svg viewBox="0 0 110 110" aria-hidden="true">
              <circle cx="55" cy="55" r={r} className="halka-zemin" />
              <circle
                cx="55"
                cy="55"
                r={r}
                className="halka-dolu"
                strokeDasharray={cevre}
                strokeDashoffset={cevre * (1 - k.oran)}
                transform="rotate(-90 55 55)"
              />
            </svg>
            <div>
              <div className="one-cikan-yuzde">%{(k.oran * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</div>
              <div className="etiket-mono soluk">
                katılım · {sayi(k.oyKullanan)}/{sayi(secim.toplamSecmen)} seçmen
              </div>
            </div>
          </div>
        )}
        <OyGrafigiMini secim={secim} />
      </div>
    </article>
  );
}

/** Kart görünümündeki tek seçim. */
/**
 * Kart görünümündeki tek seçim.
 * bekleyen verilirse (cüzdana göre oy verilmemiş pusula sayısı) kartta rozet olarak gösterilir.
 */
export function SecimKarti({ secim, yonetici, sira, bekleyen, gecisAdi = false }) {
  const [etiket, hedef] = zaman(secim);
  return (
    <article className="secim-karti kart-tabani" style={{ "--sira": sira, "--renk": renk(secim) }}>
      <div className="secim-karti-serit" />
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
        {bekleyen != null && (
          <span className={`rozet ${bekleyen > 0 ? "rozet-oylama" : "rozet-durum-iyi"} kart-bekleyen`}>
            {bekleyen > 0 ? `${bekleyen} pusula sizi bekliyor` : "Tüm oylarınızı kullandınız"}
          </span>
        )}
        <div>
          <div className="etiket-mono soluk">{etiket}</div>
          {hedef && (
            <div className="secim-karti-sayac">
              <KisaSayac hedef={hedef} />
            </div>
          )}
        </div>
        <KatilimCubugu secim={secim} />
        <OyGrafigiMini secim={secim} />
        <Olcu secim={secim} />
        <Eylemler secim={secim} bekleyen={bekleyen} />
      </div>
    </article>
  );
}

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

/** Liste görünümündeki zengin satır. */
export function SecimSatiriZengin({ secim, yonetici, sira, gecisAdi = true }) {
  const [etiket, hedef] = zaman(secim);
  const tarih = new Date((secim.asama === "hazirlik" ? secim.baslangic : secim.bitis) * 1000);
  return (
    <article className="zengin-satir kart-tabani" style={{ "--sira": sira, "--renk": renk(secim) }}>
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
        {pusulaAdlari(secim) && <div className="etiket-mono soluk zengin-pusulalar">{pusulaAdlari(secim)}</div>}
        <div className="zengin-alt">
          <KatilimCubugu secim={secim} />
          <span className="etiket-mono soluk">
            {secim.bolgeler.length} bölge · {secim.pusulalar.length} pusula · {sayi(secim.toplamSecmen)} seçmen
          </span>
        </div>
      </div>
      <div className="zengin-sag">
        <div className="etiket-mono soluk">{etiket}</div>
        {hedef && <KisaSayac hedef={hedef} />}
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
