// GİZLİ OY (KAPALI ZARF) — tarayıcı tarafı
// -----------------------------------------------------------------------------
// Zarf = keccak256( abi.encode(pusulaId, seçmen, seçenekNo, gizliŞifre) )
// Bu hesap akıllı sözleşmedeki zarfKodu() ile birebir aynıdır (testlerle doğrulandı).
//
// Gizli şifre tarayıcıda rastgele üretilir ve HİÇBİR YERE GÖNDERİLMEZ:
//  - tarayıcıda saklanır (localStorage), ve
//  - seçmene "açma kodu" olarak verilir (makbuzda, QR kodunda).
// Oylama bitince zarfı açmak için bu kod gerekir; kaybolursa oy sayılamaz.
// -----------------------------------------------------------------------------

import { AbiCoder, getAddress, hexlify, keccak256, randomBytes } from "ethers";
import { baglan } from "./zincir.js";

const ONEK = "AS1"; // açma kodu biçiminin sürümü

/** Zarfın parmak izini hesaplar (sözleşmedeki zarfKodu ile aynı). */
export function zarfHesapla(pusulaId, secmen, secenekNo, sifre) {
  return keccak256(
    AbiCoder.defaultAbiCoder().encode(["uint256", "address", "uint256", "bytes32"], [pusulaId, secmen, secenekNo, sifre]),
  );
}

/** Yeni bir zarf hazırlar: rastgele gizli şifre + parmak izi + açma kodu. */
export function zarfHazirla(pusulaId, secmen, secenekNo) {
  const sifre = hexlify(randomBytes(32));
  return {
    sifre,
    zarf: zarfHesapla(pusulaId, secmen, secenekNo, sifre),
    acmaKodu: acmaKoduYap({ pusulaId, secmen, secenekNo, sifre }),
  };
}

/** Açma kodu: zarfı açmak için gereken her şey tek satırda. Ör. AS1.4.0xabc….1.0x9f… */
export function acmaKoduYap({ pusulaId, secmen, secenekNo, sifre }) {
  return [ONEK, pusulaId, getAddress(secmen), secenekNo, sifre].join(".");
}

/** Açma kodunu çözer; biçim yanlışsa null döner. */
export function acmaKodunuCoz(kod) {
  const parcalar = String(kod ?? "").trim().split(".");
  if (parcalar.length !== 5 || parcalar[0] !== ONEK) return null;
  const [, pusulaId, secmen, secenekNo, sifre] = parcalar;
  if (!/^\d+$/.test(pusulaId) || !/^\d+$/.test(secenekNo) || !/^0x[0-9a-fA-F]{64}$/.test(sifre)) return null;
  try {
    return { pusulaId: Number(pusulaId), secmen: getAddress(secmen), secenekNo: Number(secenekNo), sifre };
  } catch {
    return null;
  }
}

// ---- Tarayıcıda saklama ----
// Anahtar, sözleşme adresinin yanında sözleşmenin yüklendiği bloğun KODUNU (hash) da içerir. Demo ağı
// yeniden başlatılınca sözleşme çoğu zaman aynı adrese yüklenir; blok kodu ise her seferinde farklıdır.
// Böylece eski bir demodan kalan açma kodu yeni demodaki aynı numaralı pusulaya karışmaz.
// Not: Açma kodu bu tarayıcıda düz metin olarak durur (tek tıkla açabilmek için). Bilgisayara erişen biri
// zarfın içindeki seçimi oylama bitmeden görebilir; ortak bilgisayarda oy verenler makbuzu saklayıp
// tarayıcı verisini silmelidir (bkz. tehdit modeli G-08).
let kurulumKimligi = null;
async function kurulumKimliginiAl() {
  if (!kurulumKimligi) {
    kurulumKimligi = (async () => {
      const { dagitim, saglayici } = await baglan();
      const blok = await saglayici.getBlock(dagitim.yuklemeBlogu);
      return `${dagitim.sozlesmeAdresi.toLowerCase()}:${blok?.hash ?? dagitim.yuklemeBlogu}`;
    })().catch((hata) => {
      kurulumKimligi = null;
      throw hata;
    });
  }
  return kurulumKimligi;
}

async function anahtar(pusulaId, secmen) {
  return `aciksandik-zarf:${await kurulumKimliginiAl()}:${pusulaId}:${secmen.toLowerCase()}`;
}

/** Açma kodunu ve seçilen seçeneğin adını tarayıcıya kaydeder. */
export async function zarfiSakla(pusulaId, secmen, kayit) {
  try {
    localStorage.setItem(await anahtar(pusulaId, secmen), JSON.stringify(kayit));
    return true;
  } catch {
    return false; // gizli sekme vb.: yalnızca makbuzdaki kod kalır
  }
}

/** Tarayıcıda saklanan açma kodunu okur: { acmaKodu, secenek } ya da null. */
export async function sakliZarf(pusulaId, secmen) {
  try {
    const metin = localStorage.getItem(await anahtar(pusulaId, secmen));
    return metin ? JSON.parse(metin) : null;
  } catch {
    return null;
  }
}
