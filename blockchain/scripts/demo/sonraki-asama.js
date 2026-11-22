// SONRAKİ AŞAMAYA GEÇ
// -----------------------------------------------------------------------------
// Blokzincirin saatini, herhangi bir seçimin bir sonraki aşama değişimine
// (en yakın başlangıç veya bitiş anına) ileri sarar. Siteden kurulan seçimler de dahil.
//
// NOT (jüri sorarsa): Yalnızca bilgisayardaki DENEME ağında mümkündür.
//
// Kullanım:  npm run demo:sonraki-asama
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { platformaBaglan, tarih } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const { platform } = await platformaBaglan(ethers);

const simdi = await time.latest();
const adet = Number(await platform.secimSayisi());
const adaylar = [];
for (let id = 1; id <= adet; id++) {
  const s = await platform.secimler(id);
  if (s.iptal) continue;
  for (const [an, olay] of [
    [Number(s.baslangic), "oylaması başlıyor"],
    [Number(s.bitis), "oylaması bitiyor"],
  ]) {
    if (an > simdi) adaylar.push({ an, metin: `Seçim ${id} (${s.ad}) ${olay}` });
  }
}

if (adaylar.length === 0) {
  console.log("İleride aşama değiştirecek bir seçim yok.");
} else {
  const enYakin = Math.min(...adaylar.map((a) => a.an));
  await time.increaseTo(enYakin);
  console.log(`⏩ Saat ileri sarıldı: ${tarih(simdi)} → ${tarih(enYakin)}`);
  adaylar.filter((a) => a.an === enYakin).forEach((a) => console.log(`   • ${a.metin}`));
  console.log("Sitede sayfayı yenileyin.");
}
