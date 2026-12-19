// VERİ KAYNAĞI
// -----------------------------------------------------------------------------
// Sayfalar veriyi YALNIZCA bu dosyadaki işlevlerle alır.
// Aşama 6'dan itibaren tüm veri doğrudan blokzincirden okunur.
// (Aşama 5'teki örnek verinin biçimi korunmuştur; sayfalar değişmedi.)
// -----------------------------------------------------------------------------

import { baglan } from "./zincir.js";
import { gecerliSecimNo, kisaAdres, sureMetni } from "../yardimcilar/bicim.js";

const TUR_ADLARI = ["aday", "referandum"]; // sözleşmedeki PusulaTuru sırası
const n = (deger) => Number(deger); // BigInt → sayı

// ---------------------------------------------------------------------------
// ZAMAN: blokzincirin saati
// ---------------------------------------------------------------------------
// Aşama hesapları bilgisayarın değil BLOKZİNCİRİN saatine göre yapılır (sözleşme de
// öyle karar verir). Demo ağında saat ileri sarılabildiği için ikisi farklı olabilir.
// Son okunan bloğun saati ile bilgisayar saati arasındaki fark saklanır.
let zincirSaatFarki = 0;

async function zincirSaatiniGuncelle(saglayici) {
  const blok = await saglayici.getBlock("latest");
  zincirSaatFarki = blok.timestamp - Date.now() / 1000;
}

/** Blokzincirin saatini zincirden okur ve döndürür (saniye). */
export async function zincirSaatiniOku() {
  const { saglayici } = await baglan();
  await zincirSaatiniGuncelle(saglayici);
  return simdikiZaman();
}

/** Blokzincirin şu anki saati (saniye). */
export function simdikiZaman() {
  return Math.floor(Date.now() / 1000 + zincirSaatFarki);
}

/**
 * Bir seçimin aşamasını hesaplar: "iptal" | "hazirlik" | "oylama" | "acilis" | "bitti".
 * "acilis" yalnızca gizli oylu seçimlerde vardır: oylama bitti, zarflar açılıyor.
 */
export function asamaHesapla(secim, simdi = simdikiZaman()) {
  if (secim.iptal) return "iptal";
  if (simdi < secim.baslangic) return "hazirlik";
  if (simdi < secim.bitis) return "oylama";
  if (secim.gizli && simdi < secim.acmaBitis) return "acilis";
  return "bitti";
}

// ---------------------------------------------------------------------------
// GEÇMİŞ OKUMA ÖNBELLEĞİ
// ---------------------------------------------------------------------------
// Zincirdeki notlar (event) ve blok saatleri değişmez. Bu yüzden her not türü için zincir
// geçmişi bir kez okunur; sonraki çağrılarda yalnızca o zamandan beri eklenen bloklar sorulur.
// Zincir yeniden başlatılırsa (son blok küçülürse) ya da sözleşme değişirse önbellek sıfırlanır.
const ORTUSME = 3; // son birkaç blok yeniden okunur (kısa zincir yeniden düzenlemelerine karşı); kopyalar ayıklanır
const olayOnbellegi = new Map(); // filtre anahtarı → { sozlesme, sonBlok, olaylar, sira }
const blokSaatleri = new Map(); // `${sozlesme}:${blokNo}` → zaman

async function olaylariOku(filtre) {
  const { sozlesme, saglayici, dagitim } = await baglan();
  const adres = dagitim.sozlesmeAdresi.toLowerCase();
  const anahtar = `${adres}:${JSON.stringify(await filtre.getTopicFilter())}`;
  let kayit = olayOnbellegi.get(anahtar);
  if (!kayit) {
    kayit = { sonBlok: dagitim.yuklemeBlogu - 1, olaylar: [], sira: Promise.resolve() };
    olayOnbellegi.set(anahtar, kayit);
  }
  // Aynı filtre için çağrılar sıraya girer (aynı aralık iki kez okunup kopya oluşmasın)
  const is = kayit.sira.then(async () => {
    const son = await saglayici.getBlockNumber();
    if (son < kayit.sonBlok) {
      // Zincir yeniden başlatılmış: baştan oku
      kayit.sonBlok = dagitim.yuklemeBlogu - 1;
      kayit.olaylar = [];
    }
    const bas = Math.max(dagitim.yuklemeBlogu, kayit.sonBlok + 1 - ORTUSME);
    if (bas <= son) {
      const yeni = await sozlesme.queryFilter(filtre, bas, son);
      const gorulen = new Set(kayit.olaylar.map((o) => `${o.transactionHash}:${o.index}`));
      for (const o of yeni) if (!gorulen.has(`${o.transactionHash}:${o.index}`)) kayit.olaylar.push(o);
      kayit.sonBlok = son;
    }
    return kayit.olaylar.slice();
  });
  kayit.sira = is.catch(() => {});
  return is;
}

