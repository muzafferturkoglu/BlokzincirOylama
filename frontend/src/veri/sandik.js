// SANDIK YÖNTEMİ · VERİ KATMANI
// -----------------------------------------------------------------------------
// SandikPlatformu sözleşmesiyle konuşur. Asıl platformdan (zincir.js, kaynak.js) tamamen ayrıdır:
// bağlantı bilgisini /sandik-dagitim.json dosyasından okur ("npm run sandik:kur" üretir).
//
// Bu yöntemde zincirde tek tek oy yoktur; seçmenler kâğıtla oy atar, sandık kurulu oylama
// bitince tutanağı zincire yazar. Tutanak, onay eşiği kadar kurul üyesi AYNI sayıları girince
// kesinleşir.
// -----------------------------------------------------------------------------

import { BrowserProvider, Contract, JsonRpcProvider, AbiCoder, keccak256 } from "ethers";
import { demoAginaGec, izinIste } from "./cuzdan.js";
import { bilgiHatasi, hataMesaji } from "../yardimcilar/hataMesajlari.js";

let baglantiSozu = null;
// Sözleşmenin arayüzü (ABI): reddedilen işlemlerin hata kodunu ("AyniTutanakZatenGirildi" gibi) çözmek için
let sonArayuz = null;

/** Sandık sözleşmesine (yalnızca okuma) bağlanır; bağlantı bir kez kurulur. */
export function sandikBaglan() {
  if (!baglantiSozu) {
    baglantiSozu = baglantiKur().catch((hata) => {
      baglantiSozu = null;
      throw hata;
    });
  }
  return baglantiSozu;
}

async function baglantiKur() {
  let dagitim;
  try {
    const yanit = await fetch("/sandik-dagitim.json", { cache: "no-store" });
    if (!yanit.ok) throw new Error();
    dagitim = await yanit.json();
  } catch (hata) {
    throw new Error(
      'Sandık sözleşmesinin bilgisi bulunamadı. blockchain klasöründe "npm run sandik:kur" çalıştırılmamış olabilir.',
      { cause: hata },
    );
  }
  const saglayici = new JsonRpcProvider(dagitim.rpcAdresi, undefined, { staticNetwork: true });
  try {
    if ((await saglayici.getCode(dagitim.sozlesmeAdresi)) === "0x") throw new Error("kod yok");
  } catch (hata) {
    throw new Error(
      hata.message === "kod yok"
        ? 'Sandık sözleşmesi bu ağda bulunamadı; zincir yeniden başlatılmış olabilir: "npm run sandik:kur" çalıştırın.'
        : "Sandık sözleşmesinin çalıştığı blokzincire bağlanılamadı.",
      { cause: hata },
    );
  }
  const sozlesme = new Contract(dagitim.sozlesmeAdresi, dagitim.abi, saglayici);
  sonArayuz = sozlesme.interface;
  return { dagitim, saglayici, sozlesme };
}

/** Adres çubuğundaki seçim numarası geçerli mi (1, 2, 3 …)? "abc", "1.5", "-1" gibi değerler geçersizdir. */
export function gecerliSecimNo(deger) {
  const sayi = Number(deger);
  return /^\d+$/.test(String(deger ?? "").trim()) && Number.isSafeInteger(sayi) && sayi >= 1 ? sayi : null;
}

// ---------------------------------------------------------------------------
// AŞAMA
// ---------------------------------------------------------------------------

/**
 * Sandıklı seçimin aşaması:
 *   "iptal" | "hazirlik" (oylama başlamadı) | "oylama" (kâğıtla oy atılıyor)
 *   | "sayim" (oylama bitti, kurullar tutanak giriyor) | "bitti" (sayım süresi doldu)
 */
export function sandikAsamasi(secim, simdi) {
  if (secim.iptal) return "iptal";
  if (simdi < secim.baslangic) return "hazirlik";
  if (simdi < secim.bitis) return "oylama";
  if (simdi < secim.sayimBitis) return "sayim";
  return "bitti";
}

