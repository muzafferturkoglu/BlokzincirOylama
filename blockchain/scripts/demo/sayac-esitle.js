// METAMASK "NONCE" HATASINI ÖNLE
// -----------------------------------------------------------------------------
// Sorun: Demo zinciri kapatılıp açılınca hesapların işlem sayacı (nonce) 0'a döner,
// ama MetaMask eski sayacı hatırlar ve "nonce" hatası verir.
//
// Çözüm: Bu betik 20 demo hesabının zincirdeki sayacını, o anki zamana bağlı büyük bir
// sayıya (geçen dakika sayısı) yükseltir. Zaman hep ilerlediği için yeni sayaç, MetaMask'in
// önceki çalıştırmadan hatırladığı sayıdan her zaman büyük olur. MetaMask ikisinden
// büyük olanı kullandığı için hata çıkmaz.
//
// NOT: Bu yalnızca bilgisayardaki DENEME ağında yapılabilir; gerçek ağda sayaç değiştirilemez.
//
// Kullanım:  npm run demo:sayac   (Demoyu-Baslat.cmd bunu kendisi çalıştırır)
// -----------------------------------------------------------------------------

import { network } from "hardhat";

const { ethers, provider } = await network.getOrCreate();
const hesaplar = await ethers.getSigners();
const hedef = Math.floor(Date.now() / 60000); // 1970'ten bu yana geçen dakika

let yukseltilen = 0;
for (const hesap of hesaplar) {
  const simdiki = await ethers.provider.getTransactionCount(hesap.address);
  if (simdiki >= hedef) continue; // sayaç yalnızca ileri alınabilir
  await provider.request({ method: "hardhat_setNonce", params: [hesap.address, "0x" + hedef.toString(16)] });
  yukseltilen++;
}
console.log(`🔢 ${yukseltilen} demo hesabının işlem sayacı güncellendi; MetaMask "nonce" hatası vermeyecek.`);
