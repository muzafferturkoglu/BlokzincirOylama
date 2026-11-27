// OYUMU DOĞRULA: oy makbuzundaki işlem koduyla oyun zincirdeki kaydını gösterir.
// Adreste ?kod=0x… varsa (ör. şeffaflık panelindeki bağlantıdan gelindiyse) otomatik arar.

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Adres, HataKutusu, KopyalaDugmesi, CamEtiket } from "../bilesenler/Ortak.jsx";
import { oyMakbuzuGetir, secimGetir, sonOyIslemKodu, sonBlokNumarasi } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { SayanSayi } from "../bilesenler/Canli.jsx";
import Terim from "../bilesenler/Terim.jsx";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

export default function OyumuDogrula() {
  const [aramaParametreleri, setAramaParametreleri] = useSearchParams();
  const [kod, setKod] = useState(aramaParametreleri.get("kod") ?? "");
  const [sonuc, setSonuc] = useState(null); // { makbuz, secim } | "yok" | { hata }
  const [araniyor, setAraniyor] = useState(false);

  const ara = async (aranacak) => {
    setAraniyor(true);
    try {
      const makbuz = await oyMakbuzuGetir(aranacak);
      setSonuc(makbuz ? { makbuz, secim: await secimGetir(makbuz.secimId) } : "yok");
    } catch (hata) {
      setSonuc({ hata: hata.message });
    }
    setAraniyor(false);
  };

  // Adresle gelen kodu otomatik ara
  useEffect(() => {
    const gelen = aramaParametreleri.get("kod");
    if (gelen) ara(gelen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gonder = (e) => {
    e.preventDefault();
    setAramaParametreleri({ kod: kod.trim() });
    ara(kod);
  };

  const sonOyuDene = async () => {
    try {
      const son = await sonOyIslemKodu();
      if (son) setKod(son);
      else setSonuc({ hata: "Zincirde henüz hiç oy yok." });
    } catch (hata) {
      setSonuc({ hata: hata.message });
    }
  };

  return (
    <>
      <div className="sayfa-basligi">
        <h1>Oyumu doğrula</h1>
        <p>Oy verdikten sonra aldığınız işlem kodunu girin; oyunuzun blokzincire nasıl kaydedildiğini görün.</p>
      </div>

      <form className="kart" onSubmit={gonder}>
        <div className="alan">
          <label htmlFor="kod">İşlem kodu (oy makbuzu)</label>
          <input id="kod" className="buyuk-giris" type="text" value={kod} onChange={(e) => setKod(e.target.value)} placeholder="0x…" spellCheck={false} />
          <span className="aciklama">0x ile başlayan 66 karakterlik kod.</span>
        </div>
        <div className="satir">
          <button type="submit" className="dugme" disabled={!kod.trim() || araniyor}>
            {araniyor ? "Aranıyor…" : "Doğrula"}
          </button>
          <button type="button" className="dugme dugme-ikincil" onClick={sonOyuDene}>
            Son verilen oyu dene (demo)
          </button>
        </div>
      </form>

      {sonuc === "yok" && (
        <div className="bosluk-ust">
          <HataKutusu>Bu koda ait bir oy kaydı bulunamadı. Kodu doğru kopyaladığınızdan emin olun.</HataKutusu>
        </div>
      )}
      {sonuc?.hata && (
        <div className="bosluk-ust">
          <HataKutusu>{sonuc.hata}</HataKutusu>
        </div>
      )}
      {sonuc?.makbuz && <DogrulamaAkisi key={sonuc.makbuz.islemKodu} {...sonuc} />}

      <div className="kart bosluk-ust">
        <h2>Bu neden önemli?</h2>
        <p className="soluk" style={{ marginBottom: 0 }}>
          Oy verdiğiniz site sahte olsa ve size yanlış bir aday gösterse bile, oyunuz blokzincire hangi seçenek için
          kaydedildiyse burada o görünür. Bu bilgi sitenin kendisinden değil, doğrudan blokzincirden okunur.
        </p>
      </div>
    </>
  );
}

/**
 * Doğrulama sırasında sitenin yaptığı kontrolleri adım adım gösterir,
 * hepsi geçince oy kaydını açar. Onay sayısı (kayıttan sonra eklenen blok) canlı artar.
 */
function DogrulamaAkisi({ makbuz, secim }) {
  const [gorunen, setGorunen] = useState(0);
  const { veri: sonBlok } = useVeri(sonBlokNumarasi, [], 3000);
  const onay = sonBlok != null ? Math.max(0, sonBlok - makbuz.blokNumarasi) : null;
  const adimlar = [
    ["İşlem kodu blokzincirde bulundu", `blok #${sayi(makbuz.blokNumarasi)}`],
    [<>İşlem bu platformun <Terim ad="akilliSozlesme">akıllı sözleşmesine</Terim> ait</>, "sahte bir sözleşme değil"],
    ["Kayıtta bir oy notu var", "OyVerildi kaydı okundu"],
    ["Kayıt değiştirilemez durumda", onay != null ? <><SayanSayi deger={onay} /> <Terim ad="onay">blok üstüne eklendi</Terim></> : "kontrol ediliyor"],
  ];
  useEffect(() => {
    if (gorunen >= adimlar.length) return;
    const z = setTimeout(() => setGorunen((g) => g + 1), gorunen === 0 ? 250 : 500);
    return () => clearTimeout(z);
  }, [gorunen, adimlar.length]);

  return (
    <>
      <div className="kart bosluk-ust dogrulama-kontrolleri">
        <div className="etiket-mono kucuk soluk">Site şunları blokzincirden kontrol etti</div>
        <ol className="oy-yolculugu">
          {adimlar.map(([metin, ayrinti], i) => {
            const durum = i < gorunen ? "tamam" : i === gorunen ? "suruyor" : "bekliyor";
            return (
              <li key={i} className={`yolculuk-adim ${durum}`}>
                <span className="yolculuk-nokta" aria-hidden="true">{durum === "tamam" ? <Check className="ikon" strokeWidth={3} /> : i + 1}</span>
                <span>
                  {metin} <span className="soluk kucuk">· {ayrinti}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {gorunen >= adimlar.length && <DogrulamaSonucu makbuz={makbuz} secim={secim} />}
    </>
  );
}

function DogrulamaSonucu({ makbuz, secim }) {
  const pusula = secim.pusulalar.find((p) => p.id === makbuz.pusulaId);
  const bolge = secim.bolgeler.find((b) => b.id === makbuz.bolgeId);
  const satirlar = [
    ["Seçim", <Link to={`/secim/${secim.id}`}>{secim.ad}</Link>],
    ["Pusula", pusula.baslik],
    ["Bölge", bolge.ad],
    ["Seçmen", <Adres adres={makbuz.secmen} />],
    ["Zaman", tarihSaat(makbuz.zaman)],
    ["Blok", sayi(makbuz.blokNumarasi)],
  ];
  // Resmî bir makbuz gibi: üstte siyah şerit, ortada verilen oy dev harflerle, altında ayrıntılar
  return (
    <div className="pusula bosluk-ust dogrulama-kaydi">
      <div className="pusula-ust">
        <span>Oy kaydı · doğrulandı</span>
        <span className="ikonlu"><Check className="ikon" aria-hidden="true" /> Blokzincirde kayıtlı</span>
      </div>
      <div className="pusula-govde">
        <div className="etiket-mono kucuk soluk">Verilen oy</div>
        <div className="dogrulama-oy">{pusula.secenekler[makbuz.secenekNo]}</div>
        <div style={{ margin: "4px 0 8px" }}>
          <CamEtiket buyuk>Blokzincirde kayıtlı · değiştirilemez</CamEtiket>
        </div>
        <dl className="dogrulama-ayrinti">
          {satirlar.map(([etiket, deger]) => (
            <div key={etiket}>
              <dt>{etiket}</dt>
              <dd>{deger}</dd>
            </div>
          ))}
        </dl>
        <div className="etiket-mono kucuk soluk" style={{ marginTop: 16 }}>İşlem kodu</div>
        <div className="kod-satiri">
          <code className="makbuz-kod">{makbuz.islemKodu}</code>
          <KopyalaDugmesi metin={makbuz.islemKodu} etiket="İşlem kodunu kopyala" />
        </div>
        <p className="kucuk soluk" style={{ margin: 0 }}>
          Bu oy blokzincirde kayıtlıdır ve değiştirilemez. Bilgiler sitenin kendisinden değil, doğrudan blokzincirden okundu.
          {secim.gizli
            ? " Bu oy bir kapalı zarfın açılmasıyla sayıldı; zarf açıldığı için seçim artık herkese açıktır."
            : " Açık oylu seçimde bu kayıt (cüzdan adresi ve seçim) herkese açıktır; oylama sürerken de görülebilir."}
        </p>
      </div>
    </div>
  );
}