export const ASAMA_ADLARI = {
  iptal: "İptal edildi",
  hazirlik: "Hazırlık",
  oylama: "Oylama sandıklarda",
  sayim: "Sayım sürüyor",
  bitti: "Sayım bitti",
};

// ---------------------------------------------------------------------------
// OKUMA
// ---------------------------------------------------------------------------

const n = (x) => Number(x);

async function secimOku(sozlesme, secimId, simdi) {
  const s = await sozlesme.secimler(secimId);
  if (s.yonetici === "0x0000000000000000000000000000000000000000") return null;

  const sandikIdleri = (await sozlesme.secimSandiklari(secimId)).map(n);
  const pusulaIdleri = (await sozlesme.secimPusulalari(secimId)).map(n);

  const sandiklar = await Promise.all(
    sandikIdleri.map(async (id) => {
      const b = await sozlesme.sandikBilgisi(id);
      return { id, ad: b.ad, kayitliSecmen: n(b.kayitliSecmen), kurul: [...b.kurul] };
    }),
  );

  const pusulalar = await Promise.all(
    pusulaIdleri.map(async (id) => {
      const [p, sonuclar, gecerli, gecersiz, kesinSandik] = await Promise.all([
        sozlesme.pusulaBilgisi(id),
        sozlesme.oySonuclari(id),
        sozlesme.toplamGecerliOy(id),
        sozlesme.toplamGecersizOy(id),
        sozlesme.kesinSandikSayisi(id),
      ]);
      const secilen = p.sandiklar.map(n);
      const gecerliSandiklar = secilen.length === 0 ? sandikIdleri : secilen;
      const tutanaklar = {};
      await Promise.all(
        gecerliSandiklar.map(async (sid) => {
          const d = await sozlesme.tutanakDurumu(id, sid);
          const t = { girenUye: n(d.girenUye), enCokOnay: n(d.enCokOnay), uyusmazlik: d.uyusmazlik, kesin: d.kesin };
          if (d.kesin) {
            const k = await sozlesme.kesinTutanak(id, sid);
            Object.assign(t, { oylar: k.oylar.map(n), gecersiz: n(k.gecersiz), belgeOzeti: k.belgeOzeti, zaman: n(k.zaman) });
            t.ozet = tutanakOzeti(t.oylar, t.gecersiz, t.belgeOzeti);
          }
          tutanaklar[sid] = t;
        }),
      );
      return {
        id,
        baslik: p.baslik,
        tur: n(p.tur) === 1 ? "referandum" : "aday",
        secenekler: [...p.secenekler],
        sandiklar: secilen,
        gecerliSandiklar,
        sonuclar: sonuclar.map(n),
        gecerli: n(gecerli),
        gecersiz: n(gecersiz),
        kesinSandik: n(kesinSandik),
        tutanaklar,
      };
    }),
  );

  const secim = {
    id: n(secimId),
    ad: s.ad,
    yonetici: s.yonetici,
    baslangic: n(s.baslangic),
    bitis: n(s.bitis),
    sayimSuresi: n(s.sayimSuresi),
    sayimBitis: n(s.bitis) + n(s.sayimSuresi),
    onayEsigi: n(s.onayEsigi),
    iptal: s.iptal,
    sandiklar,
    pusulalar,
    toplamSecmen: sandiklar.reduce((t, b) => t + b.kayitliSecmen, 0),
    simdi, // okunduğu andaki zincir saati
    okunma: Date.now(), // okunduğu andaki bilgisayar saati (geri sayımlar zincir saatini buradan yürütür)
  };
  secim.asama = sandikAsamasi(secim, simdi);
  return secim;
}

async function zincirSaati(saglayici) {
  return (await saglayici.getBlock("latest")).timestamp;
}

