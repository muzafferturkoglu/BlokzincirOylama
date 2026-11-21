// DEMO DURUMU
// -----------------------------------------------------------------------------
// Demo seçimlerinin anlık durumunu terminalde gösterir: aşama, bölgeler,
// seçmen listelerinin tutarlılığı, katılım ve (seçim bittiyse) sonuçlar.
//
// Web sitesindeki sayfaların göstereceği bilgilerin bir ön izlemesidir.
// Sonuçlar, web sitesinde de olacağı gibi yalnızca seçim BİTİNCE gösterilir.
//
// Kullanım:  npm run demo:durum
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { platformaBaglan, listeyiZincirdenOku, tarih } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const { platform, dagitim } = await platformaBaglan(ethers);

const simdi = BigInt(await time.latest());
console.log(`Blokzincir saati: ${tarih(simdi)}\n`);

for (const secimId of [dagitim.secimler.apartman.secimId, dagitim.secimler.ulke.secimId]) {
  const secim = await platform.secimler(secimId);
  const asama = secim.iptal
    ? "İPTAL EDİLDİ"
    : simdi < secim.baslangic
      ? "Hazırlık"
      : simdi < secim.bitis
        ? "Oylama sürüyor"
        : "Bitti";
  const bitti = asama === "Bitti";

  console.log("═".repeat(72));
  console.log(`Seçim ${secimId}: ${secim.ad}`);
  console.log(`Aşama: ${asama}   (${tarih(secim.baslangic)} → ${tarih(secim.bitis)})`);
  console.log("═".repeat(72));

  // Bölgeler ve listeler
  const bolgeAdlari = {};
  for (const bolgeId of (await platform.secimBolgeleri(secimId)).map(Number)) {
    const bolge = await platform.bolgeler(bolgeId);
    bolgeAdlari[bolgeId] = bolge.ad;
    const { tutarli } = await listeyiZincirdenOku(platform, bolgeId, dagitim.yuklemeBlogu);
    const tamam = await platform.listeTamamMi(bolgeId);
    console.log(
      `  Bölge: ${bolge.ad.padEnd(20)} seçmen: ${String(bolge.secmenSayisi).padStart(3)}   ` +
        `liste tam: ${tamam ? "✅" : "❌"}   zincirdeki notlarla tutarlı: ${tutarli ? "✅" : "❌"}`,
    );
  }

  // Pusulalar
  for (const pusulaId of (await platform.secimPusulalari(secimId)).map(Number)) {
    const pusula = await platform.pusulalar(pusulaId);
    const secenekler = await platform.pusulaSecenekleri(pusulaId);
    const toplamOy = await platform.toplamOy(pusulaId);
    console.log(`\n  📄 ${pusula.baslik}   (toplam oy: ${toplamOy})`);
    if (!bitti) {
      console.log("     Sonuçlar seçim bitince gösterilecek.");
      continue;
    }
    const sonuclar = await platform.oySonuclari(pusulaId);
    secenekler.forEach((ad, i) => {
      const oy = Number(sonuclar[i]);
      const yuzde = toplamOy > 0n ? ((oy / Number(toplamOy)) * 100).toFixed(1) : "0.0";
      console.log(`     ${ad.padEnd(26)} ${String(oy).padStart(3)} oy  %${yuzde.padStart(5)}  ${"█".repeat(oy)}`);
    });
  }
  console.log("");
}
