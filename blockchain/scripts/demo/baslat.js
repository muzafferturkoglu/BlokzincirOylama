// SAATİ OYLAMANIN BAŞINA İLERİ SAR
// -----------------------------------------------------------------------------
// Demo seçimleri kurulduktan 10 dakika sonra başlar. Sunumda beklememek için bu
// komut blokzincirin saatini oylamanın başlangıç anına ileri sarar.
//
// NOT (jüri sorarsa): Bu yalnızca bilgisayardaki DENEME ağında mümkündür.
// Gerçek bir blokzincirde saati kimse ileri saramaz; sistemin güvenliği buna dayanır.
//
// Kullanım:  npm run demo:baslat
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { platformaBaglan, tarih } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const { dagitim } = await platformaBaglan(ethers);

const simdi = await time.latest();
if (simdi >= dagitim.oylamaBitisi) {
  console.log("Oylama zaten bitmiş. Yeniden denemek için demo ağını yeniden başlatıp  npm run demo:kur  çalıştırın.");
} else if (simdi >= dagitim.oylamaBaslangici) {
  console.log(`Oylama zaten başlamış. Blokzincir saati: ${tarih(simdi)}`);
} else {
  await time.increaseTo(dagitim.oylamaBaslangici);
  console.log(`⏩ Saat ileri sarıldı: ${tarih(simdi)} → ${tarih(await time.latest())}`);
  console.log("🗳️  Oylama BAŞLADI. Artık seçim ayarları kilitli; seçmenler oy verebilir.");
}
