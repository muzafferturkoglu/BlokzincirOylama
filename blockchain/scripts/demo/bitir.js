// SAATİ OYLAMANIN SONUNA İLERİ SAR
// -----------------------------------------------------------------------------
// Oylama 1 gün sürer. Sunumda sonuçları göstermek için bu komut blokzincirin
// saatini oylamanın bitiş anına ileri sarar.
//
// NOT (jüri sorarsa): Bu yalnızca bilgisayardaki DENEME ağında mümkündür.
//
// Kullanım:  npm run demo:bitir
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { platformaBaglan, tarih } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const { dagitim } = await platformaBaglan(ethers);

const simdi = await time.latest();
if (simdi >= dagitim.oylamaBitisi) {
  console.log(`Oylama zaten bitmiş. Blokzincir saati: ${tarih(simdi)}`);
} else {
  await time.increaseTo(dagitim.oylamaBitisi);
  console.log(`⏩ Saat ileri sarıldı: ${tarih(simdi)} → ${tarih(await time.latest())}`);
  console.log("🏁 Oylama BİTTİ. Artık oy verilemez; açık oylu seçimlerin sonuçları kesinleşti.");
  if (dagitim.secimler.kulup) {
    console.log("✉  Gizli seçimde zarflar açılıyor (1 gün). Örnek zarfları açmak için:  npm run demo:zarflari-ac");
    console.log("   Açma süresini bitirip gizli seçimin sonucunu kesinleştirmek için:  npm run demo:sonraki-asama");
  }
}
