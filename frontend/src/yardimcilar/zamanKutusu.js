// Tarih-saat kutusu (<input type="datetime-local">) ile Unix zamanı (saniye) arasında dönüşüm.

/** Saniye → kutunun beklediği "2026-11-22T10:00" biçimi (yerel saat). */
export function kutuBicimi(saniye) {
  const t = new Date(saniye * 1000);
  t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  return t.toISOString().slice(0, 16);
}

/** Kutunun değeri → saniye (boşsa 0). */
export const saniyeye = (kutuDegeri) => (kutuDegeri ? Math.floor(new Date(kutuDegeri).getTime() / 1000) : 0);