/** Bir bloğun saati (önbellekli; blok saati değişmez). */
async function blokSaati(blokNo) {
  const { saglayici, dagitim } = await baglan();
  const anahtar = `${dagitim.sozlesmeAdresi.toLowerCase()}:${blokNo}`;
  if (!blokSaatleri.has(anahtar)) {
    const blok = await saglayici.getBlock(blokNo);
    if (!blok) throw new Error(`Blok #${blokNo} okunamadı`);
    blokSaatleri.set(anahtar, blok.timestamp);
  }
  return blokSaatleri.get(anahtar);
}

// ---------------------------------------------------------------------------
// SEÇMEN LİSTESİ: zincirdeki notlardan yeniden kurma
// ---------------------------------------------------------------------------

const dogrulamaOnbellegi = new Map(); // "bolgeId:surum:yayinlanan" → tutarli (liste değişmedikçe yeniden sorgulanmaz)

/**
 * Bir bölgenin GÜNCEL seçmen listesini zincirdeki "SecmenlerYayinlandi" notlarından
 * yeniden kurar.
 * tutarli = notlardaki adres sayısı beyan edilenle aynı VE her adres sözleşmede bu
 * bölgeye kayıtlı mı? (Oy hakkının tek kaynağı sözleşmedeki kayıttır; notlar onun
 * herkese açık kopyasıdır. Bu kontrol, ikisinin birbirini tuttuğunu bağımsızca doğrular.)
 */
export async function bolgeListesiniOku(bolgeId, { kayitlariDogrula = false } = {}) {
  const { sozlesme } = await baglan();
  const bolge = await sozlesme.bolgeler(bolgeId);
  if (n(bolge.listeSurumu) === 0) return { adresler: [], tutarli: false };

  const notlar = await olaylariOku(sozlesme.filters.SecmenlerYayinlandi(bolgeId, bolge.listeSurumu));
  const adresler = notlar.flatMap((not) => [...not.args.adresler]);
  const sayiTutuyor =
    adresler.length > 0 && BigInt(adresler.length) === bolge.yayinlananSayisi && bolge.yayinlananSayisi === bolge.secmenSayisi;
  if (!kayitlariDogrula || !sayiTutuyor) return { adresler, tutarli: sayiTutuyor };

  const anahtar = `${bolgeId}:${bolge.listeSurumu}:${bolge.yayinlananSayisi}`;
  if (!dogrulamaOnbellegi.has(anahtar)) {
    const kayitliBolgeler = await Promise.all(adresler.map((a) => sozlesme.secmenBolgesi(bolge.secimId, a)));
    dogrulamaOnbellegi.set(anahtar, kayitliBolgeler.every((k) => k === BigInt(bolgeId)));
  }
  return { adresler, tutarli: dogrulamaOnbellegi.get(anahtar) };
}

// ---------------------------------------------------------------------------
// SEÇİMLER
// ---------------------------------------------------------------------------

async function bolgeOku(sozlesme, bolgeId, listeyiDogrula) {
  const b = await sozlesme.bolgeler(bolgeId);
  const secmenSayisi = n(b.secmenSayisi);
  const yayinlananSayisi = n(b.yayinlananSayisi);
  const bolge = {
    id: n(bolgeId),
    ad: b.ad,
    gorevli: b.gorevli === "0x0000000000000000000000000000000000000000" ? null : b.gorevli,
    secmenSayisi,
    yayinlananSayisi,
    listeTamam: secmenSayisi > 0 && yayinlananSayisi === secmenSayisi,
    listeTutarli: null, // doğrulanmadıysa bilinmiyor
  };
  if (listeyiDogrula && bolge.listeTamam) bolge.listeTutarli = (await bolgeListesiniOku(bolgeId, { kayitlariDogrula: true })).tutarli;
  return bolge;
}

