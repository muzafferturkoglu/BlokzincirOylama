// OYUMU DOĞRULA: oy makbuzundaki işlem koduyla oyun zincirdeki kaydını gösterir.
// Adreste ?kod=0x… varsa (ör. şeffaflık panelindeki bağlantıdan ya da makbuzdaki QR'dan gelindiyse)
// otomatik arar; adresteki kod değişirse (geri/ileri, yeni bağlantı) yeniden arar.
// Kapalı zarf atma işleminin kodu girilirse bunun bir zarf olduğu ve açılıp açılmadığı söylenir.

import { Check, Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Adres, HataKutusu, KopyalaDugmesi, CamEtiket } from "../bilesenler/Ortak.jsx";
import { islemKaydiGetir, ISLEM_KODU_BICIMI, secimGetir, sonOyIslemKodu, sonBlokNumarasi, zarfAcilisKodu } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { SayanSayi } from "../bilesenler/Canli.jsx";
import Terim from "../bilesenler/Terim.jsx";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

const NEDENLER = {
  bulunamadi: "Bu işlem kodu blokzincirde bulunamadı. Kodu doğru ve eksiksiz kopyaladığınızdan emin olun.",
  beklemede: "Bu işlem gönderilmiş ama henüz bloğa eklenmemiş. Birkaç saniye sonra yeniden deneyin.",
  basarisiz: "Bu işlem blokzincirde geri çevrilmiş (bir sözleşme kuralına takılmış); hiçbir oy kaydedilmedi.",
  baskaSozlesme: "Bu işlem AçıkSandık sözleşmesine ait değil; bir oy kaydı olamaz.",
  oyDegil: "Bu işlem AçıkSandık sözleşmesine ait ama bir oy değil (ör. seçim kurulumu ya da seçmen listesi yükleme).",
};

/** Kutuya yazılan kodu kontrol eder; sorun varsa açıklamasını döndürür. */
function kodSorunu(kod) {
  if (!kod) return "Önce oy makbuzunuzdaki işlem kodunu girin.";
  if (!ISLEM_KODU_BICIMI.test(kod)) {
    const ek = /^0x/i.test(kod) ? "" : " ve 0x ile başlamıyor";
    return `İşlem kodu “0x” ile başlayan 66 karakterlik bir koddur (0–9 ve a–f). Girilen kod ${kod.length} karakter${ek}.`;
  }
  return null;
}

