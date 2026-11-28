// Seçim formunun kontrolleri.
// Kurallar akıllı sözleşmedeki kurallarla aynıdır (sözleşme sürümü 0.3.1). Amaç, kullanıcının hatayı
// işlem göndermeden (ve ücret ödemeden) önce görmesidir. Son söz yine sözleşmededir:
// site kontrolü atlatılsa bile sözleşme kuralı çiğneyen işlemi reddeder.
// Site bazı noktalarda sözleşmeden daha titizdir: aynı seçenek kontrolünde Türkçe harf farklarını
// (İ/ı/i, Ş/ş…) ve fazla boşlukları da yok sayar; sözleşme yalnızca İngilizce harflerde büyük/küçük harfe bakar.

import { sadeMetin } from "./bicim.js";

export const EN_AZ_SECENEK = 2; // sözleşmedeki EN_AZ_SECENEK
export const EN_FAZLA_SECENEK = 50; // sözleşmedeki EN_FAZLA_SECENEK
export const EN_FAZLA_METIN = 200; // sözleşmedeki EN_FAZLA_METIN (UTF-8 bayt)
export const EN_FAZLA_BOLGE = 100; // sözleşmedeki EN_FAZLA_BOLGE (seçim başına)
export const EN_FAZLA_PUSULA = 100; // sözleşmedeki EN_FAZLA_PUSULA (seçim başına)
export const EN_AZ_ACMA_SAAT = 1; // sözleşmedeki EN_AZ_ACMA_SURESI (1 saat)
export const EN_FAZLA_ACMA_SAAT = 30 * 24; // sözleşmedeki EN_FAZLA_ACMA_SURESI (30 gün)
export const EN_GEC_TARIH = "9999-12-31T23:59"; // tarih kutularının üst sınırı (dört haneli yıl)
const EN_GEC_SANIYE = Date.UTC(10000, 0, 1) / 1000;

