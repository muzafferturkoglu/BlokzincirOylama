// SEÇİM OLUŞTUR: yeni seçim formu.
// Form, kuralları sözleşmeyle aynı şekilde önceden kontrol eder. "Oluştur"a basılınca
// seçim, bölgeler, görevliler ve pusulalar SIRAYLA blokzincire kaydedilir; her biri
// ayrı bir işlemdir ve cüzdanda ayrı ayrı onaylanır.

import { ArrowRight, Check, Circle, Eye, LoaderCircle, Lock, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SABLONLAR, demoSecmenMetinleri } from "../yardimcilar/sablonlar.js";
import { listeyiAyikla, PARCA } from "../yardimcilar/secmenListesi.js";
import SablonSecici from "../bilesenler/SablonSecici.jsx";
import { Link } from "react-router";
import { HataKutusu, CamEtiket, MetaMaskKur } from "../bilesenler/Ortak.jsx";
import { secimFormunuDogrula, secenekleriAyir, adresMi, EN_FAZLA_SECENEK, EN_GEC_TARIH } from "../yardimcilar/dogrulama.js";
import { secimGetir, simdikiZaman, zincirSaatiniOku } from "../veri/kaynak.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { bekleyenIslemVar, islemGonder, makbuzuOku, olaydanNumara } from "../veri/islem.js";
import { baglan } from "../veri/zincir.js";
import { kutuBicimi, saniyeye } from "../yardimcilar/zamanKutusu.js";
import { bilgiHatasi, hataMesaji, reddedildiMi } from "../yardimcilar/hataMesajlari.js";
import { tarihSaat, sureMetni } from "../yardimcilar/bicim.js";

const TUR_NO = { aday: 0, referandum: 1 }; // sözleşmedeki PusulaTuru sırası

// Kurulumun her adımı ayrı bir işlemdir ve cüzdanda ayrı onay ister. Sözleşme, oylama başladıktan
// sonra hiçbir kurulum adımını kabul etmez (SecimBasladi); başlangıç saati kurulum bitmeden gelirse
// seçim yarım kalır. Bu yüzden her kalan adım için en az bu kadar süre bırakılması istenir
// (cüzdanda onaylama + bloğa girme süresi için pay).
const ADIM_SURESI = 60; // saniye

// Yarım kalan kurulum bu tarayıcıda hatırlanır (sözleşme + yönetici adresine göre).
// Sayfa yenilense ya da kapansa bile kurulum AYNI seçim üzerinden sürdürülür; yeni seçim açılmaz.
const KAYIT_ONEKI = "aciksandik-kurulum";
async function kayitAnahtari(adres) {
  const { dagitim } = await baglan();
  return `${KAYIT_ONEKI}:${dagitim.sozlesmeAdresi.toLowerCase()}:${adres.toLowerCase()}`;
}
async function kurulumuKaydet(adres, kayit) {
  try {
    localStorage.setItem(await kayitAnahtari(adres), JSON.stringify(kayit));
  } catch {
    /* gizli sekme: hatırlanmaz, kurulum yine de bu sayfada sürdürülebilir */
  }
}
async function kurulumuOku(adres) {
  try {
    return JSON.parse(localStorage.getItem(await kayitAnahtari(adres)) ?? "null");
  } catch {
    return null;
  }
}
async function kurulumuSil(adres) {
  try {
    localStorage.removeItem(await kayitAnahtari(adres));
  } catch {
    /* önemsiz */
  }
}

const kurulumBittiMi = (k) => Boolean(k && !k.bulundu && !k.hata && k.adimlar.every((a) => a.durum === "tamam"));

const yeniPusula = (tur = "aday") => ({
  baslik: "",
  tur,
  seceneklerMetni: tur === "referandum" ? "Evet\nHayır" : "",
  cekimser: false,
  tumBolgeler: true,
  bolgeler: [], // seçilen bölgelerin sırası
});

