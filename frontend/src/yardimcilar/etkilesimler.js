// KÜÇÜK ETKİLEŞİMLER (tüm sitede geçerli)
// 1) Düğmelere tıklayınca tıklanan noktadan yayılan dalga
// 2) Kartların içinde fareyi takip eden hafif kırmızı parıltı
// 3) Sayfayı kaydırdıkça ekrana giren bölümlerin yumuşakça belirmesi
// 4) Uzun sayfalarda sağ altta "yukarı çık" düğmesi
// Bilgisayarında "hareketi azalt" ayarı açık olanlarda 1–3 çalışmaz.

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// ---- 1) Basma dalgası ----
function dalgaKur() {
  document.addEventListener("pointerdown", (e) => {
    const dugme = e.target.closest?.(".dugme");
    if (!dugme || dugme.disabled || hareketAzalt()) return;
    const r = dugme.getBoundingClientRect();
    const boy = Math.max(r.width, r.height) * 2.2;
    const dalga = document.createElement("span");
    dalga.className = "dalga";
    dalga.style.cssText = `width:${boy}px;height:${boy}px;left:${e.clientX - r.left - boy / 2}px;top:${e.clientY - r.top - boy / 2}px`;
    dugme.appendChild(dalga);
    dalga.addEventListener("animationend", () => dalga.remove());
  });
}

// ---- 2) Kartlarda fareyi takip eden ışık ----
const ISIKLI_KARTLAR = [
  ".secim-satiri", ".canli-sayi", ".ozet-sayi", ".pusula-ozet", ".katilim-ozeti", ".blok-seridi",
  ".kart-tabani", ".secim-karti", ".one-cikan", ".zengin-satir", ".ozellik:not(.genis)", ".nc-sema", ".nc-rol",
  ".nc-soru", ".sablon-karti", ".oy-turu-kart", ".indir-karti", ".zarf-satiri", ".oy-akisi-satir", ".kart",
  ".sonuc-blok", ".guven-hucre", ".alt-kart", ".onizleme", ".kodla-ac", ".makbuz", ".bilgi-kutusu",
].join(", ");
function kartIsigiKur() {
  document.addEventListener("pointermove", (e) => {
    const kart = e.target.closest?.(ISIKLI_KARTLAR);
    if (!kart) return;
    const r = kart.getBoundingClientRect();
    kart.style.setProperty("--fx", `${e.clientX - r.left}px`);
    kart.style.setProperty("--fy", `${e.clientY - r.top}px`);
  });
}

// ---- 3) Kaydırınca belirme ----
const BELIREN = ".bolum, .kart, .nasil-adim, .pusula, .tablo-kabi, .katilim-ozeti, .blok-seridi";
function belirmeKur() {
  if (!("IntersectionObserver" in window)) return;
  const gozcu = new IntersectionObserver(
    (girisler) =>
      girisler.forEach((g) => {
        if (g.isIntersecting) {
          g.target.classList.add("gorundu");
          gozcu.unobserve(g.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  const tara = () => {
    if (hareketAzalt()) return;
    document.querySelectorAll(BELIREN).forEach((el) => {
      if (el.dataset.belirme) return;
      el.dataset.belirme = "1";
      // Zaten ekranda olanlar beklemeden görünür (sayfa açılışında titremesin)
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("belirecek");
      gozcu.observe(el);
    });
  };
  new MutationObserver(tara).observe(document.getElementById("kok"), { childList: true, subtree: true });
  tara();
}

// ---- 4) Yukarı çık düğmesi ----
function yukariDugmesiKur() {
  const d = document.createElement("button");
  d.className = "yukari-dugmesi";
  d.type = "button";
  d.setAttribute("aria-label", "Sayfanın başına dön");
  d.innerHTML = '<svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';
  d.addEventListener("click", () => window.scrollTo({ top: 0, behavior: hareketAzalt() ? "auto" : "smooth" }));
  document.body.appendChild(d);
  const guncelle = () => d.classList.toggle("gorunur", window.scrollY > window.innerHeight * 0.9);
  window.addEventListener("scroll", guncelle, { passive: true });
  guncelle();
}

// ---- 5) Kaydırınca: menü incelir, üstte okuma çizgisi; başlık çizgileri ekrana girince çizilir ----
function kaydirmaKur() {
  const kok = document.documentElement;
  let kare = 0;
  const guncelle = () => {
    kare = 0;
    const toplam = kok.scrollHeight - kok.clientHeight;
    kok.style.setProperty("--okuma", toplam > 0 ? String(Math.min(1, window.scrollY / toplam)) : "0");
    document.body.classList.toggle("kaydirildi", window.scrollY > 24);
  };
  window.addEventListener("scroll", () => kare || (kare = requestAnimationFrame(guncelle)), { passive: true });
  window.addEventListener("resize", guncelle);
  guncelle();

  if (!("IntersectionObserver" in window)) return;
  const gozcu = new IntersectionObserver(
    (girisler) =>
      girisler.forEach((g) => {
        if (g.isIntersecting) {
          g.target.classList.add("cizildi");
          gozcu.unobserve(g.target);
        }
      }),
    { rootMargin: "0px 0px -10% 0px" },
  );
  const tara = () =>
    document.querySelectorAll(".bolum-cizgili:not([data-cizgi])").forEach((el) => {
      el.dataset.cizgi = "1";
      gozcu.observe(el);
    });
  new MutationObserver(tara).observe(document.getElementById("kok"), { childList: true, subtree: true });
  tara();
}

export function etkilesimleriKur() {
  kaydirmaKur();
  dalgaKur();
  kartIsigiKur();
  belirmeKur();
  yukariDugmesiKur();
}
