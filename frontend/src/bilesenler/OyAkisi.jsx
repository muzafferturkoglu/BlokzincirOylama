// CANLI OY AKIŞI: seçimde son kullanılan oylar, yenisi geldikçe en üste kayarak eklenir.
// Seçmenleri etkilememek için hangi seçeneğe oy verildiği GÖSTERİLMEZ; yalnızca kim (kısaltılmış
// cüzdan), hangi bölge ve pusula, ne zaman. Her satırdan oyun makbuzu doğrulanabilir.

import { ArrowRight, Lock } from "lucide-react";
import { Link } from "react-router";
import { secimOylariniOku, secimZarflariniOku } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { useSaniye } from "./Canli.jsx";
import { kisaAdres } from "../yardimcilar/bicim.js";

function onceMetni(saniye) {
  if (saniye < 60) return `${Math.max(1, saniye)} sn önce`;
  if (saniye < 3600) return `${Math.floor(saniye / 60)} dk önce`;
  if (saniye < 86400) return `${Math.floor(saniye / 3600)} sa önce`;
  return `${Math.floor(saniye / 86400)} gün önce`;
}

export default function OyAkisi({ secim, adet = 8 }) {
  // Gizli seçimde oylama sürerken akışta zarflar görünür (seçim zaten kapalıdır)
  const zarfla = secim.gizli && secim.asama === "oylama";
  const { veri: oylar } = useVeri(
    () => (zarfla ? secimZarflariniOku : secimOylariniOku)(secim.id, { zamanlar: true }),
    [secim.id, zarfla],
    5000,
  );
  const simdi = useSaniye();
  // Başlamamış ya da iptal edilmiş (hiç başlamamış) seçimde gösterilecek oy yok
  if (!oylar || secim.asama === "hazirlik" || secim.asama === "iptal") return null;
  const canli = secim.asama === "oylama" || secim.asama === "acilis";
  const bosMetin =
    secim.asama === "oylama"
      ? "Henüz oy kullanılmadı. İlk oy geldiğinde burada görünecek."
      : secim.asama === "acilis"
        ? "Henüz açılan zarf yok. Açılan her zarf burada görünecek."
        : secim.gizli
          ? "Hiçbir zarf açılmadı; bu seçimde sayılan oy yok."
          : "Bu seçimde oy kullanılmadı.";

  const bolgeAdi = Object.fromEntries(secim.bolgeler.map((b) => [b.id, b.ad]));
  const pusulaAdi = Object.fromEntries(secim.pusulalar.map((p) => [p.id, p.baslik]));
  const son = oylar.slice(-adet).reverse();

  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>{canli ? "Canlı oy akışı" : "Oy akışı"}</h2>
        <span className="etiket-mono soluk">
          {canli && <span className="canli-nokta-kucuk" />} Toplam{" "}
          {oylar.length} {zarfla ? "zarf" : secim.gizli ? "açılan zarf" : "oy"}
          {zarfla ? " · zarfların içeriği görünmez" : " · her oyun seçimi zincirde herkese açık"}
        </span>
      </div>
      {son.length === 0 ? (
        <p className="soluk">{bosMetin}</p>
      ) : (
        <ol className="oy-akisi kart">
          {son.map((o) => (
            <li key={o.islemKodu + o.pusulaId} className="oy-akisi-satir">
              <span className="oy-akisi-simge" aria-hidden="true" />
              <span className="oy-akisi-kim">
                <code>{kisaAdres(o.secmen)}</code>
                <span className="soluk kucuk"> {zarfla ? "zarf attı" : secim.gizli ? "zarfını açtı" : "oy verdi"}</span>
              </span>
              <span className="oy-akisi-nerede">
                {pusulaAdi[o.pusulaId] ?? `Pusula ${o.pusulaId}`}
                <span className="soluk"> · {bolgeAdi[o.bolgeId] ?? `Bölge ${o.bolgeId}`}</span>
              </span>
              <span className="etiket-mono soluk oy-akisi-zaman">{onceMetni(simdi - o.zaman)}</span>
              {zarfla ? (
                <span className="etiket-mono soluk oy-akisi-zaman ikonlu"><Lock className="ikon" aria-hidden="true" /> kapalı</span>
              ) : (
                <Link to={`/dogrula?kod=${o.islemKodu}`} className="oy-akisi-baglanti" title="Bu oyun makbuzunu doğrula">
                  Doğrula <ArrowRight className="ikon" aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
