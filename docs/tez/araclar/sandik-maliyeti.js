// SandikPlatformu işlem maliyeti (gas) ölçümü – tez için (E-1)
// -----------------------------------------------------------------------------
// Bu betik PROJENİN PARÇASI DEĞİLDİR; proje dosyalarını değiştirmez. Çalıştırmak için projenin
// temiz bir kopyası çıkarılır, dosya o kopyanın blockchain/scripts klasörüne konur:
//   npx hardhat run scripts/sandik-maliyeti.js
// Ağ, derleyici ayarları ve gas okuma yolu maliyet-olcumu.js ile aynıdır (Hardhat yerel ağı, makbuzdaki gasUsed).
// Bütün oy sayıları sıfırdan farklı seçilmiştir: sıfır yazmak daha az gas harcar.
// -----------------------------------------------------------------------------
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;
const SAAT = 3600, GUN = 24 * SAAT, ADAY = 0, REFERANDUM = 1, TUM = [], BELGE_YOK = ethers.ZeroHash;
const sonuc = {};
const olc = async (ad, islem) => { const m = await (await islem).wait(); sonuc[ad] = Number(m.gasUsed); return m; };
const h = await ethers.getSigners();
const secenekler = (n) => Array.from({ length: n }, (_, i) => `Aday ${i + 1}`);
const oylar = (n, ek = 0) => Array.from({ length: n }, (_, i) => (i === 0 ? 3 + ek : 3)); // hepsi sıfırdan farklı

// 1) Yükleme
const fabrika = await ethers.getContractFactory("SandikPlatformu");
const yukleme = await olc("Sözleşmenin yüklenmesi", h[0].sendTransaction(await fabrika.getDeployTransaction()));
const p = fabrika.attach(yukleme.contractAddress);

// 2) Seçim 1: eşik 2 (kurul 2 ve 3 üyeli) · Seçim 2: eşik 3 (kurul 5 üyeli). Seçim adı, maliyet-olcumu.js ile aynı uzunlukta.
const bas = (await time.latest()) + GUN, bit = bas + GUN;
await olc("Seçim oluşturma", p.sandikliSecimOlustur("2028 Genel Seçimi", bas, bit, GUN, 2));
await (await p.sandikliSecimOlustur("2028 Genel Seçimi", bas, bit, GUN, 3)).wait();
const kurul = (a, n) => h.slice(a, a + n).map((x) => x.address);

// 3) Sandıklar (önce bir ısınma: seçimin ilk sandığı dizi uzunluğunu sıfırdan yazar)
await olc("Sandık ekleme, seçimin ilk sandığı, 3 üye", p.sandikEkle(1, "Sandık 1", 300, kurul(1, 3)));
await olc("Sandık ekleme, 2 üye", p.sandikEkle(1, "Sandık 2", 300, kurul(1, 2)));
await olc("Sandık ekleme, 3 üye", p.sandikEkle(1, "Sandık 3", 300, kurul(1, 3)));
await (await p.sandikEkle(1, "Sandık 4", 300, kurul(1, 3))).wait();
await (await p.sandikEkle(1, "Sandık 5", 300, kurul(1, 3))).wait();
await (await p.sandikEkle(2, "Sandık 6", 300, kurul(1, 5))).wait();
await olc("Sandık ekleme, 5 üye", p.sandikEkle(2, "Sandık 7", 300, kurul(1, 5)));

// 4) Pusulalar
await (await p.pusulaEkle(1, "Referandum", REFERANDUM, ["Evet", "Hayır"], TUM)).wait();
await olc("Pusula ekleme, 2 seçenek", p.pusulaEkle(1, "Referandum", REFERANDUM, ["Evet", "Hayır"], TUM));
await olc("Pusula ekleme, 5 seçenek", p.pusulaEkle(1, "Cumhurbaşkanlığı", ADAY, secenekler(5), TUM));
await olc("Pusula ekleme, 50 seçenek", p.pusulaEkle(1, "Büyük Pusula", ADAY, secenekler(50), TUM));
await (await p.pusulaEkle(2, "Cumhurbaşkanlığı", ADAY, secenekler(5), TUM)).wait();
const IKI = 2, BES = 3, ELLI = 4, BES_ESIK3 = 5;

