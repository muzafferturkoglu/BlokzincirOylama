// ZİNCİRİ GÖSTER
// -----------------------------------------------------------------------------
// Blokzincirdeki bilgileri WEB SİTESİ OLMADAN, doğrudan düğümden okuyup
// terminale yazar. Sunumda "zincirde ne yazıyor, göster" sorusu için.
//
// Ne yapar?  Sadece OKUR. Hiçbir işlem göndermez, cüzdan istemez, ücret yok.
//
// Kullanım:  Proje klasöründeki Zinciri-Goster.cmd dosyasına çift tıklayın
//            ya da blockchain klasöründe:  npm run zincir
// -----------------------------------------------------------------------------

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ethers } from "ethers";

const klasor = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "frontend", "public");
const SON_KAC = 10; // Son kaç oy / tutanak gösterilsin

function dagitimOku(dosya) {
  const yol = join(klasor, dosya);
  return existsSync(yol) ? JSON.parse(readFileSync(yol, "utf8")) : null;
}

const cizgi = (k = "═") => console.log(k.repeat(72));
const baslik = (metin) => {
  console.log();
  cizgi();
  console.log("  " + metin);
  cizgi();
};
const tarih = (sn) =>
  new Date(Number(sn) * 1000).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
const kisa = (adres) => `${adres.slice(0, 6)}…${adres.slice(-4)}`;

const ana = dagitimOku("dagitim.json");
const sandikDagitim = dagitimOku("sandik-dagitim.json");
if (!ana) {
  console.log("Dağıtım bilgisi bulunamadı. Önce Demoyu-Baslat.cmd ile demoyu başlatın.");
  process.exit(1);
}

const saglayici = new ethers.JsonRpcProvider(ana.rpcAdresi, ana.chainId, { staticNetwork: true });

try {
  await saglayici.getBlockNumber();
} catch {
  console.log(`Düğüme ulaşılamadı (${ana.rpcAdresi}). "Demo zinciri" penceresi açık mı?`);
  process.exit(1);
}

// -----------------------------------------------------------------------------
// 1) DÜĞÜM
// -----------------------------------------------------------------------------
const sonBlok = await saglayici.getBlock("latest");
baslik("1) DÜĞÜM (blokzinciri tutan program)");
console.log(`  Adres            : ${ana.rpcAdresi}`);
console.log(`  Zincir no        : ${ana.chainId}`);
console.log(`  Son blok         : #${sonBlok.number}   (${tarih(sonBlok.timestamp)})`);

for (const [ad, d] of [
  ["Ana sözleşme", ana],
  ["Sandık sözleşmesi", sandikDagitim],
]) {
  if (!d) continue;
  const kod = await saglayici.getCode(d.sozlesmeAdresi);
  const bayt = (kod.length - 2) / 2;
  console.log(`  ${ad.padEnd(17)}: ${d.sozlesmeAdresi}   (zincirdeki kodu: ${bayt} bayt)`);
}

// -----------------------------------------------------------------------------
// 2) ANA SİSTEM
// -----------------------------------------------------------------------------
const platform = new ethers.Contract(ana.sozlesmeAdresi, ana.abi, saglayici);
const secimSayisi = Number(await platform.secimSayisi());
baslik(`2) ANA SİSTEM — zincirdeki seçimler (${secimSayisi} adet)`);

const pusulaAdi = {};
const secenekAdlari = {};
const bolgeAdi = {};

for (let s = 1; s <= secimSayisi; s++) {
  const secim = await platform.secimler(s);
  const gizli = await platform.gizliOy(s);
  console.log();
  console.log(`  Seçim ${s}: ${secim.ad}${secim.iptal ? "   [İPTAL]" : ""}${gizli ? "   [GİZLİ OY]" : ""}`);
  console.log(`    Yönetici : ${secim.yonetici}`);
  console.log(`    Zaman    : ${tarih(secim.baslangic)} → ${tarih(secim.bitis)}`);

  for (const b of (await platform.secimBolgeleri(s)).map(Number)) {
    const bolge = await platform.bolgeler(b);
    bolgeAdi[b] = bolge.ad;
    console.log(`    Bölge    : ${bolge.ad}  (seçmen listesinde ${bolge.secmenSayisi} adres)`);
  }

  for (const p of (await platform.secimPusulalari(s)).map(Number)) {
    const pusula = await platform.pusulalar(p);
    const secenekler = await platform.pusulaSecenekleri(p);
    pusulaAdi[p] = pusula.baslik;
    secenekAdlari[p] = secenekler;
    const sonuclar = await platform.oySonuclari(p);
    const toplam = gizli ? await platform.toplamZarf(p) : await platform.toplamOy(p);
    console.log(`    Pusula   : ${pusula.baslik}  (${gizli ? "atılan zarf" : "toplam oy"}: ${toplam})`);
    secenekler.forEach((ad, i) => console.log(`                 - ${ad.padEnd(28)} ${sonuclar[i]} oy`));
  }
}

