// SANDIK DEMOSU · 6 SANDIKLI ÖRNEĞİ ÇALIŞAN DEMOYA EKLE
// -----------------------------------------------------------------------------
// Sözleşmeyi YENİDEN KURMAZ: sitenin kullandığı mevcut sandık sözleşmesine (frontend/public/sandik-dagitim.json)
// "Öğrenci Konseyi Seçimi"ni (6 fakülte sandığı) ekler; böylece demodaki diğer sandıklı seçimler olduğu gibi kalır.
// Saat ileri sarılmaz; seçimin birkaç saniyelik oylamasının bitmesi beklenir (yaklaşık yarım dakika).
//
// Yeni kurulan demolarda gerekmez: npm run demo:sandik bu seçimi zaten kurar.
// Kullanım (blockchain klasöründe, demo ağı çalışırken):  npm run demo:sandik-universite
// -----------------------------------------------------------------------------

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { network } from "hardhat";
import { zincirSaatiniBekle, universiteSecimiKur, universiteTutanaklari } from "./ornekler.js";

const { ethers, networkHelpers, provider } = await network.getOrCreate();
const { time } = networkHelpers;
const h = await ethers.getSigners();

const siteDosyasi = resolve(dirname(fileURLToPath(import.meta.url)), "../../../frontend/public/sandik-dagitim.json");
let dagitim;
try {
  dagitim = JSON.parse(readFileSync(siteDosyasi, "utf8"));
} catch {
  console.log("Sandık sözleşmesi bulunamadı. Önce  npm run demo:sandik  çalıştırın.");
  process.exit(1);
}
if ((await ethers.provider.getCode(dagitim.sozlesmeAdresi)) === "0x") {
  console.log("Sandık sözleşmesi bu ağda yok (demo ağı yeniden başlatılmış olabilir). Önce  npm run demo:sandik  çalıştırın.");
  process.exit(1);
}
const platform = await ethers.getContractAt("SandikPlatformu", dagitim.sozlesmeAdresi);
console.log(`Mevcut sandık sözleşmesine ekleniyor: ${dagitim.sozlesmeAdresi}`);

const simdi = await time.latest();
const bitis = simdi + 20 + 15;
const universite = await universiteSecimiKur(platform, h, simdi + 20, bitis);
console.log(`✓ Öğrenci Konseyi Seçimi kuruldu (seçim ${universite.secimId}): 6 sandık (fakülte), 2 pusula`);

await zincirSaatiniBekle({ provider, time }, bitis, "Öğrenci konseyi seçiminin oylaması");
await universiteTutanaklari(platform, h, universite);
console.log("✓ Tutanaklar: 4 fakülte kesin · Eğitim uyuşmazlık · Fen-Edebiyat 1/2 onay (#9 tamamlayabilir)");