/** Metin kutusundaki seçenekleri satırlara böler (boş satırları atar). */
export function secenekleriAyir(metin) {
  return metin
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Metnin UTF-8 bayt uzunluğu (sözleşme uzunluğu bayt olarak sayar; ş, ğ, İ gibi harfler 2 bayttır). */
export function baytUzunlugu(metin) {
  return new TextEncoder().encode(metin).length;
}

/** Metin sözleşmenin uzunluk sınırını aşıyorsa açıklama, aşmıyorsa null. */
export function uzunlukHatasi(metin, ad) {
  const bayt = baytUzunlugu(metin.trim());
  return bayt > EN_FAZLA_METIN
    ? `${ad} çok uzun: en fazla ${EN_FAZLA_METIN} bayt olabilir (şu an ${bayt}; Türkçe harflerin bir kısmı 2 bayt sayılır).`
    : null;
}

/** Aynı sayılan iki seçenek varsa ikincisini döndürür ("Evet"/"evet", "İSTANBUL"/"istanbul"). */
export function ayniSecenek(secenekler) {
  const gorulen = new Map();
  for (const s of secenekler) {
    const anahtar = sadeMetin(s);
    if (gorulen.has(anahtar)) return { ilk: gorulen.get(anahtar), ikinci: s };
    gorulen.set(anahtar, s);
  }
  return null;
}

/** Bir tarih kutusunun değeri (saniye) geçerli mi? Değilse açıklama döner. */
export function tarihHatasi(saniye, ad) {
  if (Number.isNaN(saniye) || saniye === Infinity || saniye >= EN_GEC_SANIYE) return `${ad} geçerli bir tarih değil.`;
  if (!saniye) return `${ad} seçilmeli.`;
  return null;
}

/** Pusula başlığı ve seçeneklerinin hataları (seçim oluşturma ve yönetici ayarları ortak kullanır). */
export function pusulaKurallari(baslik, secenekler, ad) {
  const hatalar = [];
  if (!baslik.trim()) hatalar.push(`${ad}: başlık boş olamaz.`);
  const baslikUzun = uzunlukHatasi(baslik, `${ad}: başlık`);
  if (baslikUzun) hatalar.push(baslikUzun);
  if (secenekler.length < EN_AZ_SECENEK || secenekler.length > EN_FAZLA_SECENEK)
    hatalar.push(`${ad}: ${EN_AZ_SECENEK} ile ${EN_FAZLA_SECENEK} arasında seçenek olmalı (şu an ${secenekler.length}).`);
  const uzun = secenekler.find((s) => baytUzunlugu(s) > EN_FAZLA_METIN);
  if (uzun) hatalar.push(uzunlukHatasi(uzun, `${ad}: “${uzun.slice(0, 24)}…” seçeneği`));
  const ayni = ayniSecenek(secenekler);
  if (ayni)
    hatalar.push(
      ayni.ilk === ayni.ikinci
        ? `${ad}: “${ayni.ikinci}” seçeneği iki kez yazılmış.`
        : `${ad}: “${ayni.ilk}” ile “${ayni.ikinci}” aynı seçenek sayılır (büyük/küçük harf ve Türkçe harf farkı yok sayılır).`,
    );
  return hatalar;
}

/**
 * Seçim formunu kontrol eder. Hata yoksa boş liste döner.
 * @param {object} form  { ad, baslangic (saniye), bitis (saniye), bolgeler: [ad], pusulalar: [{baslik, secenekler:[...]}], acmaSaat? }
 * @param {number} simdi şimdiki zaman (saniye)
 */
export function secimFormunuDogrula(form, simdi) {
  const hatalar = [];

  if (!form.ad.trim()) hatalar.push("Seçimin adı boş olamaz.");
  const adUzun = uzunlukHatasi(form.ad, "Seçimin adı");
  if (adUzun) hatalar.push(adUzun);

  const baslangicHatasi = tarihHatasi(form.baslangic, "Başlangıç zamanı");
  const bitisHatasi = tarihHatasi(form.bitis, "Bitiş zamanı");
  if (baslangicHatasi) hatalar.push(baslangicHatasi);
  else if (form.baslangic <= simdi) hatalar.push("Başlangıç zamanı gelecekte olmalı.");
  if (bitisHatasi) hatalar.push(bitisHatasi);
  else if (!baslangicHatasi && form.bitis <= form.baslangic) hatalar.push("Bitiş zamanı başlangıçtan sonra olmalı.");

  if (form.acmaSaat !== undefined && !(form.acmaSaat >= EN_AZ_ACMA_SAAT && form.acmaSaat <= EN_FAZLA_ACMA_SAAT))
    hatalar.push(`Zarf açma süresi ${EN_AZ_ACMA_SAAT} saat ile ${EN_FAZLA_ACMA_SAAT / 24} gün arasında olmalı.`);

  if (form.bolgeler.length === 0) hatalar.push("En az bir bölge olmalı (küçük seçimlerde tek bölge yeterli).");
  if (form.bolgeler.length > EN_FAZLA_BOLGE) hatalar.push(`Bir seçimde en fazla ${EN_FAZLA_BOLGE} bölge olabilir (şu an ${form.bolgeler.length}).`);
  form.bolgeler.forEach((ad, i) => {
    if (!ad.trim()) hatalar.push(`${i + 1}. bölgenin adı boş olamaz.`);
    const uzun = uzunlukHatasi(ad, `${i + 1}. bölgenin adı`);
    if (uzun) hatalar.push(uzun);
  });

  if (form.pusulalar.length === 0) hatalar.push("En az bir pusula olmalı.");
  if (form.pusulalar.length > EN_FAZLA_PUSULA)
    hatalar.push(`Bir seçimde en fazla ${EN_FAZLA_PUSULA} pusula olabilir (şu an ${form.pusulalar.length}).`);
  form.pusulalar.forEach((p, i) => {
    const ad = p.baslik.trim() ? `“${p.baslik.trim()}”` : `${i + 1}. pusula`;
    hatalar.push(...pusulaKurallari(p.baslik, p.secenekler, ad));
  });

  return hatalar;
}

/** Bir metnin Ethereum adresi biçiminde olup olmadığı (0x + 40 onaltılık karakter). */
export function adresMi(metin) {
  return /^0x[0-9a-fA-F]{40}$/.test(metin.trim());
}
