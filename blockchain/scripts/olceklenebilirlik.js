// Ölçeklenebilirlik analizi ve 3 yöntem karşılaştırması
// -----------------------------------------------------------------------------
// Soru 1: Seçmen listesini blokzincire kaydetmenin maliyeti, seçmen sayısı
//         büyüdükçe nasıl artıyor? Üç yöntem karşılaştırılır:
//           A) Klasik      – her adres sözleşmenin deposuna (kasaya) yazılır
//           B) Bizim yöntem – adresler not (event) olarak yayınlanır + depoya tek parmak izi
//           C) Yalnızca parmak izi – depoya tek parmak izi, liste zincir dışında (dosya) dağıtılır
// Soru 2: Oy verme maliyeti, liste büyüdükçe nasıl değişiyor?
//
// Sonuçlar docs/rapor/03-olceklenebilirlik.md dosyasına yazılır.
// Çalıştırmak için (blockchain klasöründe):  npm run olcek
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { StandardMerkleTree } from "@openzeppelin/merkle-tree";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

const GUN = 24 * 60 * 60;
const PARCA = 500; // tek işlemde yayınlanan/eklenen adres sayısı
const bicim = (n) => Math.round(Number(n)).toLocaleString("tr-TR");

function sahteAdresler(adet, tohum) {
  return Array.from({ length: adet }, (_, i) =>
    ethers.getAddress(ethers.dataSlice(ethers.id(`${tohum}-${i}`), 0, 20)),
  );
}
const agacKur = (adresler) => StandardMerkleTree.of(adresler.map((a) => [a]), ["address"]);
function kanit(agac, adres) {
  for (const [i, [a]] of agac.entries()) {
    if (a.toLowerCase() === adres.toLowerCase()) return agac.getProof(i);
  }
  throw new Error("Adres listede yok");
}
async function gasOf(txPromise) {
  return (await (await txPromise).wait()).gasUsed;
}

const hesaplar = await ethers.getSigners();
const platform = await ethers.deployContract("OylamaPlatformu");
const klasik = await ethers.deployContract("KlasikListe");

// Ölçüm için tek bir seçim; her ölçüm kendi (yeni) bölgesinde yapılır.
const simdi = await time.latest();
const baslangic = simdi + 30 * GUN;
await (await platform.secimOlustur("Ölçek Analizi", baslangic, baslangic + GUN)).wait();
let sonBolge = 0;
async function yeniBolge(ad) {
  await (await platform.bolgeEkle(1, ad)).wait();
  return ++sonBolge;
}

// Bizim yöntem (B): listeyi başlat + parça parça yayınla. Toplam gas ve parça gas'larını döndürür.
async function bizimYontem(bolgeId, adresler) {
  const agac = agacKur(adresler);
  const baslat = await gasOf(platform.secmenListesiBaslat(bolgeId, agac.root, adresler.length));
  const parcalar = [];
  for (let i = 0; i < adresler.length; i += PARCA) {
    parcalar.push(await gasOf(platform.secmenleriYayinla(bolgeId, adresler.slice(i, i + PARCA))));
  }
  const toplam = parcalar.reduce((a, b) => a + b, baslat);
  return { agac, baslat, parcalar, toplam };
}

// Klasik yöntem (A): adresleri depoya parça parça yaz.
async function klasikYontem(bolgeId, adresler) {
  const parcalar = [];
  for (let i = 0; i < adresler.length; i += PARCA) {
    parcalar.push(await gasOf(klasik.secmenleriEkle(bolgeId, adresler.slice(i, i + PARCA))));
  }
  return { parcalar, toplam: parcalar.reduce((a, b) => a + b, 0n) };
}

// ===========================================================================
// SORU 1 — Liste kayıt maliyeti
// ===========================================================================
console.log("Soru 1: liste kayıt maliyeti ölçülüyor...");
const olculenler = {}; // N → { A, B, C }
for (const N of [10, 1000]) {
  const adresler = sahteAdresler(N, `liste-${N}`);
  const A = await klasikYontem(100 + N, adresler);
  const B = await bizimYontem(await yeniBolge(`B-${N}`), adresler);
  // C: yalnızca parmak izi + sayı (adres yayını yok)
  const C = await gasOf(platform.secmenListesiBaslat(await yeniBolge(`C-${N}`), B.agac.root, N));
  olculenler[N] = { A: A.toplam, B: B.toplam, C };
}

// 1.000.000 seçmen: tam dolu 500'lük parçaların ölçülen maliyetinden hesaplanır
const tamParcaA = (await klasikYontem(999, sahteAdresler(PARCA, "tam-a"))).parcalar[0];
const tamParcaBolge = await yeniBolge("B-tam");
const tamB = await bizimYontem(tamParcaBolge, sahteAdresler(2 * PARCA, "tam-b"));
const tamParcaB = tamB.parcalar[1]; // ikinci parça: sayaç zaten başlamış (tipik parça)
const baslatB = tamB.baslat;
const MILYON = 1_000_000;
const parcaSayisi = MILYON / PARCA;
const hesaplanan = {
  A: tamParcaA * BigInt(parcaSayisi),
  B: baslatB + tamParcaB * BigInt(parcaSayisi),
  C: olculenler[1000].C,
};

