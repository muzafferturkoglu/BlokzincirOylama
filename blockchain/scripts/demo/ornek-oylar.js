// ÖRNEK OYLAR
// -----------------------------------------------------------------------------
// Oylama sürerken, seçmenlerin çoğu adına örnek oylar verir. Böylece sunumda
// sonuç ve grafik sayfaları dolu görünür.
//
// Her bölgenin SON seçmeni bilerek oy vermeden bırakılır: sunumda o seçmenle
// web sitesinden canlı oy verilecek.
//
// Seçmenin kanıtı, listenin zincirdeki NOTLARDAN yeniden kurulmasıyla üretilir
// (web sitesinin yapacağı işin aynısı).
//
// Kullanım (oylama başladıktan sonra):  npm run demo:ornek-oylar
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { writeFileSync } from "node:fs";
import { platformaBaglan, listeyiZincirdenOku, kanit, ZARF_DOSYASI } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const { platform, dagitim } = await platformaBaglan(ethers);

const simdi = await time.latest();
if (simdi < dagitim.oylamaBaslangici) {
  console.log("Oylama henüz başlamadı. Önce:  npm run demo:baslat");
  process.exit(1);
}
if (simdi >= dagitim.oylamaBitisi) {
  console.log("Oylama bitmiş; artık oy verilemez.");
  process.exit(1);
}

const hesaplar = await ethers.getSigners();
const hesabiBul = (adres) => hesaplar.find((h) => h.address.toLowerCase() === adres.toLowerCase());

// Seçmenin seçimini belirleyen basit, tekrarlanabilir kural:
// Her pusulada çoğunluk aynı seçeneği seçer (pusula numarasına göre değişir), her
// üç seçmenden biri bir sonraki seçeneği seçer. Böylece sunumda eşitlik yerine
// net bir kazanan ve farklı pusulalarda farklı kazananlar görünür.
const tercih = (secmenSirasi, pusulaId, secenekSayisi) =>
  (pusulaId + (secmenSirasi % 3 === 2 ? 1 : 0)) % secenekSayisi;

async function bolgedeOyVer(secimId, bolgeId, secmenAdresleri) {
  const { agac, tutarli } = await listeyiZincirdenOku(platform, bolgeId, dagitim.yuklemeBlogu);
  if (!tutarli) throw new Error(`Bölge ${bolgeId}: zincirdeki liste parmak iziyle uyuşmuyor!`);

  const pusulalar = (await platform.secimPusulalari(secimId)).map(Number);
  let verilen = 0;
  // Son seçmen canlı demo için bırakılır
  for (let s = 0; s < secmenAdresleri.length - 1; s++) {
    const secmen = hesabiBul(secmenAdresleri[s]);
    const k = kanit(agac, secmen.address);
    for (const pusulaId of pusulalar) {
      const pusulaBolgeleri = (await platform.pusulaBolgeleri(pusulaId)).map(Number);
      if (pusulaBolgeleri.length > 0 && !pusulaBolgeleri.includes(bolgeId)) continue; // bu bölgede geçerli değil
      if (await platform.oyKullandi(pusulaId, secmen.address)) continue; // zaten oy vermiş
      const secenekSayisi = (await platform.pusulaSecenekleri(pusulaId)).length;
      await (await platform.connect(secmen).oyVer(pusulaId, bolgeId, tercih(s, pusulaId, secenekSayisi), k)).wait();
      verilen++;
    }
  }
  return verilen;
}

// Gizli seçim: oy yerine kapalı zarf atılır. Açma kodları (seçenek + gizli şifre) yalnızca
// bu bilgisayarda demo-cikti/zarflar.json dosyasına yazılır; demo:zarflari-ac onları kullanır.
const zarfKayitlari = [];
async function bolgedeZarfAt(secimId, bolgeId, secmenAdresleri) {
  const { agac } = await listeyiZincirdenOku(platform, bolgeId, dagitim.yuklemeBlogu);
  const pusulalar = (await platform.secimPusulalari(secimId)).map(Number);
  let atilan = 0;
  for (let s = 0; s < secmenAdresleri.length - 1; s++) {
    const secmen = hesabiBul(secmenAdresleri[s]);
    const k = kanit(agac, secmen.address);
    for (const pusulaId of pusulalar) {
      if (await platform.oyKullandi(pusulaId, secmen.address)) continue;
      const secenekSayisi = (await platform.pusulaSecenekleri(pusulaId)).length;
      const secenekNo = tercih(s, pusulaId, secenekSayisi);
      const sifre = ethers.hexlify(ethers.randomBytes(32));
      const zarf = await platform.zarfKodu(pusulaId, secmen.address, secenekNo, sifre);
      await (await platform.connect(secmen).zarfAt(pusulaId, bolgeId, zarf, k)).wait();
      zarfKayitlari.push({ pusulaId, secmen: secmen.address, secenekNo, sifre });
      atilan++;
    }
  }
  return atilan;
}

const { apartman, ulke, kulup } = dagitim.secimler;
const r = dagitim.roller;
let toplam = 0;
toplam += await bolgedeOyVer(apartman.secimId, apartman.bolgeId, r.apartmanSakinleri);
toplam += await bolgedeOyVer(ulke.secimId, ulke.bolgeler["Ankara 1"], r.ankaraSecmenleri);
toplam += await bolgedeOyVer(ulke.secimId, ulke.bolgeler["İzmir 1"], r.izmirSecmenleri);
toplam += await bolgedeOyVer(ulke.secimId, ulke.bolgeler["İstanbul 1"], r.istanbulSecmenleri);

console.log(`✅ ${toplam} örnek oy verildi.`);
if (kulup) {
  const zarfSayisi = await bolgedeZarfAt(kulup.secimId, kulup.bolgeId, r.apartmanSakinleri);
  writeFileSync(ZARF_DOSYASI, JSON.stringify(zarfKayitlari, null, 2), "utf8");
  console.log(`✉  Gizli seçimde ${zarfSayisi} kapalı zarf atıldı (açma kodları: demo-cikti/zarflar.json).`);
}
console.log("Her bölgenin son seçmeni (#9, #13, #16, #19) canlı demo için oy vermeden bırakıldı.");
