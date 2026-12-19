// Belirli bir seçime ait tüm sayfaların ortak çerçevesi:
// seçimi yükler, başlığı ve sekmeleri gösterir, içeriği sayfaya bırakır.
//
// Kullanım:
//   <SecimSayfasi>{(secim) => <div>…sayfanın içeriği…</div>}</SecimSayfasi>

import { Maximize2, QrCode } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import YeniOyBildirimi from "./YeniOyBildirimi.jsx";
import { NavLink, useParams, Link, useLocation } from "react-router";
import { secimGetir, simdikiZaman } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { AsamaRozeti, Adres, Yukleniyor, HataKutusu, GizliRozet } from "./Ortak.jsx";
import { sureMetni, tarihSaat } from "../yardimcilar/bicim.js";
import { GeriSayim, ZamanCizelgesi } from "./Canli.jsx";
import KayanHap from "./KayanHap.jsx";
import SecimAfisi from "./SecimAfisi.jsx";
import TakvimeEkle from "./TakvimeEkle.jsx";
import BuyukEkran from "./BuyukEkran.jsx";

/** Aşamaya göre öne çıkan zaman bilgisi: [etiket, değer]. */
function zamanBilgisi(secim) {
  const simdi = simdikiZaman();
  switch (secim.asama) {
    case "hazirlik":
      return ["Başlamasına", sureMetni(secim.baslangic - simdi)];
    case "oylama":
      return ["Bitmesine", sureMetni(secim.bitis - simdi)];
    case "acilis":
      return ["Zarf açmanın bitmesine", sureMetni(secim.acmaBitis - simdi)];
    case "bitti":
      return ["Bitti", `${sureMetni(simdi - (secim.gizli ? secim.acmaBitis : secim.bitis))} önce`];
    default:
      return ["Durum", "İptal edildi"];
  }
}

// Son okunan seçimler: sekmeler arasında geçerken sayfa bunu hemen gösterir, tazesini arka planda okur
const sonOkunan = new Map();

// Seçim sekmelerinin kodu: sayfa açılınca arka planda indirilir, sekmeye basınca beklemeden açılır
const sekmeKodlari = () =>
  Promise.all([
    import("../sayfalar/SecimDetay.jsx"),
    import("../sayfalar/OyVer.jsx"),
    import("../sayfalar/Sonuclar.jsx"),
    import("../sayfalar/SeffaflikPaneli.jsx"),
    import("../sayfalar/GorevliPaneli.jsx"),
  ]).catch(() => {});

/**
 * Sekmeye basılınca sekme çubuğunun ekrandaki yeri burada saklanır.
 * Her sekme ayrı bir sayfa olduğu için üst bölüm yeniden kurulur; bu sırada sayfa bir an
 * kısalıp tarayıcı en üste atlayabilir. Yeni sekme açılınca çubuk tam bu yere geri getirilir.
 */
let bekleyenKonum = null;

/**
 * Sekme değişirken sayfa yüksekliğini kısa süre sabitler ve çubuğun yerini kaydeder:
 * okuyucu bulunduğu yerde kalsın.
 */
function yerindeKal(e) {
  const cubuk = e?.currentTarget?.closest?.(".sekmeler");
  if (cubuk) bekleyenKonum = { ust: cubuk.getBoundingClientRect().top, zaman: Date.now() };
  const ana = document.querySelector("main");
  if (!ana) return;
  ana.style.minHeight = `${ana.offsetHeight}px`;
  clearTimeout(yerindeKal.z);
  yerindeKal.z = setTimeout(() => (ana.style.minHeight = ""), 1500);
}

/** Yeni açılan sekmede, sekme çubuğunu tıklandığı andaki ekran konumuna getirir. */
function useSekmeKonumu(sekmeRef, pathname, hazir) {
  useLayoutEffect(() => {
    if (!hazir || !bekleyenKonum) return;
    if (Date.now() - bekleyenKonum.zaman > 5000) {
      bekleyenKonum = null;
      return;
    }
    const { ust } = bekleyenKonum;
    bekleyenKonum = null;
    const yerlestir = () => {
      const cubuk = sekmeRef.current;
      if (!cubuk) return;
      const fark = cubuk.getBoundingClientRect().top - ust;
      if (Math.abs(fark) > 1) window.scrollTo({ top: window.scrollY + fark, behavior: "instant" });
    };
    yerlestir();
    // İçerik ilk karede tam oturmamış olabilir: kısa bir süre sonra bir kez daha düzelt
    const kare = requestAnimationFrame(yerlestir);
    const z = setTimeout(yerlestir, 150);
    return () => {
      cancelAnimationFrame(kare);
      clearTimeout(z);
    };
  }, [sekmeRef, pathname, hazir]);
}

