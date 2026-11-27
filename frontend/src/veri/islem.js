// BLOKZİNCİRE YAZMA YARDIMCILARI
// -----------------------------------------------------------------------------
// Birden fazla sayfanın kullandığı ortak işlem gönderme kodu.
// - islemGonder: işlemi cüzdanla gönderir, işlem kodu alınır alınmaz haber verir
//   (sayfa yenilense bile işlem izlenebilsin diye), sonra onaylanmasını bekler.
// - bekleyenIslemVar: cüzdanın henüz bloğa girmemiş bir işlemi var mı? Varsa yarım kalan
//   bir kurulumu sürdürmek tehlikelidir: o işlem sonradan onaylanırsa aynı adım iki kez yapılmış olur.
// -----------------------------------------------------------------------------

import { cuzdanlaCalistir } from "./cuzdan.js";
import { baglan } from "./zincir.js";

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
    const makbuz = await islem.wait();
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
