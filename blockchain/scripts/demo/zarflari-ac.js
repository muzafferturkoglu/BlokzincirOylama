// GİZLİ SEÇİMDE ÖRNEK ZARFLARI AÇ
// -----------------------------------------------------------------------------
// demo:ornek-oylar komutunun attığı kapalı zarfları, oylama bittikten sonra açar.
// Açma kodları demo-cikti/zarflar.json dosyasındadır (yalnızca bu bilgisayarda).
// Zarf açılınca oy sayılır; sonuçlar sitede, açma süresi bitince kesinleşir.
//
// İsteğe bağlı: bir zarfı sunumda canlı açmak için açılmadan bırakır (son kayıt).
//
// Kullanım (demo:bitir'den sonra):  npm run demo:zarflari-ac
// -----------------------------------------------------------------------------

import { existsSync, readFileSync } from "node:fs";
import { network } from "hardhat";
import { platformaBaglan, ZARF_DOSYASI } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const { platform, dagitim } = await platformaBaglan(ethers);
const kulup = dagitim.secimler.kulup;

if (!kulup) {
  console.log("Bu demoda gizli seçim yok. Önce:  npm run demo:kur");
  process.exit(1);
}
if (!existsSync(ZARF_DOSYASI)) {
  console.log("Açılacak zarf yok. Önce:  npm run demo:ornek-oylar");
  process.exit(1);
}

const simdi = await time.latest();
if (simdi < dagitim.oylamaBitisi) {
  console.log("Oylama henüz bitmedi; zarflar oylama bitince açılabilir. Önce:  npm run demo:bitir");
  process.exit(1);
}
if (simdi >= kulup.acmaBitisi) {
  console.log("Zarf açma süresi dolmuş; artık zarf açılamaz.");
  process.exit(1);
}

const kayitlar = JSON.parse(readFileSync(ZARF_DOSYASI, "utf8"));
const acan = (await ethers.getSigners())[0]; // kodu bilen herkes açabilir; işlem ücretini #0 öder
let acilan = 0;
let atlanan = 0;
for (const z of kayitlar.slice(0, -1)) {
  if (await platform.zarfAcildi(z.pusulaId, z.secmen)) {
    atlanan++;
    continue;
  }
  await (await platform.connect(acan).zarfAc(z.pusulaId, z.secmen, z.secenekNo, z.sifre)).wait();
  acilan++;
}
console.log(`✅ ${acilan} zarf açıldı, oylar sayıldı.${atlanan ? ` (${atlanan} zarf zaten açıktı.)` : ""}`);
console.log("Son zarf sunumda canlı açmak için kapalı bırakıldı (açılmazsa sayılmaz).");