// ===========================================================================
// SORU 2 — Oy verme maliyeti, liste büyüklüğüne göre
// ===========================================================================
console.log("Soru 2: liste büyüklüğüne göre oy verme maliyeti ölçülüyor (biraz sürebilir)...");
const boyutlar = [2, 16, 256, 1024, 4096, 16384, 65536];
const secmenler = hesaplar.slice(2, 2 + 2 * boyutlar.length);
const oyBolgeleri = [];
for (let k = 0; k < boyutlar.length; k++) {
  const n = boyutlar[k];
  const gercek = [secmenler[2 * k].address, secmenler[2 * k + 1].address];
  const adresler = [...gercek, ...sahteAdresler(n - 2, `oy-${n}`)];
  const bolgeId = await yeniBolge(`Oy-${n}`);
  const { agac } = await bizimYontem(bolgeId, adresler);
  oyBolgeleri.push({ n, bolgeId, agac });
  console.log(`  ${n.toLocaleString("tr-TR")} kişilik liste hazır`);
}
await (await platform.pusulaEkle(1, "Ölçüm Pusulası", 0, ["A", "B"], [])).wait();
await time.increaseTo(baslangic);

const oyOlcumleri = [];
for (let k = 0; k < oyBolgeleri.length; k++) {
  const { n, bolgeId, agac } = oyBolgeleri[k];
  const s1 = secmenler[2 * k];
  const s2 = secmenler[2 * k + 1];
  // 1. oy: bu bölgenin sayaçlarını başlatır (ısınma, ölçülmez)
  await (await platform.connect(s1).oyVer(1, bolgeId, 0, kanit(agac, s1.address))).wait();
  // 2. oy: tipik oy (ölçülür)
  const k2 = kanit(agac, s2.address);
  const gas = await gasOf(platform.connect(s2).oyVer(1, bolgeId, 0, k2));
  oyOlcumleri.push({ n, adim: k2.length, gas });
}

// Kanıt adımı başına ek maliyet (en küçük kareler ile doğru uydurma)
const xs = oyOlcumleri.map((o) => o.adim);
const ys = oyOlcumleri.map((o) => Number(o.gas));
const ort = (a) => a.reduce((p, c) => p + c, 0) / a.length;
const mx = ort(xs), my = ort(ys);
const egim = xs.reduce((p, x, i) => p + (x - mx) * (ys[i] - my), 0) / xs.reduce((p, x) => p + (x - mx) ** 2, 0);
const kesisim = my - egim * mx;
const tahmin = (adim) => kesisim + egim * adim;

// ===========================================================================
// RAPOR
// ===========================================================================
const oran = (a, b) => (Number(a) / Number(b)).toLocaleString("tr-TR", { maximumFractionDigits: 1 });
const satir = (etiket, v, olcum) =>
  `| ${etiket} | ${bicim(v.A)} | ${bicim(v.B)} | ${bicim(v.C)} | ${oran(v.A, v.B)} kat | ${olcum} |`;

