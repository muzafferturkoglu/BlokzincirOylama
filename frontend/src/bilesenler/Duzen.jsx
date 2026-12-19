// Tüm sayfaların ortak düzeni: üst menü, sayfa içeriği ve alt bilgi.

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { Moon, Sun, SunMoon } from "lucide-react";
import { kayitliTema, temayiUygula, TEMALAR } from "../yardimcilar/tema.js";

const TEMA_ADLARI = { otomatik: "Otomatik", gunduz: "Gündüz", gece: "Gece" };

/** Tema düğmesi: her tıklamada Otomatik → Gündüz → Gece → Otomatik… */
function TemaDugmesi() {
  const [tema, setTema] = useState(kayitliTema);
  // Güvence: kayıtlı tema sayfaya uygulanmış olsun (düğmenin yazısıyla renkler hep tutarlı kalsın)
  useEffect(() => {
    const kok = document.documentElement;
    if (tema === "otomatik") kok.removeAttribute("data-tema");
    else kok.setAttribute("data-tema", tema);
  }, [tema]);
  const sonraki = TEMALAR[(TEMALAR.indexOf(tema) + 1) % TEMALAR.length];
  const degistir = () => {
    temayiUygula(sonraki);
    setTema(sonraki);
  };
  return (
    <button
      type="button"
      className="tema-dugmesi"
      onClick={degistir}
      title={`Tema: ${TEMA_ADLARI[tema]} (tıklayınca: ${TEMA_ADLARI[sonraki]})`}
      aria-label={`Tema: ${TEMA_ADLARI[tema]}. ${TEMA_ADLARI[sonraki]} temasına geçmek için tıklayın.`}
    >
      {tema === "gece" ? <Moon className="ikon" aria-hidden="true" /> : tema === "gunduz" ? <Sun className="ikon" aria-hidden="true" /> : <SunMoon className="ikon" aria-hidden="true" />}
    </button>
  );
}
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { kisaAdres, avatarStili } from "../yardimcilar/bicim.js";
import ZincirDurumu, { BaglantiUyarisi } from "./ZincirDurumu.jsx";
import AltBilgi from "./AltBilgi.jsx";
import Logo from "./Logo.jsx";
import HataSiniri from "./HataSiniri.jsx";
import KayanHap from "./KayanHap.jsx";
import { GecisNavLink } from "./GecisLink.jsx";

/** Üst menüdeki cüzdan düğmesi: duruma göre bağla / ağı değiştir / bağlı adres. */
function CuzdanDugmesi() {
  const { cuzdanVar, adres, agDogru, bekleniyor, bagla, agiDegistir } = useCuzdan();
  if (!cuzdanVar)
    return (
      <a className="dugme dugme-ikincil" href="https://metamask.io/download/" target="_blank" rel="noreferrer">
        MetaMask kur
      </a>
    );
  if (!adres)
    return (
      <button className="dugme" onClick={bagla} disabled={bekleniyor}>
        {bekleniyor ? "Bağlanıyor…" : "Cüzdan bağla"}
      </button>
    );
  if (!agDogru)
    return (
      <button className="dugme dugme-tehlike" onClick={agiDegistir} title="Cüzdan başka bir ağda">
        Demo ağına geç
      </button>
    );
  return (
    <Link to="/cuzdanim" className="cuzdan-rozeti" title={`${adres} · Cüzdanım`}>
      <span
        className="cuzdan-avatar"
        aria-hidden="true"
        style={avatarStili(adres)}
      />
      {kisaAdres(adres)}
    </Link>
  );
}

/** Logo: tek bir kırmızı kare (sandık / oy) + kelime işareti. */
/** Cüzdan bağlanırken bir hata olursa menünün altında gösterilir. */
function CuzdanHatasi() {
  const { hata } = useCuzdan();
  if (!hata) return null;
  return (
    <div className="kapsayici" style={{ paddingTop: 16 }}>
      <div className="bilgi-kutusu hata">{hata}</div>
    </div>
  );
}

/** Sayfa yüklenirken menünün altında soldan sağa dolan ince kırmızı çizgi. */
function YuklemeCizgisi() {
  return <div className="yukleme-cizgisi" role="progressbar" aria-label="Sayfa yükleniyor" />;
}

/** Geçiş anahtarı: seçim sayfalarında sekme değişince tüm sayfa değil yalnızca içerik geçiş yapar. */
function gecisAnahtari(yol) {
  const m = yol.match(/^\/secim\/(\d+)/);
  return m ? `/secim/${m[1]}` : yol;
}

/** Menü bağlantısının adı: menü sığmadığında (yalnızca o zaman) kısa adı gösterilir. */
function MenuAdi({ uzun, kisa }) {
  return (
    <>
      <span className="menu-uzun">{uzun}</span>
      <span className="menu-kisa">{kisa}</span>
    </>
  );
}

/**
 * Menü tam adlarla sığmıyorsa (dar telefonlar) "kisa-adlar" sınıfını ekler; sığıyorsa kaldırır.
 * Her ölçümde önce tam adlar denenir: yer açılınca (ekran döndürülünce, pencere büyüyünce) tam adlara
 * geri dönülür. Ölçüm ekrana çizilmeden önce yapıldığından titreme olmaz.
 */