export default function SecimSayfasi({ children }) {
  const { secimId } = useParams();
  const sekmeRef = useRef(null);
  const [afisAcik, setAfisAcik] = useState(false);
  const { pathname } = useLocation();
  const [yenilemeSayaci, setYenilemeSayaci] = useState(0);
  // 8 saniyede bir arka planda yenilenir (yeni oylar, aşama değişimi)
  const { veri: secim, yukleniyor, hata } = useVeri(
    () => secimGetir(secimId).then((s) => (sonOkunan.set(secimId, s), s)),
    [secimId, yenilemeSayaci],
    8000,
    sonOkunan.get(secimId) ?? null,
  );
  useEffect(() => {
    const z = setTimeout(sekmeKodlari, 600);
    return () => clearTimeout(z);
  }, []);
  useSekmeKonumu(sekmeRef, pathname, Boolean(secim));
  // Sayfalar bir işlemden sonra seçimi zincirden yeniden okumak için bunu çağırır
  const yenile = () => setYenilemeSayaci((s) => s + 1);
  const [buyukEkran, setBuyukEkran] = useState(false);
  const buyukEkraniKapat = useCallback(() => setBuyukEkran(false), []);
  // Tarayıcı sekmesindeki başlık: "2028 Genel Seçimi · Sonuçlar — AçıkSandık"
  useEffect(() => {
    if (!secim) {
      // Böyle bir seçim yoksa (ya da okunamadıysa) sekmede eski sayfanın başlığı kalmasın
      if (!yukleniyor) document.title = `${hata ? "Seçim yüklenemedi" : "Seçim bulunamadı"} — AçıkSandık`;
      return;
    }
    const sekme = { "oy-ver": "Oy ver", sonuclar: "Sonuçlar", seffaflik: "Şeffaflık paneli", gorevli: "Görevli paneli" }[
      pathname.split("/")[3]
    ];
    document.title = `${secim.ad}${sekme ? ` · ${sekme}` : ""} — AçıkSandık`;
  }, [secim, pathname, yukleniyor, hata]);

  if (yukleniyor && !secim) return <Yukleniyor />;
  if (hata) return <HataKutusu>Seçim yüklenemedi: {hata.message}</HataKutusu>;
  if (!secim)
    return (
      <HataKutusu>
        Bu numarada bir seçim yok. <Link to="/">Seçimlere dönün.</Link>
      </HataKutusu>
    );

  const yol = `/secim/${secim.id}`;
  const [zamanEtiketi, zamanDegeri] = zamanBilgisi(secim);
  return (
    <>
      <div className="secim-basligi">
        <div className="secim-basligi-ust">
          <span className="soluk">Seçim {String(secim.id).padStart(3, "0")}</span>
          <AsamaRozeti asama={secim.asama} />
          {secim.gizli && <GizliRozet />}
          {secim.asama !== "iptal" && (
            <span className="secim-basligi-eylemler">
              <TakvimeEkle secim={secim} />
              <button type="button" className="afis-dugmesi" onClick={() => setBuyukEkran(true)}>
                <Maximize2 className="ikon" aria-hidden="true" /> Büyük ekran
              </button>
              {(secim.asama === "hazirlik" || secim.asama === "oylama") && (
                <button type="button" className="afis-dugmesi" onClick={() => setAfisAcik(true)}>
                  <QrCode className="ikon" aria-hidden="true" /> Afiş ve QR kodu
                </button>
              )}
            </span>
          )}
        </div>
        {buyukEkran && <BuyukEkran secim={secim} kapat={buyukEkraniKapat} />}
        {afisAcik && <SecimAfisi secim={secim} kapat={() => setAfisAcik(false)} />}
        <h1 style={{ viewTransitionName: `secim-ad-${secim.id}` }}>{secim.ad}</h1>
        <div className="secim-canli">
          {secim.asama === "hazirlik" || secim.asama === "oylama" || secim.asama === "acilis" ? (
            <GeriSayim
              hedef={{ hazirlik: secim.baslangic, oylama: secim.bitis, acilis: secim.acmaBitis }[secim.asama]}
              etiket={{ hazirlik: "Oylamanın başlamasına", oylama: "Oylamanın bitmesine", acilis: "Zarf açmanın bitmesine" }[secim.asama]}
            />
          ) : (
            <div className="geri-sayim">
              <div className="etiket-mono geri-sayim-etiket">{zamanEtiketi}</div>
              <div className="geri-sayim-metin">{zamanDegeri}</div>
            </div>
          )}
          <ZamanCizelgesi
            baslangic={secim.baslangic}
            bitis={secim.bitis}
            asama={secim.asama}
            basEtiket={tarihSaat(secim.baslangic)}
            bitEtiket={tarihSaat(secim.bitis)}
          />
          <dl className="secim-mini-meta">
            <div>
              <dt className="etiket-mono">Yönetici</dt>
              <dd>
                <Adres adres={secim.yonetici} />
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {secim.bolgeler.some((b) => b.listeTutarli === false) && (
        <div className="bilgi-kutusu hata liste-tutarsiz" role="alert">
          <strong>Uyarı: seçmen listesi doğrulanamadı.</strong>{" "}
          {secim.bolgeler
            .filter((b) => b.listeTutarli === false)
            .map((b) => b.ad)
            .join(", ")}{" "}
          bölgesinde zincirdeki seçmen notları, sözleşmedeki seçmen kayıtlarıyla uyuşmuyor. Sözleşme bunun olmasına izin
          vermemeli; bir hata olabilir. Bu bölgenin sonuçlarına güvenmeden önce{" "}
          <Link to={`${yol}/seffaflik`}>Şeffaflık panelini</Link> inceleyin.
        </div>
      )}

      <nav ref={sekmeRef} className="sekmeler" aria-label="Seçim sayfaları">
        <NavLink to={yol} end onClick={yerindeKal}>Genel bakış</NavLink>
        <NavLink to={`${yol}/oy-ver`} onClick={yerindeKal}>Oy ver</NavLink>
        <NavLink to={`${yol}/sonuclar`} onClick={yerindeKal}>Sonuçlar</NavLink>
        <NavLink to={`${yol}/seffaflik`} onClick={yerindeKal}>Şeffaflık paneli</NavLink>
        <NavLink to={`${yol}/gorevli`} onClick={yerindeKal}>Görevli paneli</NavLink>
        <KayanHap ad="secim-sekmeleri" kapRef={sekmeRef} />
      </nav>

      <div key={pathname} className="sekme-gecisi">
        {children(secim, yenile)}
      </div>
      <YeniOyBildirimi />
    </>
  );
}