async function pusulaOku(sozlesme, pusulaId, tumBolgeler, gizli = false) {
  const [p, secenekler, bolgeler, toplamOy, sonuclar, toplamZarf] = await Promise.all([
    sozlesme.pusulalar(pusulaId),
    sozlesme.pusulaSecenekleri(pusulaId),
    sozlesme.pusulaBolgeleri(pusulaId),
    sozlesme.toplamOy(pusulaId),
    sozlesme.oySonuclari(pusulaId),
    gizli ? sozlesme.toplamZarf(pusulaId) : 0,
  ]);
  const gecerliBolgeler = bolgeler.length === 0 ? tumBolgeler : bolgeler.map(n);
  const bolgeSonuclari = {};
  // Bölge katılımı: açık oyda bölgedeki oy, gizli oyda bölgede atılan zarf sayısı
  const bolgeKatilim = {};
  await Promise.all(
    gecerliBolgeler.map(async (bolgeId) => {
      const [sonuc, zarf] = await Promise.all([
        sozlesme.bolgeOySonuclari(pusulaId, bolgeId),
        gizli ? sozlesme.bolgeToplamZarf(pusulaId, bolgeId) : 0,
      ]);
      bolgeSonuclari[bolgeId] = sonuc.map(n);
      bolgeKatilim[bolgeId] = gizli ? n(zarf) : bolgeSonuclari[bolgeId].reduce((a, x) => a + x, 0);
    }),
  );
  return {
    id: n(pusulaId),
    baslik: p.baslik,
    tur: TUR_ADLARI[n(p.tur)],
    secenekler: [...secenekler],
    bolgeler: bolgeler.map(n),
    toplamOy: n(toplamOy),
    toplamZarf: n(toplamZarf),
    // Katılım: açık oyda kullanılan oy, gizli oyda atılan zarf
    katilim: gizli ? n(toplamZarf) : n(toplamOy),
    sonuclar: sonuclar.map(n),
    bolgeSonuclari,
    bolgeKatilim,
  };
}

async function secimOku(secimId, { ayrinti, pusulaBilgisi = ayrinti }) {
  const { sozlesme, saglayici } = await baglan();
  const [s, gizli, acmaSuresi] = await Promise.all([
    sozlesme.secimler(secimId),
    sozlesme.gizliOy(secimId),
    sozlesme.acmaSuresi(secimId),
  ]);
  if (s.yonetici === "0x0000000000000000000000000000000000000000") return null; // böyle bir seçim yok

  const bolgeIdleri = (await sozlesme.secimBolgeleri(secimId)).map(n);
  const pusulaIdleri = (await sozlesme.secimPusulalari(secimId)).map(n);
  const [bolgeler, pusulalar] = await Promise.all([
    Promise.all(bolgeIdleri.map((id) => bolgeOku(sozlesme, id, ayrinti))),
    pusulaBilgisi
      ? Promise.all(pusulaIdleri.map((id) => pusulaOku(sozlesme, id, bolgeIdleri, gizli)))
      : pusulaIdleri.map((id) => ({ id })),
  ]);
  await zincirSaatiniGuncelle(saglayici);

  const secim = {
    id: n(secimId),
    ad: s.ad,
    yonetici: s.yonetici,
    baslangic: n(s.baslangic),
    bitis: n(s.bitis),
    iptal: s.iptal,
    gizli,
    acmaBitis: n(s.bitis) + n(acmaSuresi),
    bolgeler,
    pusulalar,
    toplamSecmen: bolgeler.reduce((t, b) => t + b.secmenSayisi, 0),
  };
  secim.asama = asamaHesapla(secim);
  return secim;
}

/** Tüm seçimler (liste sayfası için; pusula ayrıntıları ve liste doğrulaması olmadan). */
export async function secimleriGetir() {
  const { sozlesme } = await baglan();
  const adet = n(await sozlesme.secimSayisi());
  const idler = Array.from({ length: adet }, (_, i) => i + 1);
  // Pusula adları ve oy sayıları da okunur (seçim kartlarında katılım için); liste doğrulaması yapılmaz
  return Promise.all(idler.map((id) => secimOku(id, { ayrinti: false, pusulaBilgisi: true })));
}

/**
 * Ana sayfadaki canlı sayılar: kullanılan toplam oy (zincirdeki oy notlarının sayısı)
 * ve son oyun zamanı. Seçim ve seçmen sayıları seçim listesinden hesaplanır.
 */
export async function platformOyIstatistigi() {
  const { sozlesme } = await baglan();
  const [acikOylar, zarflar, gizliSecimler] = await Promise.all([
    olaylariOku(sozlesme.filters.OyVerildi()),
    olaylariOku(sozlesme.filters.ZarfAtildi()),
    olaylariOku(sozlesme.filters.GizliSecimAyarlandi()),
  ]);
  // Gizli seçimde oy, zarf atıldığında kullanılmış sayılır; zarf açılınca düşen not iki kez sayılmasın
  const gizli = new Set(gizliSecimler.map((o) => n(o.args.secimId)));
  const oylar = [...acikOylar.filter((o) => !gizli.has(n(o.args.secimId))), ...zarflar].sort(
    (a, b) => a.blockNumber - b.blockNumber || a.index - b.index,
  );
  const son = oylar.at(-1);
  const sonOyZamani = son ? await blokSaati(son.blockNumber) : null;
  return { toplamOy: oylar.length, sonOyZamani };
}

