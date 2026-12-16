// SANDIK YÖNTEMİ · DEMO KURULUMU
// -----------------------------------------------------------------------------
// SandikPlatformu sözleşmesini yükler ve iki örnek sandıklı seçim kurar:
//
//   1) "Okul Temsilciliği Seçimi" – oylama bitti, SAYIM sürüyor (tutanak örnekleri hazır):
//        9-A  : okul temsilcisi tutanağı KESİNLEŞTİ (iki üye aynı sayılar); sınıf başkanı 1/2 onaylı
//        9-B  : iki üye FARKLI sayılar girdi → UYUŞMAZLIK
//        10-A : henüz kimse girmedi (kurulda 0xa0Ee…9720 hesabı da var: MetaMask'la tutanak girilebilir)
//   2) "Apartman Yönetim Kurulu (Sandıklı)" – birkaç dakika sonra başlar, 1 gün sürer.
//
// Bağlantı bilgisi web sitesinin okuyacağı frontend/public/sandik-dagitim.json dosyasına yazılır.
// Asıl demo (OylamaPlatformu, dagitim.json) bu betikten ETKİLENMEZ.
//
// Kullanım (blockchain klasöründe):
//   npm run sandik:dugum   → 8546'da ayrı deneme zinciri
//   npm run sandik:kur     → bu betik
// -----------------------------------------------------------------------------

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { network } from "hardhat";

const baglanti = await network.getOrCreate();
const { ethers, networkHelpers } = baglanti;
const { time } = networkHelpers;
// Ağ adresi Hardhat'te düz metin ya da sonradan çözülen bir değer olabilir
const agAdresi = baglanti.networkConfig?.url;
const rpcAdresi =
  typeof agAdresi === "string" ? agAdresi : ((await agAdresi?.get?.()) ?? "http://127.0.0.1:8546");

const SAAT = 60 * 60;
const GUN = 24 * SAAT;
const ADAY_SECIMI = 0;
const REFERANDUM = 1;
const TUM_SANDIKLAR = [];
const BELGE_YOK = ethers.ZeroHash;

const h = await ethers.getSigners();
const yonetici = h[0];
const bekle = async (islem) => (await islem).wait();

// ---------------------------------------------------------------------------
// 1) Sözleşmeyi yükle
// ---------------------------------------------------------------------------
console.log(`Sözleşme yükleniyor (${rpcAdresi})...`);
const platform = await ethers.deployContract("SandikPlatformu", [], yonetici);
await platform.waitForDeployment();
const yuklemeBlogu = (await platform.deploymentTransaction().wait()).blockNumber;
const sozlesmeAdresi = await platform.getAddress();
console.log(`✓ SandikPlatformu: ${sozlesmeAdresi} (blok ${yuklemeBlogu})`);

// ---------------------------------------------------------------------------
// 2) Okul seçimi: kur, oylamayı bitir, tutanak örneklerini gir
// ---------------------------------------------------------------------------
let simdi = await time.latest();
const okulBaslangic = simdi + 60;
const okulBitis = okulBaslangic + 60;
await bekle(platform.sandikliSecimOlustur("Okul Temsilciliği Seçimi", okulBaslangic, okulBitis, 2 * GUN, 2));
const okul = Number(await platform.secimSayisi());

await bekle(platform.sandikEkle(okul, "9-A sınıfı", 30, [h[1].address, h[2].address, h[3].address]));
await bekle(platform.sandikEkle(okul, "9-B sınıfı", 28, [h[4].address, h[5].address, h[6].address]));
await bekle(platform.sandikEkle(okul, "10-A sınıfı", 32, [h[7].address, h[8].address, h[9].address]));
const [s9A, s9B, s10A] = (await platform.secimSandiklari(okul)).map(Number);

await bekle(
  platform.pusulaEkle(okul, "Okul temsilcisi", ADAY_SECIMI, ["Ayşe Kaya", "Mehmet Demir", "Zeynep Çelik"], TUM_SANDIKLAR),
);
await bekle(platform.pusulaEkle(okul, "Sınıf başkanı – 9-A", ADAY_SECIMI, ["Elif Yıldız", "Burak Aydın"], [s9A]));
const [pTemsilci, pBaskan] = (await platform.secimPusulalari(okul)).map(Number);
console.log(`✓ Okul seçimi kuruldu: 3 sandık, 2 pusula`);

// Kâğıtla oylama yapıldı varsayılır: saati oylamanın sonuna sar (YALNIZCA bu deneme zincirinde)
await time.increaseTo(okulBitis + 5);

const fotograf9A = ethers.keccak256(ethers.toUtf8Bytes("9-A sınıfı · okul temsilcisi tutanağı"));
await bekle(platform.connect(h[1]).tutanakGir(pTemsilci, s9A, [12, 9, 6], 1, fotograf9A));
await bekle(platform.connect(h[2]).tutanakGir(pTemsilci, s9A, [12, 9, 6], 1, fotograf9A)); // → kesinleşir
await bekle(platform.connect(h[1]).tutanakGir(pBaskan, s9A, [15, 12], 1, BELGE_YOK)); // 1/2 onay
await bekle(platform.connect(h[4]).tutanakGir(pTemsilci, s9B, [8, 11, 7], 0, BELGE_YOK));
await bekle(platform.connect(h[5]).tutanakGir(pTemsilci, s9B, [8, 12, 7], 0, BELGE_YOK)); // → uyuşmazlık
console.log("✓ Tutanak örnekleri: 9-A kesin · 9-B uyuşmazlık · 10-A bekliyor");

// ---------------------------------------------------------------------------
// 3) Apartman seçimi: birkaç dakika sonra başlar
// ---------------------------------------------------------------------------
simdi = await time.latest();
await bekle(platform.sandikliSecimOlustur("Apartman Yönetim Kurulu (Sandıklı)", simdi + 5 * 60, simdi + GUN, GUN, 2));
const apartman = Number(await platform.secimSayisi());
await bekle(platform.sandikEkle(apartman, "Apartman toplantı salonu", 18, [h[1].address, h[2].address]));
await bekle(platform.pusulaEkle(apartman, "Apartman yöneticisi", ADAY_SECIMI, ["Ali Yılmaz", "Ayşe Demir"], TUM_SANDIKLAR));
await bekle(platform.pusulaEkle(apartman, "Asansör yenilensin mi?", REFERANDUM, ["Evet", "Hayır"], TUM_SANDIKLAR));
console.log("✓ Apartman seçimi kuruldu (5 dakika sonra başlar)");

// ---------------------------------------------------------------------------
// 4) Web sitesi için bağlantı bilgisi
// ---------------------------------------------------------------------------
const buKlasor = dirname(fileURLToPath(import.meta.url));
const siteDosyasi = resolve(buKlasor, "../../../frontend/public/sandik-dagitim.json");
const abi = JSON.parse((await ethers.getContractFactory("SandikPlatformu")).interface.formatJson());
mkdirSync(dirname(siteDosyasi), { recursive: true });
writeFileSync(
  siteDosyasi,
  JSON.stringify(
    {
      aciklama: "npm run sandik:kur tarafından üretilir; elle düzenlemeyin.",
      chainId: 31337,
      rpcAdresi,
      sozlesmeAdresi,
      yuklemeBlogu,
      abi,
    },
    null,
    2,
  ),
  "utf8",
);
console.log(`✓ Site bağlantı bilgisi yazıldı: ${siteDosyasi}`);
