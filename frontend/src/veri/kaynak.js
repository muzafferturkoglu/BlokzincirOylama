// VERİ KAYNAĞI
// -----------------------------------------------------------------------------
// Sayfalar veriyi YALNIZCA bu dosyadaki işlevlerle alır.
// Aşama 5: örnek veri döndürür.
// Aşama 6: aynı işlevler blokzincirden okuyacak; sayfalarda değişiklik gerekmeyecek.
// İşlevler bilerek "async": blokzincirden okumak zaman alır, sayfalar buna hazır olsun.
// -----------------------------------------------------------------------------

import { ornekSecimler, ornekSecmen, ornekKayitNotlari, ornekOyMakbuzu } from "./ornekVeri.js";

/** Şu anki zaman (saniye). Aşama 6'da blokzincirin saati kullanılacak. */
export function simdikiZaman() {
  return Math.floor(Date.now() / 1000);
}

/** Bir seçimin aşamasını hesaplar: "iptal" | "hazirlik" | "oylama" | "bitti". */
export function asamaHesapla(secim, simdi = simdikiZaman()) {
  if (secim.iptal) return "iptal";
  if (simdi < secim.baslangic) return "hazirlik";
  if (simdi < secim.bitis) return "oylama";
  return "bitti";
}

/** Seçimi sayfaların ihtiyaç duyduğu hesaplanmış alanlarla zenginleştirir. */
function zenginlestir(secim) {
  const bolgeler = secim.bolgeler.map((b) => ({
    ...b,
    listeTamam: b.secmenSayisi > 0 && b.yayinlananSayisi === b.secmenSayisi,
  }));
  return {
    ...secim,
    bolgeler,
    asama: asamaHesapla(secim),
    toplamSecmen: bolgeler.reduce((t, b) => t + b.secmenSayisi, 0),
  };
}

export async function secimleriGetir() {
  return ornekSecimler.map(zenginlestir);
}

export async function secimGetir(secimId) {
  const secim = ornekSecimler.find((s) => s.id === Number(secimId));
  return secim ? zenginlestir(secim) : null;
}

/** Bağlı seçmenin bir seçimdeki durumu: kayıtlı bölgesi ve oy kullandığı pusulalar. */
export async function secmenDurumuGetir(secimId, adres) {
  if (!adres) return null;
  const bolgeId = ornekSecmen.kayitliBolgeler[secimId] ?? null;
  return { bolgeId, oyKullandigiPusulalar: ornekSecmen.oyKullandigiPusulalar };
}

export async function kayitNotlariGetir(secimId) {
  return ornekKayitNotlari[secimId] ?? [];
}

/** İşlem koduna göre oy makbuzunu bulur. Bulamazsa null. */
export async function oyMakbuzuGetir(islemKodu) {
  // Örnek veri: geçerli biçimdeki her kod örnek makbuzu döndürür
  if (/^0x[0-9a-fA-F]{64}$/.test(islemKodu.trim())) return { ...ornekOyMakbuzu, islemKodu: islemKodu.trim() };
  return null;
}

/** Aşama 6'ya kadar tüm veri örnektir. Sayfalar bunu kullanıcıya gösterir. */
export const ORNEK_VERI_KULLANILIYOR = true;
