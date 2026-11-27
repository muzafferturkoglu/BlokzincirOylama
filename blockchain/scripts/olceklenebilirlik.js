// Ölçeklenebilirlik analizi — sözleşmede saklanan seçmen listesi (sürüm 0.3.0)
// -----------------------------------------------------------------------------
// Soru 1: 10, 100, 500 ve 1000 seçmenlik bir listeyi sözleşmeye kaydetmek kaç gas?
//         Liste TEK işlemde mi, yoksa parçalara bölünerek mi yüklenmeli?
// Soru 2: Tek bir işleme en fazla kaç adres sığar (işlem başına gas üst sınırı)?
// Soru 3: Oy verme maliyeti, liste büyüdükçe değişiyor mu?
//
// Sonuçlar docs/rapor/03-olceklenebilirlik.md dosyasına yazılır.
// Çalıştırmak için (blockchain klasöründe):  npm run olcek
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

const GUN = 24 * 60 * 60;
const BOYUTLAR = [10, 100, 500, 1000];
const PARCALAR = [500, 250]; // denenen parça büyüklükleri (adres/işlem)
const ISLEM_SINIRI = 16_777_216; // EIP-7825: tek işlemin harcayabileceği en fazla gas (2^24)
const BLOK_SINIRI = 45_000_000; // Ethereum ana ağı blok gas sınırı (ölçüm tarihi itibarıyla yaklaşık)
const bicim = (n) => Math.round(Number(n)).toLocaleString("tr-TR");

// Önceki yöntemin (sürüm 0.2.0: adresler yalnızca not olarak yayınlanır + Merkle kökü)
// ölçülen değerleri; karşılaştırma için (docs/rapor/03, commit 370ea37).
const ONCEKI = { adresBasina: 962, liste1000: 1_063_065, tipikOy1024: 98_798 };

function sahteAdresler(adet, tohum) {
  return Array.from({ length: adet }, (_, i) =>
    ethers.getAddress(ethers.dataSlice(ethers.id(`${tohum}-${i}`), 0, 20)),
  );
}
async function gasOf(txPromise) {
  return (await (await txPromise).wait()).gasUsed;
}

const hesaplar = await ethers.getSigners();
const platform = await ethers.deployContract("OylamaPlatformu");

const simdi = await time.latest();
const baslangic = simdi + 30 * GUN;
let sonSecim = 0;
let sonBolge = 0;

/** Tek bölgeli yeni bir seçim + tüm bölgelerde geçerli bir pusula kurar. */
async function yeniSecim(ad) {
  await (await platform.secimOlustur(ad, baslangic, baslangic + GUN)).wait();
  const secimId = ++sonSecim;
  await (await platform.bolgeEkle(secimId, `${ad} – Bölge`)).wait();
  const bolgeId = ++sonBolge;
  await (await platform.pusulaEkle(secimId, `${ad} – Pusula`, 0, ["A", "B"], [])).wait();
  const pusulaId = Number(await platform.pusulaSayisi());
  return { secimId, bolgeId, pusulaId };
}

/**
 * Listeyi verilen parça büyüklüğüyle yükler. Bir parça işlem sınırını aşarsa
 * { sigmadi: true } döner. Aksi hâlde toplam gas, işlem sayısı ve en pahalı işlem.
 */
async function listeyiYukle(bolgeId, adresler, parca) {
  const baslat = await gasOf(platform.secmenListesiBaslat(bolgeId, adresler.length));
  const islemler = [];
  for (let i = 0; i < adresler.length; i += parca) {
    const dilim = adresler.slice(i, i + parca);
    try {
      islemler.push(await gasOf(platform.secmenleriYayinla(bolgeId, dilim)));
    } catch (hata) {
      return { sigmadi: true, neden: String(hata.shortMessage ?? hata.message).slice(0, 160) };
    }
  }
  const toplam = islemler.reduce((a, b) => a + b, baslat);
  return { baslat, islemler, toplam, islemSayisi: islemler.length + 1, enBuyuk: islemler.reduce((a, b) => (b > a ? b : a), 0n) };
}

