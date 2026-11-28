// BLOKZİNCİRE YAZMA YARDIMCILARI
// -----------------------------------------------------------------------------
// Birden fazla sayfanın kullandığı ortak işlem gönderme kodu.
// - islemGonder: işlemi cüzdanla gönderir, işlem kodu alınır alınmaz haber verir
//   (sayfa yenilense bile işlem izlenebilsin diye), sonra onaylanmasını bekler.
// - bekleyenIslemVar: cüzdanın henüz bloğa girmemiş bir işlemi var mı? Varsa yarım kalan
//   bir kurulumu sürdürmek tehlikelidir: o işlem sonradan onaylanırsa aynı adım iki kez yapılmış olur.
// - onayBekle: gönderilen işlemin bloğa girmesini SINIRLI süre bekler. Süre dolunca işlemin
//   GERÇEK durumu zincirden okunur; işlem hâlâ bekliyorsa "başarısız" DENMEZ, IslemBeklemede
//   hatası işlem koduyla birlikte fırlatılır (ekran "beklemede" der ve sonradan kontrol ettirir).
// -----------------------------------------------------------------------------

import { cuzdanlaCalistir } from "./cuzdan.js";
import { baglan } from "./zincir.js";

/** Bir işlemin bloğa girmesi için beklenecek en uzun süre (ms). Demo ağında işlemler anında onaylanır. */
export const ONAY_ZAMAN_ASIMI = 60_000;

/** İşlem gönderildi ama süre içinde bloğa girmedi. İşlem başarısız SAYILMAZ; durumu bilinmiyor. */
export class IslemBeklemede extends Error {
  constructor(islemKodu, agda) {
    super("İşlem henüz onaylanmadı");
    this.name = "IslemBeklemede";
    this.islemKodu = islemKodu;
    this.agda = agda; // düğüm işlemi hâlâ görüyor mu (bekleyen işlemler arasında)?
  }
}

/** Bir işlemin zincirdeki gerçek durumu: { makbuz } (bloğa girdi) ya da { makbuz: null, agda } (bekliyor / görünmüyor). */
export async function islemDurumu(islemKodu) {
  const { saglayici } = await baglan();
  const makbuz = await saglayici.getTransactionReceipt(islemKodu);
  if (makbuz) return { makbuz };
  const islem = await saglayici.getTransaction(islemKodu);
  return { makbuz: null, agda: Boolean(islem) };
}

/** Geri çevrilmiş (status 0) bir makbuz için anlaşılır hata. */
export function geriCevrildi(islemKodu) {
  const hata = new Error("İşlem blokzincirde geri çevrildi (sözleşme kuralına takıldı). Hiçbir şey kaydedilmedi.");
  hata.islemKodu = islemKodu;
  hata.geriCevrildi = true;
  return hata;
}

/**
 * Gönderilmiş bir işlemin onaylanmasını en fazla `sure` ms bekler.
 * Süre dolarsa işlemin gerçek durumuna bakar: bloğa girmişse makbuzu döner,
 * girmemişse IslemBeklemede fırlatır (işlem başarısız sayılmaz).
 */
export async function onayBekle(islem, sure = ONAY_ZAMAN_ASIMI) {
  try {
    return await islem.wait(1, sure);
  } catch (hata) {
    if (hata?.code !== "TIMEOUT") throw hata;
    const { makbuz, agda } = await islemDurumu(islem.hash);
    if (!makbuz) throw new IslemBeklemede(islem.hash, agda);
    if (makbuz.status === 0) throw geriCevrildi(islem.hash);
    return makbuz;
  }
}

/**
 * Bir yazma işlemini gönderir ve onaylanmasını bekler.
 * @param {(sozlesme) => Promise<any>} cagri
 * @param {{ islemKoduAlindi?: (kod: string) => void }} [secenekler]
 * @returns {Promise<{ makbuz: any, arayuz: any }>}
 */
export async function islemGonder(cagri, { islemKoduAlindi } = {}) {
  let arayuz;
  try {
    const islem = await cuzdanlaCalistir((sozlesme) => {
      arayuz = sozlesme.interface;
      return cagri(sozlesme);
    });
    islemKoduAlindi?.(islem.hash);
    const makbuz = await onayBekle(islem);
    return { makbuz, arayuz };
  } catch (hata) {
    hata.arayuz = arayuz; // hata mesajını çözebilmek için
    throw hata;
  }
}

/** Bir işlem makbuzundaki "…Eklendi/Olusturuldu" notundan yeni kaydın numarasını okur. */
export function olaydanNumara(arayuz, makbuz, olayAdi) {
  for (const kayit of makbuz.logs) {
    try {
      const olay = arayuz.parseLog(kayit);
      if (olay?.name === olayAdi) return Number(olay.args[0]);
    } catch {
      /* başka sözleşmenin notu */
    }
  }
  throw new Error(`${olayAdi} notu bulunamadı`);
}

/** Daha önce gönderilmiş bir işlemin makbuzunu zincirden okur (henüz onaylanmadıysa null). */
export async function makbuzuOku(islemKodu) {
  const { saglayici, sozlesme } = await baglan();
  const makbuz = await saglayici.getTransactionReceipt(islemKodu);
  return makbuz ? { makbuz, arayuz: sozlesme.interface } : null;
}

/** Adresin henüz bloğa girmemiş (bekleyen) bir işlemi var mı? */
export async function bekleyenIslemVar(adres) {
  const { saglayici } = await baglan();
  const [bekleyen, onaylanan] = await Promise.all([
    saglayici.getTransactionCount(adres, "pending"),
    saglayici.getTransactionCount(adres, "latest"),
  ]);
  return bekleyen > onaylanan;
}
