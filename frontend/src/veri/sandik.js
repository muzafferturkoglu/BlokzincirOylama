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
  return { dagitim, saglayici, sozlesme };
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
    simdi,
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

/** Tek bir sandıklı seçim (bulunamazsa null). */
export async function sandikliSecimGetir(secimId) {
  const { sozlesme, saglayici } = await sandikBaglan();
  return secimOku(sozlesme, secimId, await zincirSaati(saglayici));
}

/** Bir kurul üyesinin bir pusula/sandık için girdiği tutanağın özeti (girmediyse null). */
export async function uyeTutanakOzeti(pusulaId, sandikId, uye) {
  const { sozlesme } = await sandikBaglan();
  const ozet = await sozlesme.uyeTutanakOzeti(pusulaId, sandikId, uye);
  return /^0x0+$/.test(ozet) ? null : ozet;
}

/** Bir sandığın tutanak notlarını (kim, ne zaman, hangi sayılar) zincirden okur. */
export async function tutanakNotlari(pusulaId, sandikId) {
  const { sozlesme, dagitim, saglayici } = await sandikBaglan();
  const olaylar = await sozlesme.queryFilter(sozlesme.filters.TutanakGirildi(pusulaId, sandikId), dagitim.yuklemeBlogu);
  return Promise.all(
    olaylar.map(async (o) => ({
      uye: o.args.uye,
      ozet: o.args.ozet,
      oylar: o.args.oylar.map(n),
      gecersiz: n(o.args.gecersiz),
      zaman: (await saglayici.getBlock(o.blockNumber)).timestamp,
      islemKodu: o.transactionHash,
    })),
  );
}

/** Bir seçimin bütün (pusula × sandık) tutanaklarından kaçı kesinleşti, kaçında uyuşmazlık var. */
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
  return { toplam, kesin, uyusmazlik };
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

const SANDIK_HATALARI = {
  GecersizSayimSuresi: "Sayım süresi 1 saat ile 30 gün arasında olmalı.",
  GecersizOnayEsigi: "Onay eşiği 1 ile 5 arasında olmalı.",
  CokFazlaSandik: "Bir seçimde en fazla 100 sandık olabilir.",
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

/** Sandık sözleşmesinin hatalarını Türkçeye çevirir; diğerlerini genel çeviriciye bırakır. */
export function sandikHataMesaji(hata, arayuz) {
  let ad = hata?.revert?.name;
  const veri = hata?.data ?? hata?.info?.error?.data?.data ?? hata?.info?.error?.data ?? hata?.error?.data;
  if (!ad && arayuz && typeof veri === "string" && veri.startsWith("0x")) {
    try {
      ad = arayuz.parseError(veri)?.name;
    } catch {
      /* çözülemedi */
    }
  }
  if (ad && SANDIK_HATALARI[ad]) return SANDIK_HATALARI[ad];
  return hataMesaji(hata, arayuz);
}
