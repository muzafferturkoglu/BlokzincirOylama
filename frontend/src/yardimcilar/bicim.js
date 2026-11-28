// Ekranda gösterim için biçimlendirme yardımcıları.

/** 0x1234…abcd biçiminde kısa adres */
export function kisaAdres(adres) {
  if (!adres) return "—";
  return `${adres.slice(0, 6)}…${adres.slice(-4)}`;
}

/** 21.11.2026 19:54 */
export function tarihSaat(saniye) {
  return new Date(saniye * 1000).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" });
}

/** 1.240 */
export function sayi(n) {
  return Number(n).toLocaleString("tr-TR");
}

/** %42,9 */
export function yuzde(pay, payda) {
  if (!payda) return "%0";
  return `%${((pay / payda) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;
}

/** "2 gün 3 saat", "45 dakika" gibi kalan/geçen süre */
export function sureMetni(saniye) {
  const s = Math.max(0, Math.round(saniye));
  const gun = Math.floor(s / 86400);
  const saat = Math.floor((s % 86400) / 3600);
  const dakika = Math.floor((s % 3600) / 60);
  if (gun > 0) return saat > 0 ? `${gun} gün ${saat} saat` : `${gun} gün`;
  if (saat > 0) return dakika > 0 ? `${saat} saat ${dakika} dakika` : `${saat} saat`;
  if (dakika > 0) return `${dakika} dakika`;
  return "1 dakikadan az";
}

export const ASAMA_ADLARI = {
  hazirlik: "Hazırlık",
  oylama: "Oylama sürüyor",
  acilis: "Zarflar açılıyor",
  bitti: "Bitti",
  iptal: "İptal edildi",
};

/**
 * Arama ve karşılaştırma için metni sadeleştirir: Türkçe kurala göre küçük harfe çevirir,
 * ı/i, ş/s, ğ/g, ü/u, ö/o, ç/c farkını kaldırır, fazla boşlukları teke indirir.
 * Böylece "ISTANBUL", "istanbul" ve "İstanbul" aynı sayılır (Türkçe klavyesi olmayanlar için).
 */
export function sadeMetin(metin) {
  return String(metin ?? "")
    .toLocaleLowerCase("tr-TR")
    .replace(/ı|i\u0307/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Cüzdan adresinden türetilen avatar renkleri (her adres hep aynı iki renk). */
export function avatarStili(adres) {
  return {
    "--a1": `hsl(${parseInt(adres.slice(2, 6), 16) % 360} 75% 55%)`,
    "--a2": `hsl(${parseInt(adres.slice(-4), 16) % 360} 70% 50%)`,
  };
}