/** Tek bir seçimin tüm ayrıntıları (bölgeler, pusulalar, sonuçlar, liste doğrulaması). */
export async function secimGetir(secimId) {
  // Adres çubuğundan gelen "abc", "1.5" ya da çok büyük sayı "böyle bir seçim yok" sayılır
  const id = gecerliSecimNo(secimId);
  if (id === null) return null;
  return secimOku(id, { ayrinti: true });
}

// ---------------------------------------------------------------------------
// SEÇMEN DURUMU
// ---------------------------------------------------------------------------

/**
 * Bir adresin seçimdeki durumu: kayıtlı olduğu bölge ve oy kullandığı pusulalar.
 * Bölge doğrudan sözleşmedeki seçmen kaydından okunur (oy hakkının tek kaynağı).
 */
export async function secmenDurumuGetir(secimId, adres) {
  if (!adres) return null;
  const { sozlesme } = await baglan();
  const bolgeId = n(await sozlesme.secmenBolgesi(secimId, adres)) || null;

  const pusulaIdleri = (await sozlesme.secimPusulalari(secimId)).map(n);
  const [kullanildi, pusulaBolgeleri, zarfAcildi] = await Promise.all([
    Promise.all(pusulaIdleri.map((p) => sozlesme.oyKullandi(p, adres))),
    Promise.all(pusulaIdleri.map(async (p) => (await sozlesme.pusulaBolgeleri(p)).map(n))),
    Promise.all(pusulaIdleri.map((p) => sozlesme.zarfAcildi(p, adres))),
  ]);
  return {
    bolgeId,
    oyKullandigiPusulalar: pusulaIdleri.filter((_, i) => kullanildi[i]),
    // Gizli seçimde: zarfı açılmış pusulalar (oy sayıldı)
    zarfiAcilanPusulalar: pusulaIdleri.filter((_, i) => zarfAcildi[i]),
    // Seçmenin bölgesinde geçerli pusulalar (bölge listesi boş = tüm bölgeler)
    gecerliPusulalar: bolgeId ? pusulaIdleri.filter((_, i) => pusulaBolgeleri[i].length === 0 || pusulaBolgeleri[i].includes(bolgeId)) : [],
  };
}

/**
 * Bağlı seçmenin oylaması süren seçimlerde henüz kullanmadığı oyları bulur.
 * @returns {Promise<{secimId:number, ad:string, bitis:number, bekleyen:number, toplam:number}[]>}
 */
export async function oyVerebilecegimSecimler(adres, secimler) {
  if (!adres) return [];
  const sonuc = [];
  for (const s of secimler.filter((x) => x.asama === "oylama")) {
    const d = await secmenDurumuGetir(s.id, adres);
    if (!d.bolgeId) continue;
    const bekleyen = d.gecerliPusulalar.filter((p) => !d.oyKullandigiPusulalar.includes(p)).length;
    sonuc.push({ secimId: s.id, ad: s.ad, bitis: s.bitis, bekleyen, toplam: d.gecerliPusulalar.length });
  }
  return sonuc;
}

// ---------------------------------------------------------------------------
// KAYIT NOTLARI (şeffaflık paneli)
// ---------------------------------------------------------------------------