// ===========================================================================
// SORU 1 — 10/100/500/1000 seçmen; tek işlem ve parçalı yükleme
// ===========================================================================
console.log("Soru 1: liste kayıt maliyetleri ölçülüyor...");
const tablo = []; // { N, yontem, sonuc }
const oyOrnekleri = []; // oy ölçümü için: { N, pusulaId, s1, s2 }
let imza = 2; // hesaplar[2..] gerçek seçmen olarak kullanılır
for (const N of BOYUTLAR) {
  const yontemler = [{ ad: "Tek işlem", parca: N }, ...PARCALAR.filter((p) => p < N).map((p) => ({ ad: `${p}'lik parçalar`, parca: p }))];
  for (const { ad, parca } of yontemler) {
    const { bolgeId, pusulaId } = await yeniSecim(`N${N}-${ad}`);
    // Oy ölçümü için her N'de ilk yöntemin listesine iki gerçek hesap konur
    const gercek = ad === "Tek işlem" || (N > 500 && parca === 500) ? [hesaplar[imza], hesaplar[imza + 1]] : [];
    const adresler = [...gercek.map((h) => h.address), ...sahteAdresler(N - gercek.length, `N${N}-${parca}`)];
    const sonuc = await listeyiYukle(bolgeId, adresler, parca);
    tablo.push({ N, yontem: ad, parca, sonuc });
    if (gercek.length && !sonuc.sigmadi) {
      oyOrnekleri.push({ N, pusulaId, s1: gercek[0], s2: gercek[1] });
      imza += 2;
    }
    console.log(`  ${N} seçmen, ${ad}: ${sonuc.sigmadi ? "SIĞMADI" : bicim(sonuc.toplam) + " gas"}`);
  }
}

// ===========================================================================
// SORU 2 — Tek işleme kaç adres sığar?
// ===========================================================================
console.log("Soru 2: işlem başına adres sınırı ölçülüyor...");
// Sayaç önceden başlamış (ilk olmayan) parçalarla marjinal adres maliyeti ölçülür.
const { bolgeId: olcBolge } = await yeniSecim("Sınır ölçümü");
await (await platform.secmenListesiBaslat(olcBolge, 2000)).wait();
await (await platform.secmenleriYayinla(olcBolge, sahteAdresler(1, "sinir-ilk"))).wait();
const g250 = await gasOf(platform.secmenleriYayinla(olcBolge, sahteAdresler(250, "sinir-250")));
const g500 = await gasOf(platform.secmenleriYayinla(olcBolge, sahteAdresler(500, "sinir-500")));
const marjinal = Number(g500 - g250) / 250;
const sabit = Number(g500) - 500 * marjinal;
const azami = Math.floor((ISLEM_SINIRI - sabit) / marjinal);
// Hesabı doğrula: azami adres sığmalı (ilk parça biraz daha pahalı olduğundan güvenli taraf: azami - 5)
const { bolgeId: dogrulaBolge } = await yeniSecim("Sınır doğrulama");
await (await platform.secmenListesiBaslat(dogrulaBolge, azami + 50)).wait();
await (await platform.secmenleriYayinla(dogrulaBolge, sahteAdresler(1, "dogrula-ilk"))).wait();
let azamiDogrulama;
try {
  azamiDogrulama = await gasOf(platform.secmenleriYayinla(dogrulaBolge, sahteAdresler(azami - 5, "dogrula-azami")));
} catch (hata) {
  azamiDogrulama = `başarısız: ${String(hata.shortMessage ?? hata.message).slice(0, 120)}`;
}
// Ağın gerçekten sınırı uygulayıp uygulamadığı: sınırı aşan tek işlem denenir
const { bolgeId: asimBolge } = await yeniSecim("Sınır aşımı");
await (await platform.secmenListesiBaslat(asimBolge, azami + 100)).wait();
let asimSonucu;
try {
  const g = await gasOf(platform.secmenleriYayinla(asimBolge, sahteAdresler(azami + 100, "asim")));
  asimSonucu = { reddedildi: false, gas: g };
} catch (hata) {
  asimSonucu = { reddedildi: true, neden: String(hata.shortMessage ?? hata.message).slice(0, 160) };
}

