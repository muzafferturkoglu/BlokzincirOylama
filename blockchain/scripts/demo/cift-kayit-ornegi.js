// ÇİFT KAYIT ÖRNEĞİ (tehdit modeli T-14)
// -----------------------------------------------------------------------------
// Görevli hatasıyla aynı seçmenin İKİ bölgenin listesine eklendiği bir örnek seçim kurar.
// Sözleşme bunu engelleyemez (listeler zincir dışında hazırlanır), ama listeler zincirde
// açık olduğu için şeffaflık paneli bu durumu TESPİT EDER. Sunumda göstermek içindir.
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

// HATA: #7 numaralı hesap hem A hem B blok listesine eklendi
await listeyiYukle(platform, yonetici, aBlok, [h[5], h[6], h[7]].map((s) => s.address));
await listeyiYukle(platform, yonetici, bBlok, [h[7], h[8]].map((s) => s.address));

console.log(`✅ Seçim ${secimId} kuruldu: "Lale Sitesi Blok Temsilcileri (Çift Kayıt Örneği)"`);
console.log(`   #7 (${h[7].address}) bilerek hem A hem B blok listesine eklendi.`);
console.log(`   Sitede: Seçim ${secimId} → Şeffaflık paneli → "Çift kayıt" uyarısını görün.`);