export default function SecimOlustur() {
  const yarin = simdikiZaman() + 24 * 60 * 60;
  const [ad, setAd] = useState("");
  const [baslangic, setBaslangic] = useState(kutuBicimi(yarin - (yarin % 3600)));
  const [bitis, setBitis] = useState(kutuBicimi(yarin - (yarin % 3600) + 8 * 3600));
  const [bolgeler, setBolgeler] = useState([{ ad: "Genel", gorevli: "", secmenMetni: demoSecmenMetinleri(1)[0] }]);
  const [pusulalar, setPusulalar] = useState([yeniPusula()]);
  const [denendi, setDenendi] = useState(false);
  const [zincirSaati, setZincirSaati] = useState(null);
  const [kurulum, setKurulum] = useState(null); // { adimlar: [{ad, durum}], secimId, hata }
  const [kapananKurulum, setKapananKurulum] = useState(null); // sürdürülemeyen yarım kurulum (bilgi için)
  const [sablon, setSablon] = useState(null); // seçilen şablonun anahtarı
  const [gizli, setGizli] = useState(false); // gizli oy (kapalı zarf)
  const [acmaSaat, setAcmaSaat] = useState(24); // gizli oyda zarf açma süresi (saat)
  const { adres, agDogru, cuzdanVar, bagla, agiDegistir } = useCuzdan();
  const calisiyor = useRef(false);

  // Blokzincirin saatini oku (demo ağında saat ileri sarılmış olabilir) ve
  // varsayılan saatleri ona göre "zincir saatine göre yarın" olarak ayarla.
  useEffect(() => {
    zincirSaatiniOku()
      .then((s) => {
        setZincirSaati(s);
        const ertesi = s + 24 * 3600 - ((s + 24 * 3600) % 3600);
        setBaslangic(kutuBicimi(ertesi));
        setBitis(kutuBicimi(ertesi + 8 * 3600));
      })
      .catch(() => {});
  }, []);

  // ---- Form verisini kurallara göre kontrol et ----
  const pusulaSecenekleri = (p) => {
    const liste = secenekleriAyir(p.seceneklerMetni);
    return p.tur === "referandum" && p.cekimser && !liste.includes("Çekimser") ? [...liste, "Çekimser"] : liste;
  };
  const hatalar = secimFormunuDogrula(
    {
      ad,
      baslangic: saniyeye(baslangic),
      bitis: saniyeye(bitis),
      bolgeler: bolgeler.map((b) => b.ad),
      pusulalar: pusulalar.map((p) => ({ baslik: p.baslik, secenekler: pusulaSecenekleri(p) })),
      acmaSaat: gizli ? acmaSaat : undefined,
    },
    simdikiZaman(),
  );
  bolgeler.forEach((b, i) => {
    if (b.gorevli.trim() && !adresMi(b.gorevli)) hatalar.push(`${i + 1}. bölgenin görevli adresi geçerli bir cüzdan adresi değil.`);
  });
  // Seçmen listeleri: geçerli adresler, bölge başına en fazla tek işlemlik adres, bir adres yalnızca bir bölgede
  const secmenListeleri = bolgeler.map((b) => listeyiAyikla(b.secmenMetni ?? ""));
  const gorulenSecmen = new Map();
  secmenListeleri.forEach((l, i) => {
    const bolgeAdi = bolgeler[i].ad.trim() || `${i + 1}. bölge`;
    if (l.hataliSatirlar.length)
      hatalar.push(`“${bolgeAdi}” seçmen listesinde geçersiz adres var (satır ${l.hataliSatirlar.map((h) => h.satir).join(", ")}).`);
    if (l.adresler.length > PARCA)
      hatalar.push(`“${bolgeAdi}” seçmen listesi en fazla ${PARCA} adres olabilir; daha uzun listeyi kurulumdan sonra Görevli panelinden yükleyin.`);
    l.adresler.forEach((a) => {
      if (gorulenSecmen.has(a) && gorulenSecmen.get(a) !== i)
        hatalar.push(`${a.slice(0, 6)}…${a.slice(-4)} adresi iki bölgede birden yazılı; bir seçmen yalnızca bir bölgede olabilir.`);
      gorulenSecmen.set(a, i);
    });
  });
  pusulalar.forEach((p, i) => {
    if (!p.tumBolgeler && p.bolgeler.length === 0) hatalar.push(`${i + 1}. pusula için en az bir bölge seçilmeli.`);
  });
  // Her bölgede en az bir pusula geçerli olmalı; yoksa o bölgenin seçmenleri oy verecek bir pusula bulamaz
  if (pusulalar.length > 0)
    bolgeler.forEach((b, i) => {
      if (!pusulalar.some((p) => p.tumBolgeler || p.bolgeler.includes(i)))
        hatalar.push(
          `“${b.ad.trim() || `${i + 1}. bölge`}” bölgesinde geçerli pusula yok; bu bölgenin seçmenleri oy kullanamaz. Bir pusulayı bu bölgede de geçerli yapın ya da bölgeyi kaldırın.`,
        );
    });

  // Seçimi kurmak birkaç ayrı işlem gerektirir (sözleşmede her adım ayrı işlev)
  const islemSayisi =
    1 +
    bolgeler.length +
    bolgeler.filter((b) => b.gorevli.trim()).length +
    pusulalar.length +
    2 * secmenListeleri.filter((l) => l.adresler.length > 0).length;
  // Başlangıç, tüm kurulum adımları için yeterince ileride olmalı (aksi hâlde kalan adımlar reddedilir)
  const enErkenBaslangic = Math.max(zincirSaati ?? 0, simdikiZaman()) + islemSayisi * ADIM_SURESI;
  if (saniyeye(baslangic) && saniyeye(baslangic) > simdikiZaman() && saniyeye(baslangic) < enErkenBaslangic) {
    hatalar.push(
      `Kurulum ${islemSayisi} ayrı işlemden oluşuyor ve hepsi oylama başlamadan bitmeli (başlangıçtan sonra sözleşme ayar değişikliğini reddeder). Başlangıç en erken ${tarihSaat(enErkenBaslangic)} olabilir.`,
    );
  }

  // ---- Değişiklik yardımcıları ----
  const bolgeDegistir = (i, alan, deger) => setBolgeler(bolgeler.map((b, j) => (j === i ? { ...b, [alan]: deger } : b)));
  const pusulaDegistir = (i, degisiklik) => setPusulalar(pusulalar.map((p, j) => (j === i ? { ...p, ...degisiklik } : p)));
  const bolgeSil = (i) => {
    setBolgeler(bolgeler.filter((_, j) => j !== i));
    // Silinen bölgeyi pusulalardan da çıkar, sonraki bölgelerin sırasını kaydır
    setPusulalar(pusulalar.map((p) => ({ ...p, bolgeler: p.bolgeler.filter((b) => b !== i).map((b) => (b > i ? b - 1 : b)) })));
  };

  // ---- Blokzincire kaydet ----
  const adimiGuncelle = (i, degisiklik) =>
    setKurulum((k) => ({ ...k, adimlar: k.adimlar.map((a, j) => (j === i ? { ...a, ...degisiklik } : a)) }));

  // Kurulum bir "taslak" (formun o anki kopyası) üzerinden yapılır. Her adımda önce ZİNCİRE bakılır:
  // zaten eklenmiş bölge/görevli/pusula atlanır. Böylece kurulum yarıda kesilse de, sayfa yenilense de
  // "Kaldığı yerden devam et" aynı seçimi tamamlar; seçim ikinci kez oluşturulmaz.
  const taslakHazirla = () => ({
    ad: ad.trim(),
    gizli,
    acmaSure: acmaSaat * 3600,
    baslangic: saniyeye(baslangic),
    bitis: saniyeye(bitis),
    bolgeler: bolgeler.map((b, i) => ({ ad: b.ad.trim(), gorevli: b.gorevli.trim(), secmenler: secmenListeleri[i].adresler })),
    pusulalar: pusulalar.map((p) => ({
      baslik: p.baslik.trim(),
      tur: p.tur,
      secenekler: pusulaSecenekleri(p),
      bolgeSiralari: p.tumBolgeler ? null : [...p.bolgeler],
    })),
  });

  const adimlariYap = (t) =>
    [
      { ad: `Seçim: ${t.ad}${t.gizli ? " (kapalı zarf)" : ""}` },
      ...t.bolgeler.map((b) => ({ ad: `Bölge: ${b.ad}` })),
      ...t.bolgeler.filter((b) => b.gorevli).map((b) => ({ ad: `Görevli: ${b.ad}` })),
      ...t.pusulalar.map((p) => ({ ad: `Pusula: ${p.baslik}` })),
      ...t.bolgeler
        .filter((b) => b.secmenler?.length)
        .flatMap((b) => [{ ad: `Seçmen listesi: ${b.ad}` }, { ad: `Seçmen adresleri: ${b.ad} (${b.secmenler.length} adres)` }]),
    ].map((a) => ({ ...a, durum: "bekliyor" }));

  const kur = async (onceki) => {
    if (calisiyor.current) return; // çift tıklamaya karşı
    calisiyor.current = true;
    const t = onceki?.taslak ?? taslakHazirla();
    const adimlar = adimlariYap(t);
    let secimId = onceki?.secimId ?? null;
    let secimIslemKodu = onceki?.secimIslemKodu ?? null;
    setKurulum({ taslak: t, adimlar, secimId, hata: null });

    let sira = 0;
    let baslangicZamani = t.baslangic; // seçim zincirdeyse zincirdeki (güncellenmiş olabilir) saat kullanılır
    const adim = (degisiklik) => adimiGuncelle(sira, degisiklik);
    // Her adımdan önce: başlangıca, kalan adımlar için yeterli süre var mı? Yoksa güvenle dur.
    const zamaniKontrolEt = async () => {
      const simdi = await zincirSaatiniOku();
      const kalan = adimlar.length - sira;
      if (baslangicZamani - simdi >= kalan * ADIM_SURESI) return;
      const kalanSure = baslangicZamani - simdi;
      if (kalanSure <= 0)
        throw bilgiHatasi(`Oylamanın başlangıç saati geldi; ayarlar kilitlendi ve kalan ${kalan} adım artık yapılamaz.`);
      const ne = kalanSure < 120 ? "Oylamanın başlamasına 2 dakikadan az kaldı" : `Oylamanın başlamasına ${Math.floor(kalanSure / 60)} dakika kaldı`;
      throw bilgiHatasi(
        `${ne} ama kurulumda ${kalan} adım daha var. Başlangıç saati gelince sözleşme kalan adımları reddeder ve seçim yarım kalır. ` +
          (secimId
            ? "Önce “Yönetici ayarlarında düzenle” ile oylama saatlerini ileri alın, sonra “Kaldığı yerden devam et”e basın."
            : "“Bu kaydı unut”a basın, formda başlangıç saatini ileri alıp seçimi yeniden oluşturun."),
      );
    };
    const atla = () => {
      adim({ durum: "tamam", atlandi: true });
      sira++;
    };
    const calistir = async (cagri) => {
      await zamaniKontrolEt();
      adim({ durum: "imza" });
      const sonuc = await islemGonder(cagri);
      adim({ durum: "tamam", blok: sonuc.makbuz?.blockNumber });
      sira++;
      return sonuc;
    };

    try {
      // Önceki denemeden onaylanmamış bir işlem kaldıysa beklenir; yoksa aynı adım iki kez yapılabilir.
      if (await bekleyenIslemVar(adres)) {
        throw bilgiHatasi("Cüzdanınızın henüz onaylanmamış bir işlemi var. Onaylanmasını bekleyip yeniden deneyin.");
      }

      // 1) Seçim: daha önce gönderildiyse YENİSİ açılmaz; numarası o işlemden okunur
      if (!secimId && secimIslemKodu) {
        const eski = await makbuzuOku(secimIslemKodu);
        if (eski && eski.makbuz.status === 1) secimId = olaydanNumara(eski.arayuz, eski.makbuz, "SecimOlusturuldu");
        else if (!eski) throw bilgiHatasi("Seçimi oluşturan işlem henüz onaylanmadı. Biraz bekleyip yeniden deneyin.");
      }
      if (secimId) {
        atla();
      } else {
        await zamaniKontrolEt();
        adim({ durum: "imza" });
        const s = await islemGonder(
          (c) => (t.gizli ? c.gizliSecimOlustur(t.ad, t.baslangic, t.bitis, t.acmaSure) : c.secimOlustur(t.ad, t.baslangic, t.bitis)),
          {
            islemKoduAlindi: (kod) => {
              secimIslemKodu = kod;
              kurulumuKaydet(adres, { taslak: t, secimIslemKodu: kod });
            },
          },
        );
        secimId = olaydanNumara(s.arayuz, s.makbuz, "SecimOlusturuldu");
        adim({ durum: "tamam", blok: s.makbuz?.blockNumber });
        sira++;
      }
      await kurulumuKaydet(adres, { taslak: t, secimId, secimIslemKodu });
      setKurulum((k) => ({ ...k, secimId }));

      // Zincirdeki güncel durum: hangi adımlar zaten yapılmış?
      const mevcut = await secimGetir(secimId);
      if (!mevcut) throw bilgiHatasi("Seçim zincirde bulunamadı.");
      baslangicZamani = mevcut.baslangic;
      if (mevcut.asama !== "hazirlik") {
        throw bilgiHatasi(
          mevcut.asama === "iptal"
            ? "Bu seçim iptal edilmiş; kurulum sürdürülemez."
            : "Seçimin başlangıç saati geldi; ayarlar kilitlendi ve kurulum sürdürülemez.",
        );
      }

      // 2) Bölgeler (zincirde aynı sırada olanlar atlanır)
      const bolgeNumaralari = [];
      for (const [i, b] of t.bolgeler.entries()) {
        if (mevcut.bolgeler[i]) {
          bolgeNumaralari.push(mevcut.bolgeler[i].id);
          atla();
        } else {
          const r = await calistir((c) => c.bolgeEkle(secimId, b.ad));
          bolgeNumaralari.push(olaydanNumara(r.arayuz, r.makbuz, "BolgeEklendi"));
        }
      }

      // 3) Görevliler (zincirdeki görevli aynıysa atlanır)
      const zincirBolgesi = Object.fromEntries(mevcut.bolgeler.map((b) => [b.id, b]));
      for (const [i, b] of t.bolgeler.entries()) {
        if (!b.gorevli) continue;
        const zb = zincirBolgesi[bolgeNumaralari[i]];
        if (zb?.gorevli && zb.gorevli.toLowerCase() === b.gorevli.toLowerCase()) atla();
        else await calistir((c) => c.bolgeGorevlisiAta(bolgeNumaralari[i], b.gorevli));
      }

      // 4) Pusulalar (zincirde aynı sırada olanlar atlanır)
      for (const [j, p] of t.pusulalar.entries()) {
        if (mevcut.pusulalar[j]) {
          atla();
          continue;
        }
        const gecerli = p.bolgeSiralari === null ? [] : p.bolgeSiralari.map((i) => bolgeNumaralari[i]);
        await calistir((c) => c.pusulaEkle(secimId, p.baslik, TUR_NO[p.tur], p.secenekler, gecerli));
      }

      // 5) Seçmen listeleri (formda yazıldıysa): önce seçmen sayısı, sonra adresler.
      //    Zincirde listesi zaten tamam olan bölge atlanır.
      for (const [i, b] of t.bolgeler.entries()) {
        if (!b.secmenler?.length) continue;
        if (mevcut.bolgeler[i]?.listeTamam) {
          atla();
          atla();
          continue;
        }
        await calistir((c) => c.secmenListesiBaslat(bolgeNumaralari[i], b.secmenler.length));
        await calistir((c) => c.secmenleriYayinla(bolgeNumaralari[i], b.secmenler));
      }

      await kurulumuSil(adres); // tamamlandı: hatırlanacak yarım kurulum kalmadı
    } catch (hata) {
      adim({ durum: "hata" });
      // Önceki adımlar zincire yazıldıysa "Hiçbir şey kaydedilmedi" demek yanlış olur: yalnızca bu adım yapılmadı
      const mesaj =
        sira > 0 && reddedildiMi(hata)
          ? "Bu adımı cüzdanınızda reddettiniz; bu adım kaydedilmedi. Önceki adımlar zincire kaydedildi; eksik adımları “Kaldığı yerden devam et” ile tamamlayabilirsiniz."
          : hataMesaji(hata, hata.arayuz);
      setKurulum((k) => ({ ...k, secimId, secimIslemKodu, hata: mesaj }));
    } finally {
      calisiyor.current = false;
    }
  };

  const gonder = (e) => {
    e.preventDefault();
    setDenendi(true);
    if (kurulum) return; // kurulum başladıysa yalnızca "Kaldığı yerden devam et" ile sürer
    if (hatalar.length === 0 && adres && agDogru) kur(null);
  };

  const devamEt = () => kur(kurulum);

  // Sayfa açılınca: bu cüzdanın yarım kalmış bir kurulumu var mı?
  useEffect(() => {
    if (!adres || !agDogru) return;
    let iptal = false;
    (async () => {
      const kayit = await kurulumuOku(adres);
      if (!kayit || iptal) return;
      let durum = null;
      if (kayit.secimId) {
        const s = await secimGetir(kayit.secimId).catch(() => null);
        if (!s || s.asama !== "hazirlik") {
          await kurulumuSil(adres); // seçim başlamış/iptal edilmiş: sürdürülecek bir şey yok
          if (!iptal && s) setKapananKurulum({ ad: kayit.taslak.ad, secimId: kayit.secimId, asama: s.asama });
          return;
        }
        durum = s;
      }
      if (iptal) return;
      setKurulum({
        taslak: kayit.taslak,
        adimlar: adimlariYap(kayit.taslak),
        secimId: kayit.secimId ?? null,
        secimIslemKodu: kayit.secimIslemKodu ?? null,
        hata: null,
        bulundu: { ad: kayit.taslak.ad, mevcut: durum },
      });
    })();
    return () => {
      iptal = true;
    };
  }, [adres, agDogru]);

  const kurulumuUnut = async () => {
    await kurulumuSil(adres);
    setKurulum(null);
  };

  const kurulumSuruyor = kurulum && !kurulum.hata && !kurulum.bulundu && kurulum.adimlar.some((a) => a.durum !== "tamam");
  const kurulumYarim = kurulum && (kurulum.hata || kurulum.bulundu) && !kurulumBittiMi(kurulum);
  const kurulumBitti = kurulumBittiMi(kurulum);

  // Şablon: formu örnek bir seçimle doldurur (saatler zincir saatine göre "yarın")
  const sablonUygula = (sb) => {
    const s = zincirSaati ?? simdikiZaman();
    const ertesi = s + 24 * 3600 - ((s + 24 * 3600) % 3600);
    setAd(sb.secimAdi);
    setBaslangic(kutuBicimi(ertesi));
    setBitis(kutuBicimi(ertesi + sb.sureSaat * 3600));
    const secmenMetinleri = demoSecmenMetinleri(sb.bolgeler.length);
    setBolgeler(sb.bolgeler.map((b, i) => ({ ...b, secmenMetni: secmenMetinleri[i] })));
    setPusulalar(sb.pusulalar.map((pu) => ({ ...pu, bolgeler: [...pu.bolgeler] })));
    setDenendi(false);
    setGizli(Boolean(sb.gizli));
    setSablon(sb.anahtar);
  };

  return (
    <>
      <div className="sayfa-basligi">
        <h1>Seçim oluştur</h1>
        <p>Seçimi kuran kişi o seçimin yöneticisi olur. Oylama başladığında tüm ayarlar kilitlenir.</p>
      </div>

      <SablonSecici
        sablonlar={SABLONLAR}
        secili={sablon}
        sec={sablonUygula}
        kilitli={Boolean(kurulum)}
        birim="bölge"
        yapi={(sb) => ({ sayi: sb.bolgeler.length, pusula: sb.pusulalar.length })}
      />

      <form key={sablon ?? "bos"} onSubmit={gonder} noValidate>
        <fieldset className="form-kilidi" disabled={Boolean(kurulum)}>
        {/* ---------- 1. Genel bilgiler ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>01</span>Genel bilgiler</h2>
          <div className="alan">
            <label htmlFor="ad">Seçimin adı</label>
            <input id="ad" type="text" value={ad} onChange={(e) => setAd(e.target.value)} placeholder="ör. Haziran Genel Kurulu" />
          </div>
          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="baslangic">Oylamanın başlangıcı</label>
              <input id="baslangic" type="datetime-local" max={EN_GEC_TARIH} value={baslangic} onChange={(e) => setBaslangic(e.target.value)} />
            </div>
            <div className="alan">
              <label htmlFor="bitis">Oylamanın bitişi</label>
              <input id="bitis" type="datetime-local" max={EN_GEC_TARIH} value={bitis} onChange={(e) => setBitis(e.target.value)} />
            </div>
          </div>
          <p className="aciklama soluk kucuk" style={{ margin: 0 }}>
            Saatler, oylama başlayana kadar değiştirilebilir. Başladıktan sonra yönetici dahil kimse değiştiremez.
            {zincirSaati && (
              <>
                {" "}
                Blokzincirin şu anki saati: <strong>{tarihSaat(zincirSaati)}</strong>. Kurulum ve seçmen listeleri oylama
                başlamadan tamamlanmalı: başlangıçtan sonra ayarlar kilitlenir ve listesi eksik seçimde kimse oy veremez.
              </>
            )}
          </p>

          <fieldset className="oy-turu" disabled={Boolean(kurulum)}>
            <legend>Oy türü</legend>
            <div className="oy-turu-secenekler">
              <label className={`oy-turu-kart${!gizli ? " secili" : ""}`}>
                <input type="radio" name="oy-turu" checked={!gizli} onChange={() => setGizli(false)} />
                <span className="oy-turu-simge" aria-hidden="true"><Eye className="ikon" /></span>
                <span>
                  <strong>Açık oy</strong>
                  <span className="soluk kucuk">
                    Oy verildiği anda sayılır. Her oy, cüzdan adresi ve seçimiyle zincirde herkese açıktır; ara sonuç
                    herkes tarafından hesaplanabilir.
                  </span>
                </span>
              </label>
              <label className={`oy-turu-kart${gizli ? " secili" : ""}`}>
                <input type="radio" name="oy-turu" checked={gizli} onChange={() => setGizli(true)} />
                <span className="oy-turu-simge" aria-hidden="true"><Lock className="ikon" /></span>
                <span>
                  <strong>Kapalı zarf</strong>
                  <span className="soluk kucuk">
                    Oylama sürerken seçimler kapalı zarfta durur; ara sonucu kimse göremez. Oylama bitince seçmenler
                    zarflarını açar ve oylar o zaman sayılır. Açılan zarfın seçimi herkese açık olur (anonimlik yoktur).
                  </span>
                </span>
              </label>
            </div>
            {gizli && (
              <div className="alan oy-turu-sure">
                <label htmlFor="acma-suresi">Zarf açma süresi</label>
                <select id="acma-suresi" value={acmaSaat} onChange={(e) => setAcmaSaat(Number(e.target.value))}>
                  <option value={1}>1 saat</option>
                  <option value={6}>6 saat</option>
                  <option value={24}>1 gün</option>
                  <option value={72}>3 gün</option>
                  <option value={168}>1 hafta</option>
                </select>
                <span className="aciklama">
                  Oylama bittikten sonra seçmenlerin zarflarını açabileceği süre. Bu sürede açılmayan zarf sayılmaz.
                </span>
              </div>
            )}
          </fieldset>
        </section>

        {/* ---------- 2. Bölgeler ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>02</span>Bölgeler</h2>
          <p className="soluk kucuk">
            Apartman veya kulüp gibi küçük seçimlerde tek bölge yeterlidir. Ülke seçiminde her seçim çevresi bir bölgedir.
            Görevli isteğe bağlıdır. Seçmen adresleri kurulumla birlikte zincire yüklenir; demo için MetaMask'teki
            içe aktarılmış hesaplarınız (Imported Account 1 ve 2) hazır yazılıdır.
          </p>
          {bolgeler.map((b, i) => (
            <div className="alt-kart" key={i}>
              <div className="alt-kart-baslik">
                <strong>Bölge {i + 1}</strong>
                {bolgeler.length > 1 && (
                  <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={() => bolgeSil(i)}>
                    Kaldır
                  </button>
                )}
              </div>
              <div className="iki-sutun">
                <div className="alan">
                  <label htmlFor={`bolge-${i}`}>Bölge adı</label>
                  <input id={`bolge-${i}`} type="text" value={b.ad} onChange={(e) => bolgeDegistir(i, "ad", e.target.value)} placeholder="ör. Ankara 1" />
                </div>
                <div className="alan">
                  <label htmlFor={`gorevli-${i}`}>Görevli adresi (isteğe bağlı)</label>
                  <input id={`gorevli-${i}`} type="text" value={b.gorevli} onChange={(e) => bolgeDegistir(i, "gorevli", e.target.value)} placeholder="0x…" />
                </div>
              </div>
              <div className="alan">
                <label htmlFor={`secmen-${i}`}>Seçmen adresleri (her satıra bir adres)</label>
                <textarea
                  id={`secmen-${i}`}
                  rows={Math.max(2, Math.min(6, (b.secmenMetni ?? "").split("\n").length))}
                  value={b.secmenMetni ?? ""}
                  onChange={(e) => bolgeDegistir(i, "secmenMetni", e.target.value)}
                  placeholder="0x…"
                  spellCheck={false}
                />
                <span className="kucuk soluk">
                  Oy verebilecek cüzdanlar. Boş bırakırsanız listeyi kurulumdan sonra Görevli panelinden yüklersiniz.
                </span>
              </div>
            </div>
          ))}
          <button type="button" className="dugme dugme-ikincil bosluk-ust" onClick={() => setBolgeler([...bolgeler, { ad: "", gorevli: "", secmenMetni: "" }])}>
            + Bölge ekle
          </button>
        </section>

        {/* ---------- 3. Pusulalar ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>03</span>Pusulalar</h2>
          <p className="soluk kucuk">
            Her pusula ayrı bir oylamadır. Seçmen, bölgesinde geçerli her pusulaya birer oy verir.
          </p>
          {pusulalar.map((p, i) => (
            <div className="alt-kart" key={i}>
              <div className="alt-kart-baslik">
                <strong>Pusula {i + 1}</strong>
                {pusulalar.length > 1 && (
                  <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={() => setPusulalar(pusulalar.filter((_, j) => j !== i))}>
                    Kaldır
                  </button>
                )}
              </div>
              <div className="iki-sutun">
                <div className="alan">
                  <label htmlFor={`baslik-${i}`}>Başlık</label>
                  <input id={`baslik-${i}`} type="text" value={p.baslik} onChange={(e) => pusulaDegistir(i, { baslik: e.target.value })} placeholder={p.tur === "referandum" ? "ör. Asansör yapılsın mı?" : "ör. Yönetici Seçimi"} />
                </div>
                <div className="alan">
                  <label htmlFor={`tur-${i}`}>Tür</label>
                  <select
                    id={`tur-${i}`}
                    value={p.tur}
                    onChange={(e) => pusulaDegistir(i, { tur: e.target.value, seceneklerMetni: e.target.value === "referandum" ? "Evet\nHayır" : "" })}
                  >
                    <option value="aday">Aday seçimi</option>
                    <option value="referandum">Referandum (Evet / Hayır)</option>
                  </select>
                </div>
              </div>

              {p.tur === "aday" ? (
                <div className="alan">
                  <label htmlFor={`secenek-${i}`}>Adaylar</label>
                  <textarea id={`secenek-${i}`} value={p.seceneklerMetni} onChange={(e) => pusulaDegistir(i, { seceneklerMetni: e.target.value })} placeholder={"Her satıra bir aday\nAli Yılmaz\nAyşe Demir"} />
                  <span className="aciklama">
                    Her satıra bir aday. En az 2, en fazla {EN_FAZLA_SECENEK}. Şu an: {secenekleriAyir(p.seceneklerMetni).length}
                  </span>
                </div>
              ) : (
                <div className="alan">
                  <span className="etiket">Seçenekler</span>
                  <div className="onay-kutulari">
                    <span>Evet · Hayır</span>
                    <label>
                      <input type="checkbox" checked={p.cekimser} onChange={(e) => pusulaDegistir(i, { cekimser: e.target.checked })} />
                      "Çekimser" seçeneği de olsun
                    </label>
                  </div>
                </div>
              )}

              <div className="alan" style={{ marginBottom: 0 }}>
                <span className="etiket">Geçerli olduğu bölgeler</span>
                <div className="onay-kutulari">
                  <label>
                    <input type="checkbox" checked={p.tumBolgeler} onChange={(e) => pusulaDegistir(i, { tumBolgeler: e.target.checked, bolgeler: [] })} />
                    Tüm bölgeler
                  </label>
                  {!p.tumBolgeler &&
                    bolgeler.map((b, j) => (
                      <label key={j}>
                        <input
                          type="checkbox"
                          checked={p.bolgeler.includes(j)}
                          onChange={(e) =>
                            pusulaDegistir(i, { bolgeler: e.target.checked ? [...p.bolgeler, j] : p.bolgeler.filter((x) => x !== j) })
                          }
                        />
                        {b.ad || `Bölge ${j + 1}`}
                      </label>
                    ))}
                </div>
              </div>
            </div>
          ))}
          <div className="satir bosluk-ust">
            <button type="button" className="dugme dugme-ikincil" onClick={() => setPusulalar([...pusulalar, yeniPusula("aday")])}>
              + Aday seçimi ekle
            </button>
            <button type="button" className="dugme dugme-ikincil" onClick={() => setPusulalar([...pusulalar, yeniPusula("referandum")])}>
              + Referandum ekle
            </button>
          </div>
        </section>

        </fieldset>

        {/* ---------- 4. Özet ve gönder ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>04</span>Oluştur</h2>
          <p>
            Bu seçimi kurmak için cüzdanınızda <strong>{islemSayisi} işlemi</strong> sırayla onaylayacaksınız (seçim, bölgeler,
            görevliler ve pusulalar ayrı ayrı kaydedilir). Seçmen listeleri daha sonra Görevli panelinden yüklenir.
          </p>
          {/* Canlı önizleme: form değiştikçe güncellenir */}
          <div className="onizleme">
            <div className="onizleme-ust">
              <span className="etiket-mono">Önizleme · blokzincire böyle kaydedilecek</span>
              <span className={`rozet ${hatalar.length === 0 ? "rozet-durum-iyi" : "rozet-hazirlik"}`}>
                {hatalar.length === 0 ? "Kurallara uygun" : `${hatalar.length} eksik`}
              </span>
            </div>
            <div className="onizleme-ad">{ad.trim() || "Seçimin adı"}</div>
            {gizli && (
              <div className="etiket-mono soluk onizleme-tarih">
                <Lock className="ikon" aria-hidden="true" /> Kapalı zarf · zarflar oylama bitince {acmaSaat >= 24 ? `${acmaSaat / 24} gün` : `${acmaSaat} saat`} içinde açılır
              </div>
            )}
            <div className="onizleme-tarih etiket-mono soluk">
              {baslangic ? new Date(baslangic).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" }) : "—"}
              {" → "}
              {bitis ? new Date(bitis).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" }) : "—"}
              {baslangic && bitis && saniyeye(bitis) > saniyeye(baslangic) && (
                <> · {sureMetni(saniyeye(bitis) - saniyeye(baslangic))} sürecek</>
              )}
            </div>
            <div className="onizleme-bolgeler">
              {bolgeler.map((b, i) => (
                <span key={i} className="onizleme-cip">
                  {b.ad.trim() || `Bölge ${i + 1}`}
                  {b.gorevli.trim() && <span className="soluk"> · görevli atanacak</span>}
                  {secmenListeleri[i].adresler.length > 0 && <span className="soluk"> · {secmenListeleri[i].adresler.length} seçmen</span>}
                </span>
              ))}
            </div>
            <div className="onizleme-pusulalar">
              {pusulalar.map((pu, i) => (
                <div key={i} className="onizleme-pusula">
                  <div className="onizleme-pusula-ust">
                    <strong>{pu.baslik.trim() || `Pusula ${i + 1}`}</strong>
                    <span className="etiket-mono soluk">{pu.tur === "referandum" ? "Referandum" : "Aday seçimi"}</span>
                  </div>
                  <ol>
                    {pusulaSecenekleri(pu).map((sec) => (
                      <li key={sec}>{sec}</li>
                    ))}
                  </ol>
                  <div className="etiket-mono soluk onizleme-gecerli">
                    {pu.tumBolgeler
                      ? "Tüm bölgelerde"
                      : pu.bolgeler.map((bi) => bolgeler[bi]?.ad.trim() || `Bölge ${bi + 1}`).join(", ") || "Bölge seçilmedi"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {denendi && hatalar.length > 0 && (
            <HataKutusu>
              <strong>Lütfen şunları düzeltin:</strong>
              <ul className="hata-listesi">
                {hatalar.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </HataKutusu>
          )}
          {denendi && hatalar.length === 0 && (!cuzdanVar || !adres || !agDogru) && (
            <div className="bilgi-kutusu uyari satir">
              <span>
                {cuzdanVar
                  ? "Form kurallara uygun. Seçimi kurmak için cüzdanınızı bağlayın; seçimi kuran hesap yönetici olur."
                  : "Form kurallara uygun. Seçimi kurmak için tarayıcınızda MetaMask cüzdanı kurulu olmalı; kurduktan sonra bu sayfayı yenileyin."}
              </span>
              {!cuzdanVar && <MetaMaskKur />}
              {cuzdanVar && !adres && (
                <button type="button" className="dugme" onClick={bagla}>
                  Cüzdan bağla
                </button>
              )}
              {cuzdanVar && adres && !agDogru && (
                <button type="button" className="dugme" onClick={agiDegistir}>
                  Demo ağına geç
                </button>
              )}
            </div>
          )}

          {kapananKurulum && !kurulum && (
            <div className="bilgi-kutusu uyari bosluk-ust" role="status">
              <strong>Yarım kalan “{kapananKurulum.ad}” kurulumu sürdürülemiyor:</strong>{" "}
              {kapananKurulum.asama === "iptal"
                ? "seçim iptal edilmiş."
                : "oylamanın başlangıç saati geldi ve ayarlar kilitlendi. Eksik adımlar artık yapılamaz."}{" "}
              <Link to={`/secim/${kapananKurulum.secimId}`}>Seçime git</Link>
            </div>
          )}
          {kurulum && (
            <div className="alt-kart bosluk-ust">
              <strong>Blokzincire kaydediliyor</strong>
              <ol className="kurulum-adimlari">
                {kurulum.adimlar.map((a, i) => (
                  <li key={i} className={`adim-${a.durum}`}>
                    <span className="adim-simge" aria-hidden="true">
                      {{ bekliyor: <Circle className="ikon" />, imza: <LoaderCircle className="ikon don" />, tamam: <Check className="ikon" strokeWidth={3} />, hata: <X className="ikon" strokeWidth={3} /> }[a.durum]}
                    </span>
                    {a.ad}
                    {a.blok != null && <span className="soluk kucuk"> · Blok #{a.blok}</span>}
                    {a.durum === "imza" && <span className="soluk kucuk"> · cüzdanda onaylayın</span>}
                  </li>
                ))}
              </ol>
              {kurulum.bulundu && (
                <div className="bilgi-kutusu uyari">
                  <strong>Yarım kalan bir kurulum bulundu:</strong> “{kurulum.bulundu.ad}”.
                  {kurulum.secimId
                    ? " Seçim zincire kaydedilmiş ama bazı adımlar eksik. Kaldığı yerden devam ederseniz yeni seçim açılmaz; yalnızca eksik adımlar yapılır."
                    : " Seçimi oluşturan işlem gönderilmişti; devam ederseniz önce o işlemin sonucu kontrol edilir."}
                </div>
              )}
              {kurulum.hata && <HataKutusu>{kurulum.hata}</HataKutusu>}
              {kurulumYarim && (
                <div className="satir bosluk-ust kurulum-eylemleri">
                  <button type="button" className="dugme" onClick={devamEt}>
                    Kaldığı yerden devam et
                  </button>
                  {kurulum.secimId && (
                    <Link className="dugme dugme-ikincil" to={`/secim/${kurulum.secimId}/gorevli`}>
                      Yönetici ayarlarında düzenle veya iptal et
                    </Link>
                  )}
                  <button type="button" className="dugme dugme-ikincil" onClick={kurulumuUnut}>
                    Bu kaydı unut
                  </button>
                </div>
              )}
              {kurulumYarim && kurulum.secimId && (
                <p className="kucuk soluk">
                  “Bu kaydı unut” zincirdeki seçimi silmez; seçim hazırlık aşamasında kalır ve{" "}
                  <Link to={`/secim/${kurulum.secimId}/gorevli`}>Yönetici ayarlarından</Link> tamamlanabilir ya da iptal edilebilir.
                </p>
              )}
              {kurulumBitti && (
                <div className="bilgi-kutusu basari">
                  <CamEtiket buyuk>Seçim blokzincire kaydedildi</CamEtiket>
                  <div style={{ marginTop: 10 }} />
                  Siz bu seçimin yöneticisisiniz.{" "}
                  <Link to={`/secim/${kurulum.secimId}`}>Seçime git <ArrowRight className="ikon" aria-hidden="true" /></Link>
                  <div className="kucuk">
                    {kurulum.taslak?.bolgeler.every((b) => b.secmenler?.length) ? (
                      <>Seçmen listeleri de yüklendi. Oylama başlayınca listedeki cüzdanlarla oy verilebilir.</>
                    ) : (
                      <>
                        Sıradaki adım: <Link to={`/secim/${kurulum.secimId}/gorevli`}>Görevli panelinden</Link> seçmen listelerini yükleyin.
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {!kurulumYarim && (
            <button type="submit" className="dugme bosluk-ust" disabled={Boolean(kurulum)}>
              {kurulumSuruyor ? "Kaydediliyor…" : "Kontrol et ve oluştur"}
            </button>
          )}
        </section>
      </form>
    </>
  );
}