// ===========================================================================
// SORU 3 — Oy verme maliyeti liste büyüklüğüne göre
// ===========================================================================
console.log("Soru 3: oy verme maliyetleri ölçülüyor...");
await time.increaseTo(baslangic);
const oyOlcumleri = [];
for (const { N, pusulaId, s1, s2 } of oyOrnekleri) {
  const ilk = await gasOf(platform.connect(s1).oyVer(pusulaId, 0)); // pusuladaki ilk oy
  const tipik = await gasOf(platform.connect(s2).oyVer(pusulaId, 0)); // sayaçlar başlamış
  oyOlcumleri.push({ N, ilk, tipik });
}

// ===========================================================================
// RAPOR
// ===========================================================================
const surum = await platform.SURUM();
const kayit = (N, yontem) => tablo.find((t) => t.N === N && t.yontem === yontem)?.sonuc;
const tekIslem1000 = kayit(1000, "Tek işlem");
const parca500_1000 = kayit(1000, "500'lik parçalar");
const yuzde = (a, b) => ((Number(a) / Number(b)) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 0 });

const satirlar = tablo
  .map(({ N, yontem, sonuc }) =>
    sonuc.sigmadi
      ? `| ${bicim(N)} | ${yontem} | — | — | **Sığmaz** (işlem sınırı aşılır) | — |`
      : `| ${bicim(N)} | ${yontem} | ${sonuc.islemSayisi} | ${bicim(sonuc.toplam)} | ${bicim(sonuc.enBuyuk)} (sınırın %${yuzde(sonuc.enBuyuk, ISLEM_SINIRI)} kadarı) | ${bicim(Number(sonuc.toplam) / N)} |`,
  )
  .join("\n");

const md = `# Ölçeklenebilirlik Analizi — Sözleşmede Saklanan Seçmen Listesi

> Bu dosya \`blockchain/scripts/olceklenebilirlik.js\` tarafından otomatik üretilmiştir. Yeniden üretmek için \`blockchain\` klasöründe \`npm run olcek\` çalıştırın.
>
> Ölçüm tarihi: ${new Date().toLocaleDateString("tr-TR")} · Sözleşme sürümü: ${surum} · Solidity 0.8.28 (optimizasyon açık) · Hardhat yerel ağı

Sürüm 0.3.0'dan itibaren oy hakkının **tek kaynağı** sözleşmenin deposundaki seçmen kayıtlarıdır: her adres, kayıtlı olduğu bölgeyle birlikte sözleşmeye yazılır ve oy verilirken bu kayıt okunur. (Önceki sürümdeki Merkle kökü/kanıtı kaldırılmıştır.) Bu rapor, bu tasarımın maliyetini ölçer.

## Sonuç

- **Adres başına kayıt maliyeti ≈ ${bicim(marjinal)} gas**'tır ve liste büyüdükçe sabit kalır; liste başına ek olarak bir kez ≈ ${bicim(kayit(10, "Tek işlem")?.baslat ?? 0)} gas'lık "listeyi başlatma" işlemi vardır.
- **Tek bir işleme en fazla ≈ ${bicim(azami)} adres sığar** (işlem başına ${bicim(ISLEM_SINIRI)} gas sınırı, EIP-7825). Bu yüzden **1.000 kişilik liste tek işlemde yüklenemez**; liste parçalara bölünmelidir.
- **Önerilen parça büyüklüğü: 500 adres/işlem.** 500'lük bir parça ≈ ${bicim(parca500_1000?.enBuyuk ?? 0)} gas harcar: sınırın %${yuzde(parca500_1000?.enBuyuk ?? 0, ISLEM_SINIRI)}'i. Bu, sınıra yaklaşmadan pay bırakır ve bir bloğa (≈ ${bicim(BLOK_SINIRI)} gas) birden çok parça sığar. Parçalara bölmek toplam maliyeti neredeyse değiştirmez (işlem başına yalnızca ≈ 21.000 gas'lık sabit ücret eklenir).
- **Parçalı yükleme güvenlidir:** her parça ya bütünüyle kaydedilir ya da hiç kaydedilmez; aynı adres ikinci kez eklenemez; liste tamamlanmadan (yüklenen = beyan edilen sayı) seçimde hiç kimse oy veremez.
- **Oy verme maliyeti liste büyüklüğünden bağımsızdır** (tipik oy ≈ ${bicim(oyOlcumleri[0]?.tipik ?? 0)} gas): oy hakkı tek bir kayıt okumasıyla kontrol edilir.

## 1. Seçmen listesini kaydetmenin maliyeti (gas)

"Toplam" sütunu, listeyi başlatma işlemi dahil tüm işlemlerin toplamıdır. "En pahalı işlem" tek bir işlemin harcadığı en yüksek gas'tır; bunun işlem sınırının (${bicim(ISLEM_SINIRI)}) altında kalması gerekir.

| Seçmen | Yükleme biçimi | İşlem sayısı | Toplam gas | En pahalı işlem | Seçmen başına |
|---:|---|---:|---:|---:|---:|
${satirlar}

${tekIslem1000?.sigmadi ? `> 1.000 seçmenin tek işlemde yüklenmesi denendi ve **reddedildi**: \`${tekIslem1000.neden}\`` : `> Not: Bu ölçümde 1.000 seçmen tek işlemde kabul edildi (${bicim(tekIslem1000?.toplam ?? 0)} gas). Yerel ağ işlem sınırını uygulamıyorsa gerçek ağda bu işlem reddedilir; bkz. Bölüm 2.`}