/** Bütün sandıklı seçimler (en yenisi önce). */
export async function sandikliSecimleriGetir() {
  const { sozlesme, saglayici } = await sandikBaglan();
  const [adet, simdi] = await Promise.all([sozlesme.secimSayisi(), zincirSaati(saglayici)]);
  const idler = Array.from({ length: n(adet) }, (_, i) => n(adet) - i);
  return (await Promise.all(idler.map((id) => secimOku(sozlesme, id, simdi)))).filter(Boolean);
}

/** Tek bir sandıklı seçim (bulunamazsa ya da numara geçersizse null). */
export async function sandikliSecimGetir(secimId) {
  const no = gecerliSecimNo(secimId);
  if (no === null) return null;
  const { sozlesme, saglayici } = await sandikBaglan();
  return secimOku(sozlesme, no, await zincirSaati(saglayici));
}

/** Bir kurul üyesinin bir pusula/sandık için girdiği tutanağın özeti (girmediyse null). */
export async function uyeTutanakOzeti(pusulaId, sandikId, uye) {
  const { sozlesme } = await sandikBaglan();
  const ozet = await sozlesme.uyeTutanakOzeti(pusulaId, sandikId, uye);
  return /^0x0+$/.test(ozet) ? null : ozet;
}

// ---------------------------------------------------------------------------
// TUTANAK GİRİŞLERİ (zincirdeki "TutanakGirildi" kayıtları: kim, ne zaman, hangi sayılar)
// ---------------------------------------------------------------------------

const sirala = (liste) => liste.sort((a, b) => a.blok - b.blok || a.sira - b.sira);

/** Zincir kaydını sade bir nesneye çevirir; blok zamanları aynı okumada bir kez sorulur. */
async function girisNesnesi(o, saglayici, bloklar) {
  if (!bloklar.has(o.blockNumber)) bloklar.set(o.blockNumber, saglayici.getBlock(o.blockNumber).then((b) => b.timestamp));
  return {
    pusulaId: n(o.args.pusulaId),
    sandikId: n(o.args.sandikId),
    uye: o.args.uye,
    ozet: o.args.ozet,
    oylar: o.args.oylar.map(n),
    gecersiz: n(o.args.gecersiz),
    belgeOzeti: o.args.belgeOzeti,
    zaman: await bloklar.get(o.blockNumber),
    blok: o.blockNumber,
    sira: o.index,
    islemKodu: o.transactionHash,
  };
}

/** Bir sandığın bir pusuladaki tutanak girişleri (zaman sırasıyla). */
export async function tutanakNotlari(pusulaId, sandikId) {
  const { sozlesme, dagitim, saglayici } = await sandikBaglan();
  const olaylar = await sozlesme.queryFilter(sozlesme.filters.TutanakGirildi(pusulaId, sandikId), dagitim.yuklemeBlogu);
  const bloklar = new Map();
  return sirala(await Promise.all(olaylar.map((o) => girisNesnesi(o, saglayici, bloklar))));
}

/** Bir seçimin bütün tutanak girişleri: { "pusulaId-sandikId": [girişler, zaman sırasıyla] }. */
export async function secimTutanakNotlari(secim) {
  const { sozlesme, dagitim, saglayici } = await sandikBaglan();
  const bloklar = new Map();
  const gruplar = {};
  await Promise.all(
    secim.pusulalar.map(async (p) => {
      const olaylar = await sozlesme.queryFilter(sozlesme.filters.TutanakGirildi(p.id), dagitim.yuklemeBlogu);
      for (const g of await Promise.all(olaylar.map((o) => girisNesnesi(o, saglayici, bloklar))))
        (gruplar[`${g.pusulaId}-${g.sandikId}`] ??= []).push(g);
    }),
  );
  for (const anahtar in gruplar) sirala(gruplar[anahtar]);
  return gruplar;
}

/** Her kurul üyesinin SON girişi (üye düzeltme yaptıysa eskisi geçmez). */
export function sonGirisler(girisler = []) {
  const son = new Map();
  for (const g of girisler) son.set(g.uye.toLowerCase(), g);
  return [...son.values()];
}

// ---------------------------------------------------------------------------
// SAYIMI KENDİN YAP (bağımsız doğrulama)
// ---------------------------------------------------------------------------

