// İşlem maliyeti (gas) ölçümü
// -----------------------------------------------------------------------------
// Sözleşmenin her işleminin kaç "gas" harcadığını ölçer ve sonuçları
// docs/rapor/02-islem-maliyetleri.md dosyasına tablo olarak yazar.
//
// Gas: Ethereum'da bir işlemin ne kadar hesaplama/depolama yaptığının ölçüsü.
// Ödenen ücret = harcanan gas × o anki gas fiyatı. Gas fiyatı ağa ve zamana göre
// değiştiği için raporda ücret değil, değişmeyen ölçü olan GAS kullanılır.
//
// Çalıştırmak için (blockchain klasöründe):  npm run maliyet
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

const GUN = 24 * 60 * 60;
const sonuclar = []; // { grup, islem, gas, not }

// Bir işlemi gönderir, onaylanmasını bekler ve harcanan gas'ı kaydeder.
async function olc(grup, islem, txPromise, not = "") {
  const tx = await txPromise;
  const makbuz = await tx.wait();
  sonuclar.push({ grup, islem, gas: makbuz.gasUsed, not });
  return makbuz;
}

// Rastgele (ama her çalıştırmada aynı) sahte adresler üretir.
function sahteAdresler(adet, tohum) {
  return Array.from({ length: adet }, (_, i) =>
    ethers.getAddress(ethers.dataSlice(ethers.id(`${tohum}-${i}`), 0, 20)),
  );
}


const hesaplar = await ethers.getSigners();
const [yonetici, gorevli] = hesaplar;
const secmenler = hesaplar.slice(2, 12); // 10 gerçek seçmen hesabı

// ---------------------------------------------------------------------------
// 1) Sözleşmenin yüklenmesi
// ---------------------------------------------------------------------------
const fabrika = await ethers.getContractFactory("OylamaPlatformu");
const yuklemeTx = await fabrika.getDeployTransaction();
const yuklemeMakbuzu = await (await yonetici.sendTransaction(yuklemeTx)).wait();
sonuclar.push({ grup: "Kurulum", islem: "Sözleşmenin yüklenmesi (bir kez)", gas: yuklemeMakbuzu.gasUsed, not: "Platform başına bir kez" });
const platform = fabrika.attach(yuklemeMakbuzu.contractAddress);

// ---------------------------------------------------------------------------
// 2) Seçim işlemleri
// ---------------------------------------------------------------------------
const simdi = await time.latest();
const baslangic = simdi + GUN;
const bitis = baslangic + GUN;

await olc("Seçim", "Seçim oluşturma", platform.secimOlustur("2028 Genel Seçimi", baslangic, bitis));
await olc("Seçim", "Seçim saatlerini güncelleme", platform.secimSaatleriniGuncelle(1, baslangic, bitis + 60));
// İptal ölçümü için ayrı bir seçim
await platform.secimOlustur("İptal Edilecek Seçim", baslangic, bitis);
await olc("Seçim", "Seçimi iptal etme", platform.secimiIptalEt(2));

// ---------------------------------------------------------------------------
// 3) Bölge işlemleri
// ---------------------------------------------------------------------------
await olc("Bölge", "Bölge ekleme", platform.bolgeEkle(1, "Ankara 1"));
await platform.bolgeEkle(1, "İzmir 1");
await olc("Bölge", "Bölge görevlisi atama", platform.bolgeGorevlisiAta(1, gorevli.address));
const ANKARA = 1;

// ---------------------------------------------------------------------------
// 4) Pusula işlemleri (seçenek sayısının etkisi)
// ---------------------------------------------------------------------------
const secenekler = (n) => Array.from({ length: n }, (_, i) => `Aday ${i + 1}`);
await olc("Pusula", "Pusula ekleme – 2 seçenek (Evet/Hayır), tüm bölgeler", platform.pusulaEkle(1, "Referandum", 1, ["Evet", "Hayır"], []));
await olc("Pusula", "Pusula ekleme – 5 seçenek, tüm bölgeler", platform.pusulaEkle(1, "Cumhurbaşkanlığı", 0, secenekler(5), []));
await olc("Pusula", "Pusula ekleme – 5 seçenek, 1 bölge", platform.pusulaEkle(1, "Milletvekili – Ankara 1", 0, secenekler(5), [ANKARA]));
await olc("Pusula", "Pusula ekleme – 50 seçenek (üst sınır)", platform.pusulaEkle(1, "Büyük Pusula", 0, secenekler(50), []));
await olc("Pusula", "Pusula güncelleme – 5 seçenek", platform.pusulayiGuncelle(2, "Cumhurbaşkanlığı", 0, secenekler(5), []));
const CB = 2; // 5 seçenekli, tüm bölgelerde geçerli pusula