/** Seçimle ilgili tüm kayıt notlarını zincirden okur ve zaman sırasına koyar. */
export async function kayitNotlariGetir(secimId) {
  const { sozlesme, saglayici } = await baglan();
  const f = sozlesme.filters;
  const sorgu = (filtre) => olaylariOku(filtre);

  const bolgeIdleri = (await sozlesme.secimBolgeleri(secimId)).map(n);
  const bolgeAdlari = Object.fromEntries(
    await Promise.all(bolgeIdleri.map(async (id) => [id, (await sozlesme.bolgeler(id)).ad])),
  );

  const [olusturma, saat, iptal, bolge, gorevli, pusulaE, pusulaG, liste, oylar, zarflar, gizliAyar, ...yayinlar] = await Promise.all([
    sorgu(f.SecimOlusturuldu(secimId)),
    sorgu(f.SecimSaatleriGuncellendi(secimId)),
    sorgu(f.SecimIptalEdildi(secimId)),
    sorgu(f.BolgeEklendi(null, secimId)),
    sorgu(f.GorevliAtandi(null, secimId)),
    sorgu(f.PusulaEklendi(null, secimId)),
    sorgu(f.PusulaGuncellendi(null, secimId)),
    sorgu(f.SecmenListesiBaslatildi(null, secimId)),
    sorgu(f.OyVerildi(null, secimId)),
    sorgu(f.ZarfAtildi(null, secimId)),
    sorgu(f.GizliSecimAyarlandi(secimId)),
    ...bolgeIdleri.map((id) => sorgu(f.SecmenlerYayinlandi(id))),
  ]);

  const notlar = [];
  const ekle = (olay, tur, ayrinti) => notlar.push({ olay, tur, ayrinti });
  olusturma.forEach((o) => ekle(o, "Seçim oluşturuldu", o.args.ad));
  saat.forEach((o) => ekle(o, "Seçim saatleri değiştirildi", "Başlangıç/bitiş güncellendi"));
  iptal.forEach((o) => ekle(o, "Seçim iptal edildi", ""));
  bolge.forEach((o) => ekle(o, "Bölge eklendi", o.args.ad));
  gorevli.forEach((o) =>
    ekle(o, "Görevli atandı", `${bolgeAdlari[n(o.args.bolgeId)]} → ${o.args.gorevli === "0x0000000000000000000000000000000000000000" ? "görevli kaldırıldı" : kisaAdres(o.args.gorevli)}`),
  );
  pusulaE.forEach((o) => ekle(o, "Pusula eklendi", `${o.args.baslik} (${o.args.secenekler.length} seçenek)`));
  pusulaG.forEach((o) => ekle(o, "Pusula güncellendi", o.args.baslik));
  liste.forEach((o) =>
    ekle(o, "Seçmen listesi başlatıldı", `${bolgeAdlari[n(o.args.bolgeId)]} · ${n(o.args.secmenSayisi)} seçmen · sürüm ${n(o.args.listeSurumu)}`),
  );
  yayinlar.flat().forEach((o) =>
    ekle(o, "Seçmen adresleri kaydedildi", `${bolgeAdlari[n(o.args.bolgeId)]} · ${o.args.adresler.length} adres`),
  );
  const pusulaAdlari = Object.fromEntries(pusulaE.map((o) => [n(o.args.pusulaId), o.args.baslik]));
  pusulaG.forEach((o) => (pusulaAdlari[n(o.args.pusulaId)] = o.args.baslik)); // güncel başlık
  const gizli = gizliAyar.length > 0;
  gizliAyar.forEach((o) => ekle(o, "Kapalı zarf seçildi", `Zarf açma süresi ${sureMetni(n(o.args.acmaSuresi))}`));
  zarflar.forEach((o) => ekle(o, "Zarf atıldı", `${pusulaAdlari[n(o.args.pusulaId)]} · ${bolgeAdlari[n(o.args.bolgeId)]}`));
  oylar.forEach((o) =>
    ekle(o, gizli ? "Zarf açıldı · oy sayıldı" : "Oy kullanıldı", `${pusulaAdlari[n(o.args.pusulaId)]} · ${bolgeAdlari[n(o.args.bolgeId)]}`),
  );

  // Her notun zamanını (bloğun saati) ve işlemi gönderen kişiyi ekle
  const bloklar = new Map();
  await Promise.all(
    notlar.map(async (not) => {
      if (!bloklar.has(not.olay.blockNumber)) bloklar.set(not.olay.blockNumber, saglayici.getBlock(not.olay.blockNumber));
      const [blok, islem] = await Promise.all([bloklar.get(not.olay.blockNumber), not.olay.getTransaction()]);
      not.zaman = blok.timestamp;
      not.kim = islem.from;
      not.islemKodu = not.olay.transactionHash;
      not.sira = not.olay.blockNumber * 1e6 + not.olay.index;
    }),
  );

  // Oylama başladı / bitti anlarını da (zaman geldiyse) çizelgeye ekle
  await zincirSaatiniGuncelle(saglayici);
  const s = await sozlesme.secimler(secimId);
  const simdi = simdikiZaman();
  if (!s.iptal && simdi >= n(s.baslangic))
    notlar.push({ tur: "Oylama başladı", ayrinti: "Ayarlar kilitlendi", zaman: n(s.baslangic), kim: null, sira: n(s.baslangic) * 1e9 });
  // Gizli seçimde oylama sırasında zarf atılır; oylar (OyVerildi) ancak oylama bitince zarflar açıldıkça düşer
  if (!s.iptal && simdi >= n(s.bitis))
    notlar.push({
      tur: "Oylama bitti",
      ayrinti: gizli ? `${zarflar.length} zarf atıldı` : `${oylar.length} oy kullanıldı`,
      zaman: n(s.bitis),
      kim: null,
      sira: n(s.bitis) * 1e9,
    });

  return notlar.sort((a, b) => a.zaman - b.zaman || a.sira - b.sira).map(({ olay: _olay, sira: _sira, ...geri }) => geri);
}