/**
 * Tutanak girişlerinden, sözleşmenin sonucuna HİÇ bakmadan, hangi tutanağın kesinleştiğini ve
 * sonuçları yeniden hesaplar; sonra sözleşmenin açıkladığıyla karşılaştırır. Sözleşmenin kuralı
 * aynen uygulanır: her üyenin son girişi geçerlidir; aynı sayıları onay eşiği kadar üye girince
 * tutanak kesinleşir. Ayrıca her girişin özeti, girilen sayılardan yeniden hesaplanıp kayıttakiyle
 * karşılaştırılır (sayılarla özet tutmuyorsa kayıt "bozuk" sayılır).
 * @returns {{ pusulalar: Array, girisSayisi: number, bozukOzet: number, hepsiAyni: boolean }}
 */
export function tutanaklariYenidenSay(secim, gruplar) {
  let girisSayisi = 0;
  let bozukOzet = 0;
  const pusulalar = secim.pusulalar.map((p) => {
    const oylar = p.secenekler.map(() => 0);
    let gecersiz = 0;
    let kesinSandik = 0;
    const sandiklar = {};
    for (const sid of p.gecerliSandiklar) {
      const uyeOzeti = new Map();
      const onay = new Map();
      let kesin = null;
      for (const g of gruplar[`${p.id}-${sid}`] ?? []) {
        girisSayisi += 1;
        if (tutanakOzeti(g.oylar, g.gecersiz, g.belgeOzeti) !== g.ozet.toLowerCase()) {
          bozukOzet += 1;
          continue;
        }
        if (kesin) continue; // kesinleşen tutanağa sonradan giriş olamaz (sözleşme reddeder)
        const uye = g.uye.toLowerCase();
        const eski = uyeOzeti.get(uye);
        if (eski) onay.set(eski, onay.get(eski) - 1);
        uyeOzeti.set(uye, g.ozet);
        onay.set(g.ozet, (onay.get(g.ozet) ?? 0) + 1);
        if (onay.get(g.ozet) >= secim.onayEsigi) kesin = g;
      }
      sandiklar[sid] = kesin ? { kesin: true, oylar: kesin.oylar, gecersiz: kesin.gecersiz } : { kesin: false };
      if (kesin) {
        kesinSandik += 1;
        kesin.oylar.forEach((x, i) => (oylar[i] += x));
        gecersiz += kesin.gecersiz;
      }
    }
    const ayni =
      oylar.every((x, i) => x === p.sonuclar[i]) &&
      gecersiz === p.gecersiz &&
      kesinSandik === p.kesinSandik &&
      p.gecerliSandiklar.every((sid) => sandiklar[sid].kesin === Boolean(p.tutanaklar[sid]?.kesin));
    return { id: p.id, oylar, gecersiz, kesinSandik, sandiklar, ayni };
  });
  return { pusulalar, girisSayisi, bozukOzet, hepsiAyni: bozukOzet === 0 && pusulalar.every((p) => p.ayni) };
}

// ---------------------------------------------------------------------------
// ÖZET SAYILAR
// ---------------------------------------------------------------------------

/**
 * Bir seçimin bütün (pusula × sandık) tutanakları: kaçı kesinleşti, kaçında uyuşmazlık var,
 * sayım süresi dolduğu için kaçı hiç kesinleşmedi (sonuca dahil edilmedi).
 */
export function tutanakSayilari(secim) {
  let toplam = 0;
  let kesin = 0;
  let uyusmazlik = 0;
  for (const p of secim.pusulalar) {
    for (const sid of p.gecerliSandiklar) {
      toplam += 1;
      const t = p.tutanaklar[sid];
      if (t?.kesin) kesin += 1;
      else if (t?.uyusmazlik) uyusmazlik += 1;
    }
  }
  const kesinlesmedi = secim.asama === "bitti" ? toplam - kesin : 0;
  return { toplam, kesin, uyusmazlik, kesinlesmedi };
}