// ---------------------------------------------------------------------------
// 5) Seçmen listesi (adres sayısının etkisi)
// ---------------------------------------------------------------------------
// Ankara listesi: 10 gerçek seçmen + 990 sahte adres = 1000 seçmen
const ankaraListesi = [...secmenler.map((s) => s.address), ...sahteAdresler(990, "ankara")];
await olc("Seçmen listesi", "Listeyi başlatma (seçmen sayısı)", platform.connect(gorevli).secmenListesiBaslat(ANKARA, ankaraListesi.length));

// Adres yayını: farklı parça büyüklüklerinin maliyeti
const parcalar = [1, 10, 100, 389, 500]; // toplam 1000
let konum = 0;
for (const adet of parcalar) {
  const parca = ankaraListesi.slice(konum, konum + adet);
  await olc("Seçmen listesi", `Adres kaydı – ${adet} adres tek işlemde`, platform.connect(gorevli).secmenleriYayinla(ANKARA, parca), `adres başına ≈ ${0}`);
  konum += adet;
}
// Adres başına maliyeti hesapla
for (const s of sonuclar) {
  const m = s.islem.match(/^Adres kaydı – (\d+) adres/);
  if (m) s.not = `adres başına ≈ ${Math.round(Number(s.gas) / Number(m[1])).toLocaleString("tr-TR")}`;
}
// İlk parça, "kayıtlı sayısı" sayacını sıfırdan yazdığı için ek maliyet taşır
const ilkParca = sonuclar.find((s) => s.islem.startsWith("Adres kaydı – 1 adres"));
ilkParca.not += " (ilk parça: sayaç sıfırdan yazılır)";

// ---------------------------------------------------------------------------
// 6) Oy verme (1000 kişilik listede; oy hakkı sözleşmedeki kayıttan okunur)
// ---------------------------------------------------------------------------
// Seçimin tüm bölgelerinin listesi tamam olmalı: İzmir'e de küçük bir liste yüklenir
await (await platform.secmenListesiBaslat(2, 1)).wait();
await (await platform.secmenleriYayinla(2, [ethers.getAddress(ethers.dataSlice(ethers.id("izmir-0"), 0, 20))])).wait();
await time.increaseTo(baslangic);

await olc("Oy verme", "Oy verme – pusuladaki İLK oy", platform.connect(secmenler[0]).oyVer(CB, 0), "1000 kişilik liste");
await olc("Oy verme", "Oy verme – aynı adaya sonraki oy", platform.connect(secmenler[1]).oyVer(CB, 0), "tipik oy");
await olc("Oy verme", "Oy verme – henüz oy almamış adaya ilk oy", platform.connect(secmenler[2]).oyVer(CB, 3), "");
await olc("Oy verme", "Oy verme – aynı seçmen ikinci pusulada", platform.connect(secmenler[0]).oyVer(1, 0), "o pusulanın da ilk oyu olduğu için ilk oy maliyetinde");

// ---------------------------------------------------------------------------
// 7) Gizli oy (kapalı zarf): aynı 1000 kişilik liste
// ---------------------------------------------------------------------------
const simdi2 = await time.latest();
const gBaslangic = simdi2 + GUN;
const gBitis = gBaslangic + GUN;
await olc("Gizli oy", "Gizli oylu seçim oluşturma", platform.gizliSecimOlustur("Gizli Seçim", gBaslangic, gBitis, GUN), "açık seçim oluşturmaya göre fark: zarf açma süresi kaydı");
const gizliSecim = Number(await platform.secimSayisi());
await (await platform.bolgeEkle(gizliSecim, "Gizli Bölge")).wait();
const gBolge = Number((await platform.secimBolgeleri(gizliSecim))[0]);
await (await platform.pusulaEkle(gizliSecim, "Başkan", 0, secenekler(5), [])).wait();
const gPusula = Number((await platform.secimPusulalari(gizliSecim))[0]);
await (await platform.secmenListesiBaslat(gBolge, ankaraListesi.length)).wait();
for (let i = 0; i < ankaraListesi.length; i += 500) {
  await (await platform.secmenleriYayinla(gBolge, ankaraListesi.slice(i, i + 500))).wait();
}
await time.increaseTo(gBaslangic);
const zarflar = [];
for (let i = 0; i < 3; i++) {
  const sifre = ethers.id(`sifre-${i}`);
  const secenekNo = i === 2 ? 3 : 0;
  const zarf = await platform.zarfKodu(gPusula, secmenler[i].address, secenekNo, sifre);
  zarflar.push({ secmen: secmenler[i].address, secenekNo, sifre });
  await olc(
    "Gizli oy",
    i === 0 ? "Zarf atma – pusuladaki İLK zarf" : "Zarf atma – sonraki zarf",
    platform.connect(secmenler[i]).zarfAt(gPusula, zarf),
    i === 0 ? "1000 kişilik liste" : "tipik zarf",
  );
}
await time.increaseTo(gBitis);
for (const [i, z] of zarflar.entries()) {
  await olc(
    "Gizli oy",
    ["Zarf açma – pusuladaki İLK açılış", "Zarf açma – aynı adaya sonraki", "Zarf açma – henüz oy almamış adaya ilk"][i],
    platform.zarfAc(gPusula, z.secmen, z.secenekNo, z.sifre),
    i === 1 ? "tipik açılış (zarf zaten kayıtlı seçmene ait)" : "",
  );
}

