// ÇİFT KAYIT ÖRNEĞİ (tehdit modeli T-14)
// -----------------------------------------------------------------------------
// Görevlinin aynı seçmeni İKİ bölgenin listesine eklemeye çalıştığı bir örnek kurar.
// Sürüm 0.3.0'dan itibaren sözleşme bunu ENGELLER (SecmenBaskaBolgedeKayitli): ikinci
// bölgeye kayıt işlemi bütünüyle reddedilir. Sunumda göstermek içindir.
//
// Kullanım (demo ağı çalışırken, demo:kur'dan sonra):  npm run demo:cift-kayit
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { platformaBaglan, listeyiYukle } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const { platform } = await platformaBaglan(ethers);
const h = await ethers.getSigners();
const yonetici = h[1];
const p = platform.connect(yonetici);
const bekle = async (tx) => (await tx).wait();
const numara = (makbuz, ad) => Number(makbuz.logs.map((l) => platform.interface.parseLog(l)).find((o) => o?.name === ad).args[0]);

const simdi = await time.latest();
let m = await bekle(p.secimOlustur("Lale Sitesi Blok Temsilcileri (Çift Kayıt Örneği)", simdi + 3600, simdi + 2 * 86400));
const secimId = numara(m, "SecimOlusturuldu");
m = await bekle(p.bolgeEkle(secimId, "A Blok"));
const aBlok = numara(m, "BolgeEklendi");
m = await bekle(p.bolgeEkle(secimId, "B Blok"));
const bBlok = numara(m, "BolgeEklendi");
await bekle(p.pusulaEkle(secimId, "A Blok Temsilcisi", 0, ["Elif", "Kerem"], [aBlok]));
await bekle(p.pusulaEkle(secimId, "B Blok Temsilcisi", 0, ["Deniz", "Murat"], [bBlok]));

// HATA DENEMESİ: #7 numaralı hesap A bloğuna kayıtlıyken B bloğuna da eklenmeye çalışılıyor
await listeyiYukle(platform, yonetici, aBlok, [h[5], h[6], h[7]].map((s) => s.address));
try {
  await listeyiYukle(platform, yonetici, bBlok, [h[7], h[8]].map((s) => s.address));
  console.log("❌ BEKLENMEDİK: çift kayıt kabul edildi!");
  process.exit(1);
} catch (hata) {
  const ad = hata?.revert?.name ?? platform.interface.parseError(hata?.data ?? "0x")?.name ?? hata.message;
  console.log(`🛡️  Çift kayıt REDDEDİLDİ (${ad}): #7 zaten A bloğuna kayıtlı.`);
}
// B bloğu doğru listeyle tamamlanır
await listeyiYukle(platform, yonetici, bBlok, [h[8]].map((s) => s.address));

console.log(`✅ Seçim ${secimId} kuruldu: "Lale Sitesi Blok Temsilcileri (Çift Kayıt Örneği)"`);
console.log(`   Sitede: Seçim ${secimId} → Kayıt notlarında yalnızca geçerli kayıtlar görünür.`);