// 5) Tutanaklar
await time.increaseTo(bit);
const gir = (uye, pusula, sandik, dizi) => p.connect(h[uye]).tutanakGir(pusula, sandik, dizi, 1, BELGE_YOK);
for (const [ad, pus, n] of [["2 seçenek", IKI, 2], ["5 seçenek", BES, 5], ["50 seçenek", ELLI, 50]]) {
  await olc(`Tutanak, ${ad}, pusulanın ilk sandığı, 1. üye`, gir(1, pus, 1, oylar(n)));
  await olc(`Tutanak, ${ad}, pusulanın ilk sandığı, 2. üye (kesinleştirir)`, gir(2, pus, 1, oylar(n)));
  await olc(`Tutanak, ${ad}, sonraki sandık, 1. üye`, gir(1, pus, 3, oylar(n)));
  await olc(`Tutanak, ${ad}, sonraki sandık, 2. üye (kesinleştirir)`, gir(2, pus, 3, oylar(n)));
}
// Uyuşmazlık: 1. üye A, 2. üye B, 3. üye A (kesinleştirir)
await olc("Uyuşmazlık, 5 seçenek, 1. üye (A)", gir(1, BES, 4, oylar(5)));
await olc("Uyuşmazlık, 5 seçenek, 2. üye (B, farklı)", gir(2, BES, 4, oylar(5, 1)));
await olc("Uyuşmazlık, 5 seçenek, 3. üye (A, kesinleştirir)", gir(3, BES, 4, oylar(5)));
// Düzeltme: 1. üye B girer, 2. üye A girer, 1. üye A olarak düzeltir (kesinleştirir)
await (await gir(1, BES, 5, oylar(5, 1))).wait();
await (await gir(2, BES, 5, oylar(5))).wait();
await olc("Düzeltme, 5 seçenek, eski girişi değiştirip kesinleştirme", gir(1, BES, 5, oylar(5)));
// Eşik 3, kurul 5: ilk sandık ısınma, ikinci sandık ölçüm
for (const u of [1, 2, 3]) await (await gir(u, BES_ESIK3, 6, oylar(5))).wait();
for (const u of [1, 2, 3]) await olc(`Tutanak, 5 seçenek, kurul 5, eşik 3, ${u}. üye${u === 3 ? " (kesinleştirir)" : ""}`, gir(u, BES_ESIK3, 7, oylar(5)));

const b = (n) => n.toLocaleString("tr-TR");
console.log(`SandikPlatformu ${await p.SURUM()} · Hardhat yerel ağı`);
for (const [ad, g] of Object.entries(sonuc)) console.log(`${b(g).padStart(10)}  ${ad}`);
const t = (on, n) => sonuc[`Tutanak, ${on}, sonraki sandık, 1. üye`] + sonuc[`Tutanak, ${on}, sonraki sandık, 2. üye (kesinleştirir)`];
console.log("\nBir sandığın bir pusuladaki tutanağının toplamı (kurul 3, eşik 2, uyuşmazlık yok, sonraki sandık):");
for (const ad of ["2 seçenek", "5 seçenek", "50 seçenek"]) console.log(`${b(t(ad)).padStart(10)}  ${ad}`);
const e3 = [1, 2, 3].reduce((x, u) => x + sonuc[`Tutanak, 5 seçenek, kurul 5, eşik 3, ${u}. üye${u === 3 ? " (kesinleştirir)" : ""}`], 0);
console.log(`${b(e3).padStart(10)}  5 seçenek, kurul 5, eşik 3`);
console.log("\nJSON " + JSON.stringify(sonuc));