// ---------------------------------------------------------------------------
// Raporu yaz
// ---------------------------------------------------------------------------
const bicim = (n) => Number(n).toLocaleString("tr-TR");
let md = `# İşlem Maliyetleri (Gas Ölçümü)

> Bu dosya \`blockchain/scripts/maliyet-olcumu.js\` tarafından otomatik üretilmiştir. Elle düzenlemeyin; yeniden üretmek için \`blockchain\` klasöründe \`npm run maliyet\` çalıştırın.
>
> Ölçüm tarihi: ${new Date().toLocaleDateString("tr-TR")} · Sözleşme sürümü: ${await platform.SURUM()} · Solidity 0.8.28 (optimizasyon açık, 200 çalıştırma) · Hardhat yerel ağı

**Gas**, bir işlemin blokzincirde ne kadar hesaplama ve depolama yaptığının ölçüsüdür. Ödenen ücret = *harcanan gas × gas fiyatı*. Gas fiyatı ağa ve zamana göre değiştiği için karşılaştırmalarda değişmeyen ölçü olan gas kullanılmıştır.

`;

let grup = "";
for (const s of sonuclar) {
  if (s.grup !== grup) {
    grup = s.grup;
    md += `\n## ${grup}\n\n| İşlem | Gas | Not |\n|---|---:|---|\n`;
  }
  md += `| ${s.islem} | ${bicim(s.gas)} | ${s.not} |\n`;
}

md += `
## Ölçüm senaryosu

- Bir seçim, 2 bölge (Ankara 1, İzmir 1), 4 pusula kurulmuştur.
- Ankara 1 bölgesine **1000 kişilik** bir seçmen listesi yüklenmiştir (10 gerçek test hesabı + 990 sahte adres). Liste 5 parçada (1 + 10 + 100 + 389 + 500 adres) sözleşmeye kaydedilmiştir.
- Oy hakkı sözleşmedeki adres kaydından okunur (sürüm 0.3.0; Merkle kanıtı yoktur).

## Okuma notları

- **Sözleşmenin yüklenmesi** platform başına bir kez yapılır; sonraki tüm seçimler aynı sözleşmeyi kullanır.
- **İlk oy neden daha pahalı?** Ethereum'da boş bir kayıt alanına ilk kez değer yazmak, dolu bir alanı güncellemekten çok daha pahalıdır. Bir pusuladaki ilk oy, sayaçları sıfırdan başlattığı için daha fazla gas harcar.
- **Adres kaydı** maliyeti adres sayısıyla doğru orantılıdır. Sürüm 0.3.0'da her adres sözleşmenin deposuna yazılır (oy hakkının tek kaynağı); bu yüzden adres başına maliyet, yalnızca not yayınlayan eski sürüme göre yaklaşık 24 kat yüksektir (≈1.000 → ≈23.800 gas). Ayrıntı ve 10/100/500/1000 seçmen ölçümü: [ölçeklenebilirlik analizi](03-olceklenebilirlik.md).
- **Tipik bir oy** (sayaçları zaten başlamış bir pusulada) yaklaşık **90.300 gas** harcar. Pusula başına yalnızca ilk birkaç oy daha pahalıdır. (Sürüm 0.3.0 ile oy başına ≈8.500 gas azaldı: Merkle kanıtı doğrulanmıyor, oy hakkı tek bir kayıttan okunuyor.)
- **Gizli oy** iki işlemden oluşur: oylama sırasında *zarf atma* (seçmen kaydı burada kontrol edilir) ve oylama bitince *zarf açma* (sayım burada yapılır). Seçmen başına toplam maliyet açık oydan yüksektir; karşılığında oylama sürerken ara sonuç hiç kimse tarafından görülemez. Tipik değerlerle seçmen başına gizli oy ≈ 122.400 (zarf) + 84.700 (açma) ≈ **207.100 gas**, açık oyun (≈90.300) yaklaşık **2,3 katı**.
- **Oy verme** maliyeti seçmen listesinin büyüklüğünden bağımsızdır: oy hakkı tek bir kayıt okumasıyla kontrol edilir (kanıt yoktur). Ölçümü ölçeklenebilirlik analizindedir.
`;

const buDosya = dirname(fileURLToPath(import.meta.url));
const hedef = resolve(buDosya, "../../docs/rapor/02-islem-maliyetleri.md");
mkdirSync(dirname(hedef), { recursive: true });
writeFileSync(hedef, md, "utf8");

console.table(sonuclar.map((s) => ({ grup: s.grup, islem: s.islem, gas: bicim(s.gas), not: s.not })));
console.log(`\nRapor yazıldı: ${hedef}`);