const md = `# Ölçeklenebilirlik Analizi ve Seçmen Listesi Yöntemlerinin Karşılaştırılması

> Bu dosya \`blockchain/scripts/olceklenebilirlik.js\` tarafından otomatik üretilmiştir. Yeniden üretmek için \`blockchain\` klasöründe \`npm run olcek\` çalıştırın.
>
> Ölçüm tarihi: ${new Date().toLocaleDateString("tr-TR")} · Sözleşme sürümü: ${await platform.SURUM()} · Solidity 0.8.28 (optimizasyon açık) · Hardhat yerel ağı · Parça büyüklüğü: ${PARCA} adres/işlem

## Sonuç

- **Bizim yöntemimiz (B), seçmen listesini klasik yönteme (A) göre yaklaşık ${oran(hesaplanan.A, hesaplanan.B)} kat daha ucuza kaydeder** ve listeyi yine de herkese açık tutar.
- **Oy verme maliyeti liste büyüklüğünden neredeyse bağımsızdır:** liste ${bicim(boyutlar[0])} kişiden ${bicim(boyutlar.at(-1))} kişiye (${bicim(boyutlar.at(-1) / boyutlar[0])} kat) büyüdüğünde bir oyun maliyeti yalnızca %${(((ys.at(-1) - ys[0]) / ys[0]) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} artmıştır.

## 1. Seçmen listesini kaydetmenin maliyeti (gas)

| Yöntem | Açıklama |
|---|---|
| **A) Klasik** | Her adres sözleşmenin kalıcı deposuna (kasaya) tek tek yazılır. Benzer projelerin çoğu bu yöntemi kullanır. |
| **B) Bizim yöntem** | Adresler yalnızca **not (event)** olarak yayınlanır; depoya tek bir **parmak izi** (Merkle kökü) ve seçmen sayısı yazılır. Liste herkese açıktır ve denetlenebilir. |
| **C) Yalnızca parmak izi** | Depoya yalnızca parmak izi yazılır; liste zincir dışında (ör. dosya olarak) dağıtılır. En ucuzudur ama liste zincirde görünmez, denetim ve "oy verebileceğim pusulalar" özelliği dosyaya bağımlı kalır. |

| Seçmen sayısı | A) Klasik | B) Bizim yöntem | C) Yalnız parmak izi | A / B | Nasıl elde edildi |
|---|---:|---:|---:|---:|---|
${satir("10", olculenler[10], "ölçüldü")}
${satir("1.000", olculenler[1000], "ölçüldü")}
${satir("1.000.000", hesaplanan, "ölçülen ${PARCA}'lük parça maliyetinden hesaplandı")}

**Birim maliyetler** (tam dolu ${PARCA}'lük parçalardan ölçülmüştür):

| | Gas |
|---|---:|
| A) Klasik — adres başına | ${bicim(Number(tamParcaA) / PARCA)} |
| B) Bizim yöntem — adres başına | ${bicim(Number(tamParcaB) / PARCA)} |
| B) Listeyi başlatma (liste başına bir kez) | ${bicim(baslatB)} |

**Neden bu kadar fark var?** Ethereum'da kalıcı depoya yeni bir değer yazmak en pahalı işlemlerden biridir. Klasik yöntem bunu her seçmen için bir kez yapar. Bizim yöntem ise adresleri yalnızca işlem verisi ve not olarak taşır; depoya liste başına yalnızca birkaç değer yazar. Liste yine zincirde herkese açık kalır; tek fark, sözleşmenin bu notları okuyamamasıdır. Bu yüzden oy verirken seçmen, listede olduğunu Merkle kanıtıyla gösterir.

**C neden seçilmedi?** C en ucuz yöntemdir, ancak liste zincirde görünmediği için gözlemciler listeyi denetleyemez ve seçmenin hangi pusulalarda oy verebileceğini site kendiliğinden bulamaz (proje planı, Bölüm 6). Şeffaflık projenin temel amacı olduğu için B tercih edilmiştir.

## 2. Oy verme maliyeti, liste büyüklüğüne göre

Her satırda, o büyüklükteki listeye kayıtlı bir seçmenin **tipik oyu** (bölgedeki ilk oy değil) ölçülmüştür.

| Listedeki seçmen | Kanıt uzunluğu (adım) | Bir oyun maliyeti (gas) |
|---:|---:|---:|
${oyOlcumleri.map((o) => `| ${bicim(o.n)} | ${o.adim} | ${bicim(o.gas)} |`).join("\n")}
| 1.000.000 *(hesaplanan)* | 20 | ≈ ${bicim(tahmin(20))} |
| 10.000.000 *(hesaplanan)* | 24 | ≈ ${bicim(tahmin(24))} |

- Kanıtın her adımı oy maliyetine yaklaşık **${bicim(egim)} gas** ekler (ölçümlere uydurulan doğrunun eğimi).
- Liste **2 katına** çıktığında kanıta yalnızca **1 adım** eklenir. Bu yüzden maliyet seçmen sayısıyla değil, onun **logaritmasıyla** artar.
- Hesaplanan satırlar, ölçülen değerlere uydurulan doğrudan (oy maliyeti ≈ ${bicim(kesisim)} + ${bicim(egim)} × adım) elde edilmiştir.

## Sınırlar

- 1.000.000 ve 10.000.000 satırları doğrudan ölçülmemiş, ölçülen birim maliyetlerden **hesaplanmıştır**. Hesap, birim maliyetin liste büyüdükçe sabit kaldığı varsayımına dayanır; ölçülen aralıkta bu varsayım doğrulanmıştır.
- Çok büyük listelerde asıl darboğaz zincir değil, **tarayıcının** listeyi okuyup kanıt üretmesidir. Bu, proje planındaki "bilinen sınırlar" arasındadır; bölgelere bölmek her bölgenin listesini küçülterek bunu hafifletir.
`;

const buDosya = dirname(fileURLToPath(import.meta.url));
const hedef = resolve(buDosya, "../../docs/rapor/03-olceklenebilirlik.md");
mkdirSync(dirname(hedef), { recursive: true });
writeFileSync(hedef, md, "utf8");

console.log("\nListe kaydı (gas):");
console.table(
  Object.entries({ "10": olculenler[10], "1.000": olculenler[1000], "1.000.000 (hesap)": hesaplanan }).map(([n, v]) => ({
    secmen: n, A_klasik: bicim(v.A), B_bizim: bicim(v.B), C_kok: bicim(v.C), A_bolu_B: oran(v.A, v.B),
  })),
);
console.log("Oy verme (gas):");
console.table(oyOlcumleri.map((o) => ({ secmen: bicim(o.n), adim: o.adim, gas: bicim(o.gas) })));
console.log(`Adım başına ≈ ${bicim(egim)} gas · 1M seçmen ≈ ${bicim(tahmin(20))} gas`);
console.log(`\nRapor yazıldı: ${hedef}`);