// ---------------------------------------------------------------------------
// ŞEFFAFLIK: zaman serisi ve çift kayıt
// ---------------------------------------------------------------------------

/**
 * Seçimde kullanılan oyların zamana göre birikimi (her oy notu bir nokta).
 * @returns {Promise<{zaman:number, toplam:number}[]>}
 */
export async function oyZamanSerisi(secimId) {
  const { sozlesme } = await baglan();
  // Gizli seçimde katılım zarflarla ölçülür (oylar ancak zarflar açılınca düşer)
  const filtre = (await sozlesme.gizliOy(secimId))
    ? sozlesme.filters.ZarfAtildi(null, secimId)
    : sozlesme.filters.OyVerildi(null, secimId);
  const oylar = await olaylariOku(filtre);
  const bloklar = new Map();
  for (const o of oylar) {
    if (!bloklar.has(o.blockNumber)) bloklar.set(o.blockNumber, await blokSaati(o.blockNumber));
  }
  let toplam = 0;
  return oylar
    .map((o) => ({ zaman: bloklar.get(o.blockNumber), sira: o.blockNumber * 1e6 + o.index }))
    .sort((a, b) => a.sira - b.sira)
    .map((o) => ({ zaman: o.zaman, toplam: ++toplam }));
}

/**
 * Çift kayıt taraması: aynı adres bu seçimin birden fazla bölgesinin listesinde mi?
 * (Tehdit modeli T-14. Sürüm 0.3.0'dan itibaren sözleşme çift kaydı REDDEDER; bu tarama,
 * zincirdeki notlardan bunu herkesin bağımsızca doğrulayabilmesi içindir.)
 * @returns {Promise<{adres:string, bolgeler:string[]}[]>}
 */
export async function ciftKayitlariBul(secimId) {
  const { sozlesme } = await baglan();
  const bolgeIdleri = (await sozlesme.secimBolgeleri(secimId)).map(n);
  const adresBolgeleri = new Map(); // adres (küçük harf) → { adres, bolgeler[] }
  for (const id of bolgeIdleri) {
    const [{ adresler }, bolge] = await Promise.all([bolgeListesiniOku(id), sozlesme.bolgeler(id)]);
    for (const a of adresler) {
      const anahtar = a.toLowerCase();
      const kayit = adresBolgeleri.get(anahtar) ?? { adres: a, bolgeler: [] };
      kayit.bolgeler.push(bolge.ad);
      adresBolgeleri.set(anahtar, kayit);
    }
  }
  return [...adresBolgeleri.values()].filter((k) => k.bolgeler.length > 1);
}

// ---------------------------------------------------------------------------
// OY MAKBUZU
// ---------------------------------------------------------------------------

export const ISLEM_KODU_BICIMI = /^0x[0-9a-fA-F]{64}$/;

/**
 * İşlem koduna göre zincirdeki kaydı bulur ve ne olduğunu söyler:
 *  { tur: "oy", ...oy bilgileri }            açık oy ya da açılmış zarf (OyVerildi notu)
 *  { tur: "zarf", ...zarf bilgileri, acildi } kapalı zarf atma işlemi (oy henüz/zaten açılmış olabilir)
 *  { tur: "yok", neden }                       neden: "bulunamadi" | "beklemede" | "basarisiz" | "baskaSozlesme" | "oyDegil"
 */