/**
 * Sandık sandık durum: sandıktaki bütün pusulaların tutanağı kesin mi, uyuşmazlık var mı,
 * kaç oy kullanılmış (kesin tutanaklardaki en yüksek "oylar + geçersiz"; her seçmen her pusulaya oy atar).
 */
export function sandikOzetleri(secim) {
  return secim.sandiklar.map((sandik) => {
    const tutanaklar = secim.pusulalar
      .filter((p) => p.gecerliSandiklar.includes(sandik.id))
      .map((p) => p.tutanaklar[sandik.id] ?? {});
    const kesin = tutanaklar.filter((t) => t.kesin);
    const kullanilan = Math.max(0, ...kesin.map((t) => t.oylar.reduce((a, b) => a + b, 0) + t.gecersiz));
    return {
      sandik,
      pusulaSayisi: tutanaklar.length,
      kesin: kesin.length,
      tamam: tutanaklar.length > 0 && kesin.length === tutanaklar.length,
      uyusmazlik: tutanaklar.some((t) => !t.kesin && t.uyusmazlik),
      giren: tutanaklar.some((t) => t.girenUye > 0),
      kullanilan,
    };
  });
}

// ---------------------------------------------------------------------------
// KURUL GÖREVLERİ (Cüzdanım)
// ---------------------------------------------------------------------------

/**
 * Bir cüzdanın üyesi olduğu sandık kurulları ve her pusulada ne yapması gerektiği.
 * bekliyor: sayım sürüyor, tutanak kesinleşmedi ve üye ya hiç girmedi ya da uyuşmazlık var.
 */
export async function kurulGorevleri(adres) {
  const kucuk = adres.toLowerCase();
  const [secimler, { sozlesme }] = await Promise.all([sandikliSecimleriGetir(), sandikBaglan()]);
  const gorevler = [];
  for (const secim of secimler) {
    if (secim.asama === "iptal") continue;
    for (const sandik of secim.sandiklar) {
      if (!sandik.kurul.some((u) => u.toLowerCase() === kucuk)) continue;
      const pusulalar = await Promise.all(
        secim.pusulalar
          .filter((p) => p.gecerliSandiklar.includes(sandik.id))
          .map(async (p) => {
            const tutanak = p.tutanaklar[sandik.id] ?? {};
            const girdi = !/^0x0+$/.test(await sozlesme.uyeTutanakOzeti(p.id, sandik.id, adres));
            const bekliyor = secim.asama === "sayim" && !tutanak.kesin && (!girdi || tutanak.uyusmazlik);
            return { pusula: p, tutanak, girdi, bekliyor };
          }),
      );
      gorevler.push({ secim, sandik, pusulalar, bekleyen: pusulalar.filter((x) => x.bekliyor).length });
    }
  }
  return gorevler;
}

// ---------------------------------------------------------------------------
// ÖZETLER
// ---------------------------------------------------------------------------

/** Sözleşmedeki tutanakOzeti ile birebir aynı hesap. */
export function tutanakOzeti(oylar, gecersiz, belgeOzeti) {
  return keccak256(AbiCoder.defaultAbiCoder().encode(["uint256[]", "uint256", "bytes32"], [oylar, gecersiz, belgeOzeti]));
}

/** Bir dosyanın (tutanak fotoğrafı) parmak izi. Dosya hiçbir yere gönderilmez; tarayıcıda hesaplanır. */
export async function dosyaOzeti(dosya) {
  return keccak256(new Uint8Array(await dosya.arrayBuffer()));
}

export const BOS_OZET = "0x" + "0".repeat(64);

// ---------------------------------------------------------------------------
// YAZMA (cüzdanla)
// ---------------------------------------------------------------------------

function yetkiHatasiMi(hata) {
  const kodlar = [hata?.code, hata?.info?.error?.code, hata?.error?.code];
  const metin = `${hata?.message ?? ""} ${hata?.info?.error?.message ?? ""}`;
  return kodlar.includes(4100) || metin.includes("has not been authorized");
}