function useMenuSigdir(menuRef, pathname) {
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const olc = () => {
      const onceKisa = menu.classList.contains("kisa-adlar");
      menu.classList.remove("kisa-adlar");
      // Yalnızca bağlantılar ölçülür (menüdeki kayan hap hesaba katılmaz): son bağlantının sağ kenarı sığıyor mu?
      const linkler = menu.querySelectorAll("a");
      const son = linkler[linkler.length - 1];
      const gereken = son ? son.offsetLeft + son.offsetWidth + parseFloat(getComputedStyle(menu).paddingRight || 0) : 0;
      const kisa = gereken > menu.clientWidth + 1;
      menu.classList.toggle("kisa-adlar", kisa);
      // Adlar değiştiyse bağlantıların yeri de değişti: kayan hap kendini yeniden hizalasın (KayanHap.jsx)
      if (kisa !== onceKisa) window.dispatchEvent(new Event("menu-adlari-degisti"));
    };
    olc();
    const gozcu = typeof ResizeObserver !== "undefined" ? new ResizeObserver(olc) : null;
    gozcu?.observe(menu);
    document.fonts?.ready.then(olc);
    return () => gozcu?.disconnect();
  }, [menuRef, pathname]);
}

// Başlığını kendisi koyan sayfalar: seçimin ve sandıklı seçimin sayfaları (numara geçersiz olsa da;
// o zaman "Seçim bulunamadı" yazarlar). Bunların dışındaki her adres burada "Sayfa bulunamadı" olur.
const SECIM_SAYFASI = /^\/(secim\/[^/]+(\/(oy-ver|sonuclar|seffaflik|gorevli))?|sandik\/[^/]+(\/tutanak)?)\/?$/;
const SABIT_BASLIKLAR = { "/": "Seçimler", "/secim/yeni": "Seçim oluştur", "/dogrula": "Oyumu doğrula", "/nasil-calisir": "Nasıl çalışır", "/cuzdanim": "Cüzdanım", "/sandik": "Sandık", "/sandik/yeni": "Sandıklı seçim kur" };

export default function Duzen() {
  const menuRef = useRef(null);
  const { pathname } = useLocation();
  const sayfaAnahtari = gecisAnahtari(pathname);
  useMenuSigdir(menuRef, pathname);
  // Başka bir sayfaya geçilince yeni sayfa en üstten açılır. Aynı seçimin sekmeleri arasında
  // (Genel bakış, Oy ver…) bu çalışmaz; orada okuyucu bulunduğu yerde kalır (SecimSayfasi).
  // Menü ve okuma çizgisi aynı karede "en üstte" hâline geçer; menünün boy değişimi o an
  // animasyonsuz yapılır ki büyürken içeriği aşağı itip sayfayı zıplatmasın.
  useLayoutEffect(() => {
    const kok = document.documentElement;
    kok.classList.add("sayfa-degisiyor");
    window.scrollTo({ top: 0, behavior: "instant" });
    kok.style.setProperty("--okuma", "0");
    document.body.classList.remove("kaydirildi");
    const kare = requestAnimationFrame(() => requestAnimationFrame(() => kok.classList.remove("sayfa-degisiyor")));
    return () => cancelAnimationFrame(kare);
  }, [sayfaAnahtari]);
  // Tarayıcı sekmesindeki başlık (seçim sayfalarınınkini SecimSayfasi, sandıklı seçiminkini SandikSecim ve
  // SandikTutanak koyar: sekmede seçimin adı görünür)
  useEffect(() => {
    if (!SABIT_BASLIKLAR[pathname] && SECIM_SAYFASI.test(pathname)) return;
    const baslik = SABIT_BASLIKLAR[pathname] ?? "Sayfa bulunamadı";
    document.title = `${baslik} — AçıkSandık`;
  }, [pathname]);
  return (
    <div className="sayfa-cercevesi">
      <header className="ust-menu">
        <div className="kapsayici ust-menu-ic">
          <Link to="/" className="logo">
            <Logo />
            <span>AçıkSandık</span>
          </Link>

          <nav ref={menuRef} className="menu-baglantilari" aria-label="Ana menü">
            <GecisNavLink to="/" end>Seçimler</GecisNavLink>
            <GecisNavLink to="/secim/yeni"><MenuAdi uzun="Seçim oluştur" kisa="Oluştur" /></GecisNavLink>
            <GecisNavLink to="/dogrula"><MenuAdi uzun="Oyumu doğrula" kisa="Doğrula" /></GecisNavLink>
            <GecisNavLink to="/nasil-calisir">Nasıl çalışır</GecisNavLink>
            <GecisNavLink to="/sandik">Sandık</GecisNavLink>
            <KayanHap kapRef={menuRef} />
          </nav>

          <div className="ust-menu-sag">
            <ZincirDurumu />
            <TemaDugmesi />
            <CuzdanDugmesi />
          </div>
        </div>
      </header>
      <CuzdanHatasi />
      <BaglantiUyarisi />

      <main className="kapsayici icerik">
        <div key={gecisAnahtari(pathname)} className="sayfa-gecisi">
          <HataSiniri key={gecisAnahtari(pathname)}>
            <Suspense fallback={<YuklemeCizgisi />}>
              <Outlet />
            </Suspense>
          </HataSiniri>
        </div>
      </main>

      <AltBilgi />
    </div>
  );
}
