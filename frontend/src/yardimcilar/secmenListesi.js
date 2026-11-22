// Seçmen listesi hazırlama: CSV dosyasını veya yapıştırılan metni okur, adresleri ayıklar,
// hatalı ve tekrarlanan satırları ayırır, listenin parmak izini (Merkle kökü) hesaplar.
// Tüm bu işler KULLANICININ BİLGİSAYARINDA yapılır; blokzincire yalnızca sonuç gönderilir.

import Papa from "papaparse";
import { getAddress } from "ethers";
import { StandardMerkleTree } from "@openzeppelin/merkle-tree";

/**
 * Metni (CSV veya her satırda bir adres) okur.
 * @returns {{ adresler: string[], hataliSatirlar: {satir:number, metin:string}[], tekrarlar: string[] }}
 */
export function listeyiAyikla(metin) {
  const { data } = Papa.parse(metin.trim(), { skipEmptyLines: true });
  const adresler = [];
  const gorulen = new Set();
  const hataliSatirlar = [];
  const tekrarlar = [];

  data.forEach((hucreler, i) => {
    // Satırdaki ilk "0x…" ile başlayan hücre adres kabul edilir (ek sütunlar yok sayılır)
    const aday = hucreler.map((h) => String(h).trim()).find((h) => h.toLowerCase().startsWith("0x"));
    if (!aday) {
      // İlk satır "adres" gibi bir başlıksa hata sayma
      if (i === 0 && /adres|address/i.test(hucreler.join(" "))) return;
      hataliSatirlar.push({ satir: i + 1, metin: hucreler.join(", ") });
      return;
    }
    let adres;
    try {
      adres = getAddress(aday.toLowerCase()); // biçimi doğrular, standart yazıma çevirir
    } catch {
      hataliSatirlar.push({ satir: i + 1, metin: aday });
      return;
    }
    if (gorulen.has(adres)) {
      tekrarlar.push(adres);
      return;
    }
    gorulen.add(adres);
    adresler.push(adres);
  });

  return { adresler, hataliSatirlar, tekrarlar };
}

/** Listenin parmak izini hesaplar (sözleşme ve demo betikleriyle aynı yöntem). */
export function parmakIzi(adresler) {
  return StandardMerkleTree.of(adresler.map((a) => [a]), ["address"]).root;
}

/** Tek işlemde yayınlanacak en fazla adres sayısı (demo betikleriyle aynı). */
export const PARCA = 500;
