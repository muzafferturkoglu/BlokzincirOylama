// Seçim formunun kontrolleri.
// Kurallar akıllı sözleşmedeki kurallarla BİREBİR aynıdır. Amaç, kullanıcının hatayı
// işlem göndermeden (ve ücret ödemeden) önce görmesidir. Son söz yine sözleşmededir:
// site kontrolü atlatılsa bile sözleşme kuralı çiğneyen işlemi reddeder.

export const EN_AZ_SECENEK = 2; // sözleşmedeki EN_AZ_SECENEK
export const EN_FAZLA_SECENEK = 50; // sözleşmedeki EN_FAZLA_SECENEK

/** Metin kutusundaki seçenekleri satırlara böler (boş satırları atar). */
export function secenekleriAyir(metin) {
  return metin
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Seçim formunu kontrol eder. Hata yoksa boş liste döner.
 * @param {object} form  { ad, baslangic (saniye), bitis (saniye), bolgeler: [ad], pusulalar: [{baslik, secenekler:[...], bolgeler:[sıra]}] }
 * @param {number} simdi şimdiki zaman (saniye)
 */
export function secimFormunuDogrula(form, simdi) {
  const hatalar = [];

  if (!form.ad.trim()) hatalar.push("Seçimin adı boş olamaz.");
  if (!form.baslangic) hatalar.push("Başlangıç zamanı seçilmeli.");
  else if (form.baslangic <= simdi) hatalar.push("Başlangıç zamanı gelecekte olmalı.");
  if (!form.bitis) hatalar.push("Bitiş zamanı seçilmeli.");
  else if (form.baslangic && form.bitis <= form.baslangic) hatalar.push("Bitiş zamanı başlangıçtan sonra olmalı.");

  if (form.bolgeler.length === 0) hatalar.push("En az bir bölge olmalı (küçük seçimlerde tek bölge yeterli).");
  form.bolgeler.forEach((ad, i) => {
    if (!ad.trim()) hatalar.push(`${i + 1}. bölgenin adı boş olamaz.`);
  });

  if (form.pusulalar.length === 0) hatalar.push("En az bir pusula olmalı.");
  form.pusulalar.forEach((p, i) => {
    const ad = p.baslik.trim() ? `"${p.baslik.trim()}"` : `${i + 1}. pusula`;
    if (!p.baslik.trim()) hatalar.push(`${i + 1}. pusulanın başlığı boş olamaz.`);
    if (p.secenekler.length < EN_AZ_SECENEK || p.secenekler.length > EN_FAZLA_SECENEK)
      hatalar.push(`${ad}: ${EN_AZ_SECENEK} ile ${EN_FAZLA_SECENEK} arasında seçenek olmalı (şu an ${p.secenekler.length}).`);
    const tekrar = p.secenekler.find((s, j) => p.secenekler.indexOf(s) !== j);
    if (tekrar) hatalar.push(`${ad}: "${tekrar}" seçeneği iki kez yazılmış.`);
  });

  return hatalar;
}

/** Bir metnin Ethereum adresi biçiminde olup olmadığı (0x + 40 onaltılık karakter). */
export function adresMi(metin) {
  return /^0x[0-9a-fA-F]{40}$/.test(metin.trim());
}