const oyOlaylari = await platform.queryFilter(platform.filters.OyVerildi(), 0, "latest");
baslik(`Zincirdeki OY KAYITLARI — toplam ${oyOlaylari.length}, son ${Math.min(SON_KAC, oyOlaylari.length)} tanesi`);
if (oyOlaylari.length === 0) console.log("  Henüz açık oy yok.");
for (const o of oyOlaylari.slice(-SON_KAC)) {
  const { pusulaId, secmen, bolgeId, secenekNo } = o.args;
  const secenek = secenekAdlari[Number(pusulaId)]?.[Number(secenekNo)] ?? `#${secenekNo}`;
  console.log(
    `  Blok #${String(o.blockNumber).padEnd(5)} seçmen ${kisa(secmen)}  ` +
      `${bolgeAdi[Number(bolgeId)] ?? ""} → "${secenek}"`,
  );
  console.log(`              işlem: ${o.transactionHash}`);
}

// -----------------------------------------------------------------------------
// 3) SANDIK SİSTEMİ
// -----------------------------------------------------------------------------
if (sandikDagitim) {
  const sp = new ethers.Contract(sandikDagitim.sozlesmeAdresi, sandikDagitim.abi, saglayici);
  const sSayisi = Number(await sp.secimSayisi());
  baslik(`3) SANDIK SİSTEMİ — zincirdeki seçimler (${sSayisi} adet)`);

  const sandikAdi = {};
  const sPusulaSecenek = {};

  for (let s = 1; s <= sSayisi; s++) {
    const secim = await sp.secimler(s);
    console.log();
    console.log(`  Seçim ${s}: ${secim.ad}${secim.iptal ? "   [İPTAL]" : ""}`);
    console.log(`    Yönetici : ${secim.yonetici}`);
    console.log(`    Zaman    : ${tarih(secim.baslangic)} → ${tarih(secim.bitis)}`);
    console.log(`    Onay eşiği: aynı sayıyı en az ${secim.onayEsigi} kurul üyesi girmeli`);

    const sandiklar = (await sp.secimSandiklari(s)).map(Number);
    for (const k of sandiklar) {
      const bilgi = await sp.sandikBilgisi(k);
      sandikAdi[k] = bilgi.ad;
      console.log(`    Sandık   : ${bilgi.ad}  (kayıtlı seçmen ${bilgi.kayitliSecmen})`);
      console.log(`               kurul: ${bilgi.kurul.map(kisa).join(", ")}`);
    }

    for (const p of (await sp.secimPusulalari(s)).map(Number)) {
      const pusula = await sp.pusulaBilgisi(p);
      sPusulaSecenek[p] = pusula.secenekler;
      const sonuclar = await sp.oySonuclari(p);
      const kesin = await sp.kesinSandikSayisi(p);
      console.log(`    Pusula   : ${pusula.baslik}  (kesinleşen sandık: ${kesin}/${sandiklar.length})`);
      pusula.secenekler.forEach((ad, i) => console.log(`                 - ${ad.padEnd(28)} ${sonuclar[i]} oy`));
    }
  }

  const tutanaklar = await sp.queryFilter(sp.filters.TutanakGirildi(), 0, "latest");
  baslik(
    `Zincirdeki TUTANAK GİRİŞLERİ — toplam ${tutanaklar.length}, son ${Math.min(SON_KAC, tutanaklar.length)} tanesi`,
  );
  if (tutanaklar.length === 0) console.log("  Henüz tutanak girilmedi.");
  for (const t of tutanaklar.slice(-SON_KAC)) {
    const { pusulaId, sandikId, uye, oylar, gecersiz } = t.args;
    const adlar = sPusulaSecenek[Number(pusulaId)] ?? [];
    const sayilar = oylar.map((n, i) => `${adlar[i] ?? "#" + i}: ${n}`).join(", ");
    console.log(`  Blok #${String(t.blockNumber).padEnd(5)} üye ${kisa(uye)}  ${sandikAdi[Number(sandikId)] ?? ""}`);
    console.log(`              ${sayilar}, geçersiz: ${gecersiz}`);
    console.log(`              işlem: ${t.transactionHash}`);
  }
}

console.log();
console.log("Bu bilgilerin hepsi web sitesi kullanılmadan, doğrudan düğümden okundu.");
process.exit(0);