## 2. Tek işlem mi, parçalara bölmek mi?

| Ölçüm | Değer |
|---|---:|
| Adres başına marjinal maliyet (250'lik ve 500'lük parçalardan) | ${bicim(marjinal)} gas |
| Parça başına sabit maliyet (işlem ücreti + sayaç güncelleme) | ≈ ${bicim(sabit)} gas |
| İşlem başına gas sınırı (EIP-7825) | ${bicim(ISLEM_SINIRI)} gas |
| **Tek işleme sığan en fazla adres (hesap)** | **≈ ${bicim(azami)}** |
| Doğrulama: ${bicim(azami - 5)} adreslik tek parça | ${typeof azamiDogrulama === "bigint" ? `${bicim(azamiDogrulama)} gas (sınırın %${yuzde(azamiDogrulama, ISLEM_SINIRI)} kadarı) — sığdı` : azamiDogrulama} |
| Sınırı aşan ${bicim(azami + 100)} adreslik tek işlem | ${asimSonucu.reddedildi ? "ağ tarafından **reddedildi**" : `yerel ağda kabul edildi (${bicim(asimSonucu.gas)} gas) — gerçek ağda reddedilir`} |

**Değerlendirme:**

- **Tek işlem** yalnızca küçük listelerde (≈ ${bicim(azami)} adrese kadar) mümkündür. Sınıra yakın bir işlem, gas tahmininde küçük bir sapmada bile reddedilebilir ve reddedilirse ödenen ücret boşa gider. Bu yüzden önerilmez.
- **500'lük parçalar** sınırın yaklaşık %${yuzde(parca500_1000?.enBuyuk ?? 0, ISLEM_SINIRI)}'ini kullanır; pay bırakır, işlem sayısını düşük tutar. Proje bu değeri kullanır (\`PARCA = 500\`: görevli paneli ve demo betikleri).
- **250'lik parçalar** da güvenlidir; işlem sayısı iki katına çıkar, toplam maliyet yalnızca işlem başına sabit ücret kadar artar. Blokların dolu olduğu yoğun bir ağda daha küçük parçalar daha kolay bloğa girer.
- Parçalar sırayla gönderilir. Yarıda kalırsa görevli kaldığı yerden devam eder; zaten kayıtlı bir adresi tekrar göndermek işlemi bütünüyle reddeder (\`SecmenZatenKayitli\`), böylece hiçbir adres iki kez sayılmaz.

## 3. Oy verme maliyeti, liste büyüklüğüne göre

| Listedeki seçmen | Pusuladaki ilk oy | Tipik oy |
|---:|---:|---:|
${oyOlcumleri.map((o) => `| ${bicim(o.N)} | ${bicim(o.ilk)} | ${bicim(o.tipik)} |`).join("\n")}

Oy hakkı, seçmenin adresine karşılık gelen **tek bir kayıt** okunarak kontrol edilir. Bu yüzden oy maliyeti seçmen sayısından bağımsızdır; önceki sürümdeki gibi kanıt uzunluğuna bağlı bir artış yoktur.

## 4. Önceki yöntemle karşılaştırma (sürüm 0.2.0)

| | Sürüm 0.2.0 (not + Merkle kökü) | Sürüm ${surum} (sözleşmede kayıt) |
|---|---:|---:|
| Adres başına kayıt | ${bicim(ONCEKI.adresBasina)} gas | ${bicim(marjinal)} gas |
| 1.000 kişilik liste (toplam) | ${bicim(ONCEKI.liste1000)} gas | ${bicim(parca500_1000?.toplam ?? 0)} gas |
| Tipik oy (≈1.000 kişilik liste) | ${bicim(ONCEKI.tipikOy1024)} gas | ${bicim(oyOlcumleri.find((o) => o.N === 1000)?.tipik ?? 0)} gas |
| Oy hakkının kaynağı | Merkle kökü (listeden bağımsız yazılabilir) | Sözleşmedeki adres kaydı (tek kaynak) |
| Görevli, listede görünmeyen bir adrese oy hakkı verebilir mi? | **Evet** (köke gizli adres eklenebiliyordu) | **Hayır** (kayıt = yayınlanan not; test: \`SecmenKaydiGuvenlik.test.js\`) |
| Aynı adresin iki bölgeye kaydı | Yalnızca tespit edilebiliyordu | Sözleşme reddeder |

Liste yükleme maliyeti yaklaşık **${(marjinal / ONCEKI.adresBasina).toLocaleString("tr-TR", { maximumFractionDigits: 0 })} kat** artmıştır; karşılığında oy hakkının tek ve denetlenebilir bir kaynağı vardır. Oy verme ise biraz ucuzlamıştır. Liste yükleme seçim başına bir kez, görevli tarafından yapılır; oy verme ise her seçmen tarafından yapılır.

## Sınırlar

- Ölçümler Hardhat yerel ağında yapılmıştır; gas miktarları gerçek ağla aynıdır, ama ücret (gas fiyatı) ağa ve zamana göre değişir. Bu rapor ücret hesabı yapmaz.
- Blok gas sınırı (≈ ${bicim(BLOK_SINIRI)}) ağın ayarıdır ve zamanla değişebilir; 500'lük parça seçimi buna değil, işlem başına sınıra (${bicim(ISLEM_SINIRI)}) göre yapılmıştır.
- Çok büyük listelerde (ör. 1.000.000 seçmen) yükleme ≈ ${bicim((1_000_000 * marjinal) / 1e9)} milyar gas ve ${bicim(1_000_000 / 500)} işlem gerektirir. Bu, gerçek ağda yüksek bir maliyettir; proje bu ölçeği hedeflememektedir (bkz. proje planı, bilinen sınırlar).
`;

const buDosya = dirname(fileURLToPath(import.meta.url));
const hedef = resolve(buDosya, "../../docs/rapor/03-olceklenebilirlik.md");
mkdirSync(dirname(hedef), { recursive: true });
writeFileSync(hedef, md, "utf8");

console.log("\nListe kaydı (gas):");
console.table(
  tablo.map(({ N, yontem, sonuc }) => ({
    secmen: N,
    yontem,
    islem: sonuc.sigmadi ? "-" : sonuc.islemSayisi,
    toplam: sonuc.sigmadi ? "SIĞMADI" : bicim(sonuc.toplam),
    en_pahali: sonuc.sigmadi ? "-" : bicim(sonuc.enBuyuk),
    secmen_basina: sonuc.sigmadi ? "-" : bicim(Number(sonuc.toplam) / N),
  })),
);
console.log(`Marjinal ≈ ${bicim(marjinal)} gas/adres · sabit ≈ ${bicim(sabit)} · tek işleme en fazla ≈ ${bicim(azami)} adres`);
console.log(`Doğrulama (${azami - 5} adres): ${typeof azamiDogrulama === "bigint" ? bicim(azamiDogrulama) : azamiDogrulama}`);
console.log(`Sınır aşımı (${azami + 100} adres): ${asimSonucu.reddedildi ? "REDDEDİLDİ: " + asimSonucu.neden : "kabul edildi " + bicim(asimSonucu.gas)}`);
console.log("Oy verme (gas):");
console.table(oyOlcumleri.map((o) => ({ secmen: o.N, ilk: bicim(o.ilk), tipik: bicim(o.tipik) })));
console.log(`\nRapor yazıldı: ${hedef}`);