export async function islemKaydiGetir(islemKodu) {
  const kod = islemKodu.trim();
  if (!ISLEM_KODU_BICIMI.test(kod)) return { tur: "yok", neden: "bicim" };
  const { sozlesme, saglayici, dagitim } = await baglan();

  const makbuz = await saglayici.getTransactionReceipt(kod);
  if (!makbuz) {
    const islem = await saglayici.getTransaction(kod);
    return { tur: "yok", neden: islem ? "beklemede" : "bulunamadi" };
  }
  const sozlesmeyeMi = makbuz.to?.toLowerCase() === dagitim.sozlesmeAdresi.toLowerCase();
  if (makbuz.status === 0) return { tur: "yok", neden: sozlesmeyeMi ? "basarisiz" : "baskaSozlesme" };

  for (const kayit of makbuz.logs) {
    if (kayit.address.toLowerCase() !== dagitim.sozlesmeAdresi.toLowerCase()) continue;
    let olay;
    try {
      olay = sozlesme.interface.parseLog(kayit);
    } catch {
      continue;
    }
    if (olay?.name !== "OyVerildi" && olay?.name !== "ZarfAtildi") continue;
    const ortak = {
      islemKodu: kod,
      blokNumarasi: makbuz.blockNumber,
      zaman: await blokSaati(makbuz.blockNumber),
      secimId: n(olay.args.secimId),
      pusulaId: n(olay.args.pusulaId),
      bolgeId: n(olay.args.bolgeId),
      secmen: olay.args.secmen,
    };
    if (olay.name === "OyVerildi") return { tur: "oy", ...ortak, secenekNo: n(olay.args.secenekNo) };
    return { tur: "zarf", ...ortak, acildi: await sozlesme.zarfAcildi(ortak.pusulaId, ortak.secmen) };
  }
  return { tur: "yok", neden: sozlesmeyeMi ? "oyDegil" : "baskaSozlesme" };
}

/** Demo için: zincirdeki en son oyun işlem kodu (yoksa null). */
export async function sonOyIslemKodu() {
  const { sozlesme } = await baglan();
  const oylar = await olaylariOku(sozlesme.filters.OyVerildi());
  return oylar.at(-1)?.transactionHash ?? null;
}


/**
 * Canlı blok şeridi için zincirdeki son blokları okur.
 * Her blok için: numara, işlem sayısı ve içinde oy olup olmadığı.
 * tur: "oy" (en az bir oy) | "islem" (oy dışı işlem) | "bos"
 */
export async function sonBloklar(adet = 14) {
  const { sozlesme, saglayici } = await baglan();
  const son = await saglayici.getBlockNumber();
  const ilk = Math.max(0, son - adet + 1);
  const [bloklar, oylar] = await Promise.all([
    Promise.all(Array.from({ length: son - ilk + 1 }, (_, i) => saglayici.getBlock(ilk + i))),
    Promise.all([
      sozlesme.queryFilter(sozlesme.filters.OyVerildi(), ilk, son),
      sozlesme.queryFilter(sozlesme.filters.ZarfAtildi(), ilk, son),
    ]).then((x) => x.flat()),
  ]);
  const oyluBloklar = new Set(oylar.map((o) => o.blockNumber));
  return bloklar.map((b) => ({
    no: b.number,
    zaman: b.timestamp,
    islemSayisi: b.transactions.length,
    tur: oyluBloklar.has(b.number) ? "oy" : b.transactions.length > 0 ? "islem" : "bos",
  }));
}

/** Zincirdeki en son blok numarası (onay sayısını hesaplamak için). */
export async function sonBlokNumarasi() {
  const { saglayici } = await baglan();
  return saglayici.getBlockNumber();
}

/**
 * Seçimin katılım oranı (0–1): her bölgede en çok oy kullanılan pusuladaki oy sayısı
 * o bölgede oy kullanan seçmen sayısı kabul edilir. Pusula bilgisi yoksa null.
 */
export function katilimHesapla(secim) {
  if (!secim.toplamSecmen || !secim.pusulalar.every((p) => p.bolgeKatilim)) return null;
  const oyKullanan = secim.bolgeler.reduce((t, b) => t + bolgeKatilimi(secim, b.id), 0);
  return { oran: oyKullanan / secim.toplamSecmen, oyKullanan };
}

// ---------------------------------------------------------------------------
// HAM OY KAYITLARI ve BLOK AYRINTISI (bağımsız sayım, oy akışı, CSV, blok gezgini)
// ---------------------------------------------------------------------------

/**
 * Bir seçimin zincirdeki tüm oy notlarını sırasıyla okur.
 * zamanlar=true ise her oyun bloğunun saati de eklenir (daha yavaş).
 * @returns {Promise<{pusulaId:number,bolgeId:number,secenekNo:number,secmen:string,blokNo:number,islemKodu:string,zaman?:number}[]>}
 */