export default function OyumuDogrula() {
  const [aramaParametreleri, setAramaParametreleri] = useSearchParams();
  const adrestekiKod = (aramaParametreleri.get("kod") ?? "").trim();
  const [kod, setKod] = useState(adrestekiKod);
  const [sonuc, setSonuc] = useState(null); // { kayit, secim } | { mesaj }
  const [araniyor, setAraniyor] = useState(false);
  const aramaNo = useRef(0); // eski bir aramanın sonucu yenisinin üstüne yazılmasın

  const ara = async (aranacak) => {
    const no = ++aramaNo.current;
    const temiz = aranacak.trim();
    const sorun = kodSorunu(temiz);
    if (sorun) {
      setSonuc({ mesaj: sorun });
      setAraniyor(false);
      return;
    }
    setSonuc(null);
    setAraniyor(true);
    try {
      const kayit = await islemKaydiGetir(temiz);
      const yeni = kayit.tur === "yok" ? { mesaj: NEDENLER[kayit.neden] } : { kayit, secim: await secimGetir(kayit.secimId) };
      if (no === aramaNo.current) setSonuc(yeni);
    } catch (hata) {
      if (no === aramaNo.current) setSonuc({ mesaj: hata.message });
    }
    if (no === aramaNo.current) setAraniyor(false);
  };

  // Adresteki ?kod= değişince (ilk açılış, geri/ileri, bağlantı ya da QR ile gelme) kutuyu güncelle ve ara
  useEffect(() => {
    setKod(adrestekiKod);
    if (adrestekiKod) ara(adrestekiKod);
    else {
      aramaNo.current++;
      setSonuc(null);
      setAraniyor(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adrestekiKod]);

  const aramayiBaslat = (aranacak) => {
    const temiz = aranacak.trim();
    // Geçerli bir kod adres çubuğuna yazılır (paylaşılabilir bağlantı); arama, adres değişince yapılır
    if (!kodSorunu(temiz) && temiz !== adrestekiKod) setAramaParametreleri({ kod: temiz });
    else ara(temiz);
  };

  const gonder = (e) => {
    e.preventDefault();
    aramayiBaslat(kod);
  };

  const sonOyuDene = async () => {
    try {
      const son = await sonOyIslemKodu();
      if (son) {
        setKod(son);
        aramayiBaslat(son);
      } else setSonuc({ mesaj: "Zincirde henüz hiç oy yok." });
    } catch (hata) {
      setSonuc({ mesaj: hata.message });
    }
  };

  return (
    <>
      <div className="sayfa-basligi">
        <h1>Oyumu doğrula</h1>
        <p>Oy verdikten sonra aldığınız işlem kodunu girin; oyunuzun blokzincire nasıl kaydedildiğini görün.</p>
      </div>

      <form className="kart" onSubmit={gonder} noValidate>
        <div className="alan">
          <label htmlFor="kod">İşlem kodu (oy makbuzu)</label>
          <input
            id="kod"
            className="buyuk-giris"
            type="text"
            value={kod}
            onChange={(e) => {
              setKod(e.target.value);
              setSonuc(null); // eski sonuç, yeni yazılan kodun sonucu gibi görünmesin
            }}
            placeholder="0x…"
            spellCheck={false}
            autoComplete="off"
          />
          <span className="aciklama">0x ile başlayan 66 karakterlik kod.</span>
        </div>
        <div className="satir">
          <button type="submit" className="dugme" disabled={araniyor}>
            {araniyor ? "Aranıyor…" : "Doğrula"}
          </button>
          <button type="button" className="dugme dugme-ikincil" onClick={sonOyuDene} disabled={araniyor}>
            Son verilen oyu dene (demo)
          </button>
        </div>
      </form>

      {sonuc?.mesaj && (
        <div className="bosluk-ust">
          <HataKutusu>{sonuc.mesaj}</HataKutusu>
        </div>
      )}
      {sonuc?.kayit?.tur === "oy" && <DogrulamaAkisi key={sonuc.kayit.islemKodu} makbuz={sonuc.kayit} secim={sonuc.secim} />}
      {sonuc?.kayit?.tur === "zarf" && <ZarfKaydi key={sonuc.kayit.islemKodu} zarf={sonuc.kayit} secim={sonuc.secim} />}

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

/** Kapalı zarf atma işlemi: seçim gizlidir; zarf açıldıysa açılış işleminin doğrulamasına bağlantı verilir. */
function ZarfKaydi({ zarf, secim }) {
  const pusula = secim.pusulalar.find((p) => p.id === zarf.pusulaId);
  const bolge = secim.bolgeler.find((b) => b.id === zarf.bolgeId);
  const { veri: acilisKodu } = useVeri(
    () => (zarf.acildi ? zarfAcilisKodu(zarf.pusulaId, zarf.secimId, zarf.secmen) : Promise.resolve(null)),
    [zarf.islemKodu],
  );
  const satirlar = [
    ["Seçim", <Link to={`/secim/${secim.id}`}>{secim.ad}</Link>],
    ["Pusula", pusula?.baslik ?? `#${zarf.pusulaId}`],
    ["Bölge", bolge?.ad ?? `#${zarf.bolgeId}`],
    ["Seçmen", <Adres adres={zarf.secmen} />],
    ["Zaman", tarihSaat(zarf.zaman)],
    ["Blok", sayi(zarf.blokNumarasi)],
    ["Zarf durumu", zarf.acildi ? "Açıldı · oy sayıldı" : "Henüz açılmadı · oy sayılmadı"],
  ];
  return (
    <div className="pusula bosluk-ust dogrulama-kaydi">
      <div className="pusula-ust">
        <span>Kapalı zarf kaydı</span>
        <span className="ikonlu">
          <Lock className="ikon" aria-hidden="true" /> Blokzincirde kayıtlı
        </span>
      </div>
      <div className="pusula-govde">
        <p style={{ marginTop: 0 }}>
          Bu kod bir <strong>kapalı zarf atma</strong> işlemine ait. Zarfın içindeki seçim zincirde görünmez; oy, zarf
          açıldığında ayrı bir işlemle sayılır.
        </p>
        <dl className="dogrulama-ayrinti">
          {satirlar.map(([etiket, deger]) => (
            <div key={etiket}>
              <dt>{etiket}</dt>
              <dd>{deger}</dd>
            </div>
          ))}
        </dl>
        {zarf.acildi && acilisKodu && (
          <p className="kucuk">
            Sayılan oyu görmek için zarfın <Link to={`/dogrula?kod=${acilisKodu}`}>açılış kaydını doğrulayın</Link>.
          </p>
        )}
        {!zarf.acildi && (
          <p className="kucuk soluk" style={{ marginBottom: 0 }}>
            Zarf, oylama bittikten sonra açma koduyla açılır. Açılmayan zarf sayılmaz.
          </p>
        )}
      </div>
    </div>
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