/**
 * Sandık sözleşmesine yazan bir işlemi bağlı cüzdanla çalıştırır.
 * Güvenlik: cüzdanın bağlı olduğu ağda bu adreste GERÇEKTEN sandık sözleşmesi var mı diye bakılır
 * (aynı adreste başka bir ağda başka bir sözleşme olabilir); yoksa işlem gönderilmez.
 */
export async function sandikCuzdanlaCalistir(islem) {
  if (typeof window === "undefined" || !window.ethereum) throw bilgiHatasi("Bu işlem için MetaMask gerekli.");
  await demoAginaGec();
  const yap = async () => {
    const { dagitim, saglayici } = await sandikBaglan();
    const cuzdanSaglayici = new BrowserProvider(window.ethereum);
    const [cuzdandaki, beklenen] = await Promise.all([
      cuzdanSaglayici.getCode(dagitim.sozlesmeAdresi),
      saglayici.getCode(dagitim.sozlesmeAdresi),
    ]);
    if (cuzdandaki !== beklenen)
      throw bilgiHatasi(
        "Cüzdanınız sandık sözleşmesinin çalıştığı ağa bağlı değil; işlem gönderilmedi. Cüzdandaki demo ağının adresini kontrol edin.",
      );
    const imzalayici = await cuzdanSaglayici.getSigner();
    return islem(new Contract(dagitim.sozlesmeAdresi, dagitim.abi, imzalayici));
  };
  try {
    return await yap();
  } catch (hata) {
    if (!yetkiHatasiMi(hata)) throw hata;
    await izinIste();
    return await yap();
  }
}

/** İşlemi gönderir, bloğa girmesini bekler; geri çevrilirse anlaşılır hata fırlatır. Makbuzu döndürür. */
export async function sandikIslemi(cagri) {
  return sandikCuzdanlaCalistir(async (sozlesme) => {
    const islem = await cagri(sozlesme);
    const makbuz = await islem.wait();
    if (!makbuz || makbuz.status !== 1)
      throw bilgiHatasi("İşlem blokzincirde geri çevrildi; hiçbir şey kaydedilmedi.");
    return { makbuz, sozlesme };
  });
}

/** Makbuzdaki bir olayın ilk (numara) alanını okur: ör. SandikEklendi → sandikId. */
export function olayNumarasi(sozlesme, makbuz, olayAdi) {
  for (const kayit of makbuz.logs) {
    try {
      const olay = sozlesme.interface.parseLog(kayit);
      if (olay?.name === olayAdi) return Number(olay.args[0]);
    } catch {
      /* başka bir olay */
    }
  }
  throw new Error(`${olayAdi} olayı makbuzda bulunamadı.`);
}

/** Sandık zincirinin saati (saniye). */
export async function sandikZincirSaati() {
  const { saglayici } = await sandikBaglan();
  return zincirSaati(saglayici);
}