export async function secimOylariniOku(secimId, { zamanlar = false } = {}) {
  const { sozlesme } = await baglan();
  const olaylar = await olaylariOku(sozlesme.filters.OyVerildi(null, secimId));
  const oylar = olaylar
    .map((o) => ({
      pusulaId: n(o.args.pusulaId),
      bolgeId: n(o.args.bolgeId),
      secenekNo: n(o.args.secenekNo),
      secmen: o.args.secmen,
      blokNo: o.blockNumber,
      islemKodu: o.transactionHash,
      sira: o.blockNumber * 1e6 + o.index,
    }))
    .sort((a, b) => a.sira - b.sira);
  if (zamanlar) {
    const saatler = new Map();
    await Promise.all(
      [...new Set(oylar.map((o) => o.blokNo))].map(async (b) => saatler.set(b, await blokSaati(b))),
    );
    oylar.forEach((o) => (o.zaman = saatler.get(o.blokNo)));
  }
  return oylar;
}

/** Tek bir bloğun ayrıntısı: saat, önceki bloğun kodu ve içindeki işlemler (oy olanlar işaretli). */
export async function blokAyrintisi(blokNo) {
  const { sozlesme, saglayici, dagitim } = await baglan();
  const blok = await saglayici.getBlock(blokNo, true);
  // Henüz oluşmamış (zincirin ucundan sonraki) bir blok istendiyse anlaşılır bir hata ver
  if (!blok) throw new Error(`Blok #${blokNo} henüz oluşmadı. Zincire birkaç saniyede bir yeni blok eklenir.`);
  const oylar = await sozlesme.queryFilter(sozlesme.filters.OyVerildi(), blokNo, blokNo);
  const oyIslemleri = new Map(oylar.map((o) => [o.transactionHash, o]));
  const islemler = blok.prefetchedTransactions.map((t) => {
    const oy = oyIslemleri.get(t.hash);
    const sozlesmeye = t.to && t.to.toLowerCase() === dagitim.sozlesmeAdresi.toLowerCase();
    let islev = null;
    if (sozlesmeye) {
      try {
        islev = sozlesme.interface.parseTransaction({ data: t.data })?.name ?? null;
      } catch {
        islev = null;
      }
    }
    return {
      kod: t.hash,
      kimden: t.from,
      tur: oy ? "oy" : sozlesmeye ? "sozlesme" : "diger",
      islev,
      oy: oy ? { secimId: n(oy.args.secimId), pusulaId: n(oy.args.pusulaId), bolgeId: n(oy.args.bolgeId) } : null,
    };
  });
  return {
    no: blok.number,
    zaman: blok.timestamp,
    kod: blok.hash,
    oncekiKod: blok.parentHash,
    islemler,
  };
}

/**
 * Bir bölgede oy kullanan seçmen sayısı (yaklaşık): bölgede en çok katılım olan pusuladaki
 * oy (açık oy) ya da zarf (gizli oy) sayısı.
 */
export function bolgeKatilimi(secim, bolgeId) {
  return Math.max(0, ...secim.pusulalar.map((p) => p.bolgeKatilim?.[bolgeId] ?? 0));
}

/**
 * Gizli seçimde atılan zarfları sırasıyla okur (seçim görünmez).
 * @returns {Promise<{pusulaId:number,bolgeId:number,secmen:string,blokNo:number,islemKodu:string,zaman?:number}[]>}
 */
export async function secimZarflariniOku(secimId, { zamanlar = false } = {}) {
  const { sozlesme } = await baglan();
  const olaylar = await olaylariOku(sozlesme.filters.ZarfAtildi(null, secimId));
  const zarflar = olaylar
    .map((o) => ({
      pusulaId: n(o.args.pusulaId),
      bolgeId: n(o.args.bolgeId),
      secmen: o.args.secmen,
      blokNo: o.blockNumber,
      islemKodu: o.transactionHash,
      sira: o.blockNumber * 1e6 + o.index,
    }))
    .sort((a, b) => a.sira - b.sira);
  if (zamanlar) {
    const saatler = new Map();
    await Promise.all(
      [...new Set(zarflar.map((o) => o.blokNo))].map(async (b) => saatler.set(b, await blokSaati(b))),
    );
    zarflar.forEach((o) => (o.zaman = saatler.get(o.blokNo)));
  }
  return zarflar;
}

/** Açılmış bir zarfın açılış (OyVerildi) işleminin kodu; bulunamazsa null. */
export async function zarfAcilisKodu(pusulaId, secimId, secmen) {
  const { sozlesme } = await baglan();
  const olaylar = await olaylariOku(sozlesme.filters.OyVerildi(pusulaId, secimId, secmen));
  return olaylar.at(-1)?.transactionHash ?? null;
}