// Sözleşmenin BÜTÜN hata adlarının karşılığı (SandikPlatformu.sol → HATALAR)
export const SANDIK_HATALARI = {
  AdBosOlamaz: "Ad ya da başlık boş bırakılamaz.",
  MetinCokUzun: "Ad, başlık ya da seçenek çok uzun: en fazla 200 bayt olabilir (Türkçe harflerin bir kısmı 2 bayt sayılır).",
  BaslangicGelecekteOlmali: "Oylamanın başlangıcı gelecekte olmalı.",
  BitisBaslangictanSonraOlmali: "Oylamanın bitişi başlangıçtan sonra olmalı.",
  SecimBulunamadi: "Böyle bir sandıklı seçim yok.",
  YalnizcaYonetici: "Bu işlemi yalnızca seçimi kuran yönetici yapabilir.",
  SecimIptalEdilmis: "Bu seçim iptal edilmiş.",
  SecimBasladi: "Oylama başladı; seçimin sandıkları ve pusulaları artık değiştirilemez.",
  CokFazlaPusula: "Bir seçimde en fazla 100 pusula olabilir.",
  GecersizSecenekSayisi: "Pusulada 2 ile 50 arasında seçenek olmalı.",
  SecenekBosOlamaz: "Boş seçenek olamaz.",
  PusulaBulunamadi: "Böyle bir pusula yok.",
  GecersizSayimSuresi: "Sayım süresi 1 saat ile 30 gün arasında olmalı.",
  GecersizOnayEsigi: "Onay eşiği 1 ile 5 arasında olmalı.",
  CokFazlaSandik: "Bir seçimde en fazla 100 sandık olabilir.",
  SecmenSayisiSifirOlamaz: "Sandığa kayıtlı seçmen sayısı en az 1 olmalı.",
  KurulEsiktenKucuk: "Sandık kurulunda en az onay eşiği kadar üye olmalı.",
  KurulCokBuyuk: "Bir sandık kurulunda en fazla 5 üye olabilir.",
  GecersizKurulUyesi: "Kurul üyesi adreslerinden biri geçersiz.",
  KurulUyesiTekrarlandi: "Aynı kurul üyesi iki kez yazılmış.",
  SandikBulunamadi: "Böyle bir sandık yok.",
  SandikBaskaSecimde: "Bu sandık başka bir seçime ait.",
  SandikTekrarlandi: "Pusulanın sandık listesinde aynı sandık iki kez var.",
  PusulaBuSandiktaGecersiz: "Bu pusula bu sandıkta geçerli değil.",
  YalnizcaKurulUyesi: "Bu sandığın tutanağını yalnızca sandık kurulunun üyeleri girebilir.",
  SayimHenuzBaslamadi: "Oylama henüz bitmedi; tutanak oylama bittikten sonra girilir.",
  SayimSuresiDoldu: "Sayım süresi doldu; artık tutanak girilemez.",
  OySayisiUyusmuyor: "Her seçenek için bir sayı girilmeli.",
  KayitliSecmendenFazlaOy: "Oyların ve geçersiz oyların toplamı sandığa kayıtlı seçmen sayısını geçemez.",
  TutanakZatenKesin: "Bu tutanak zaten kesinleşti; artık değiştirilemez.",
  AyniTutanakZatenGirildi: "Bu sayıları zaten girdiniz.",
};

/**
 * Sandık sözleşmesinin hatalarını Türkçeye çevirir; diğerlerini genel çeviriciye bırakır.
 * Arayüz verilmezse sözleşmeye bağlanırken saklanan arayüz kullanılır: cüzdan, reddedilen işlemin
 * hata kodunu yalnızca ham veri ("0x…") olarak döndürür; ad, ancak sözleşmenin arayüzüyle çözülür.
 */
export function sandikHataMesaji(hata, arayuz = sonArayuz) {
  let ad = hata?.revert?.name;
  const veriler = [hata?.data, hata?.info?.error?.data?.data, hata?.info?.error?.data, hata?.error?.data];
  for (const veri of veriler) {
    if (ad || !arayuz || typeof veri !== "string" || !veri.startsWith("0x")) continue;
    try {
      ad = arayuz.parseError(veri)?.name;
    } catch {
      /* çözülemedi */
    }
  }
  if (!ad) {
    // Son çare: bazı cüzdanlar hatanın adını yalnızca metinde verir ("custom error 'AyniTutanakZatenGirildi()'")
    const metin = `${hata?.message ?? ""} ${hata?.info?.error?.message ?? ""} ${hata?.error?.message ?? ""}`;
    ad = metin.match(/custom error '?(\w+)\(/)?.[1];
  }
  if (ad && SANDIK_HATALARI[ad]) return SANDIK_HATALARI[ad];
  return hataMesaji(hata, arayuz);
}

/** Hata, kullanıcının işlemi cüzdanda reddetmesinden mi kaynaklanıyor? */
export function reddedildiMi(hata) {
  return hata?.code === "ACTION_REJECTED" || hata?.code === 4001 || hata?.info?.error?.code === 4001 || hata?.error?.code === 4001;
}
