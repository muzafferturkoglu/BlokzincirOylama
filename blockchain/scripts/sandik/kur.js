// SANDIK YÖNTEMİ · DEMO KURULUMU
// -----------------------------------------------------------------------------
// SandikPlatformu sözleşmesini yükler ve iki örnek sandıklı seçim kurar:
//
//   1) "Okul Temsilciliği Seçimi" – kâğıtla oylama bitti, SAYIM sürüyor:
//        9-A  : iki pusulanın tutanağı da KESİNLEŞTİ (kâğıt tutanağın fotoğraf parmak izi de zincirde)
//        9-B  : KESİNLEŞTİ (bir üye önce yanlış girdi, sonra düzeltti)
//        10-A : iki üye FARKLI sayılar girdi → UYUŞMAZLIK. Kurulun üçüncü üyesi #9 hesabıdır
//               (MetaMask'teki demo hesabı): sunumda doğru sayıları girerek uyuşmazlığı çözebilir.
//   2) "Öğrenci Konseyi Seçimi" – 6 SANDIKLI (her fakülte bir sandık), SAYIM sürüyor: 4 fakülte kesin,
//        Eğitim'de uyuşmazlık, Fen-Edebiyat'ta 1/2 onay (#9 tamamlayabilir). Ayrıntı: ornekler.js
//   3) "Apartman Yönetim Kurulu (Sandıklı)" – kâğıtla oylama sürüyor (1 gün).
//
// Saat İLERİ SARILMAZ: okul ve üniversite seçimlerinin oylaması birkaç saniye sürer ve betik bitmesini
// gerçekten bekler (yaklaşık yarım dakika). Böylece çalışan bir demo zincirinde diğer seçimlerin saatleri değişmez.
//
// Ayrıca blockchain/demo-cikti/ klasörüne iki örnek tutanak görseli yazar:
//   tutanak-9A.svg              → 9-A tutanağının fotoğrafı (parmak izi zincirdekiyle EŞLEŞİR)
//   tutanak-9A-degistirilmis.svg → bir sayısı sonradan değiştirilmiş kopya (EŞLEŞMEZ)
// Sitede "Tutanak fotoğrafını doğrula" bölümünde bu iki dosya seçilerek gösterilir.
//
// Bağlantı bilgisi web sitesinin okuyacağı frontend/public/sandik-dagitim.json dosyasına yazılır.
// Asıl platform (OylamaPlatformu, dagitim.json) bu betikten ETKİLENMEZ.
//
// Kullanım (blockchain klasöründe):
//   npm run demo:sandik    → çalışan demo ağına (8545) kurar; Demoyu-Baslat.cmd bunu kendisi yapar
//   npm run sandik:dugum   → 8546'da ayrı deneme zinciri (geliştirme için)
//   npm run sandik:kur     → bu betiği o ayrı deneme zincirine kurar
// -----------------------------------------------------------------------------

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { network } from "hardhat";
import {
  GUN,
  ADAY_SECIMI,
  REFERANDUM,
  TUM_SANDIKLAR,
  BELGE_YOK,
  bekle,
  zincirSaatiniBekle,
  universiteSecimiKur,
  universiteTutanaklari,
} from "./ornekler.js";

const baglanti = await network.getOrCreate();
const { ethers, networkHelpers, provider } = baglanti;
const { time } = networkHelpers;

// Ağ adresi Hardhat'te düz metin ya da sonradan çözülen bir değer olabilir
const agAdresi = baglanti.networkConfig?.url;
const rpcAdresi =
  typeof agAdresi === "string" ? agAdresi : ((await agAdresi?.get?.()) ?? "http://127.0.0.1:8546");

const h = await ethers.getSigners();
const yonetici = h[0];
const buKlasor = dirname(fileURLToPath(import.meta.url));

/** Örnek kâğıt tutanağın görseli (SVG). İçeriği sabittir; parmak izi her kurulumda aynıdır. */
function tutanakGorseli({ sandik, pusula, satirlar, gecersiz, kayitli }) {
  const kullanilan = satirlar.reduce((t, [, oy]) => t + oy, 0) + gecersiz;
  const satir = (y, sol, sag, kalin = false) =>
    `<text x="64" y="${y}" font-size="22"${kalin ? ' font-weight="700"' : ""}>${sol}</text>` +
    `<text x="536" y="${y}" font-size="22" text-anchor="end"${kalin ? ' font-weight="700"' : ""}>${sag}</text>` +
    `<line x1="64" y1="${y + 14}" x2="536" y2="${y + 14}" stroke="#d9d6cf"/>`;
  let y = 236;
  const govde = [];
  for (const [ad, oy] of satirlar) {
    govde.push(satir(y, ad, oy));
    y += 52;
  }
  govde.push(satir(y, "Geçersiz oy", gecersiz));
  y += 52;
  govde.push(satir(y, "Kullanılan oy", kullanilan, true));
  y += 52;
  govde.push(satir(y, "Kayıtlı seçmen", kayitli));
  const imzaY = y + 110;
  const imzalar = ["Kurul başkanı", "Üye", "Üye"]
    .map(
      (ad, i) =>
        `<line x1="${64 + i * 164}" y1="${imzaY}" x2="${200 + i * 164}" y2="${imzaY}" stroke="#0a0a0a"/>` +
        `<text x="${132 + i * 164}" y="${imzaY + 26}" font-size="16" text-anchor="middle" fill="#5c5c57">${ad}</text>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="${imzaY + 80}" viewBox="0 0 600 ${imzaY + 80}" font-family="Arial, sans-serif" fill="#0a0a0a">
<rect width="600" height="${imzaY + 80}" fill="#fbfaf7"/>
<rect x="24" y="24" width="552" height="${imzaY + 32}" fill="none" stroke="#0a0a0a" stroke-width="2"/>
<text x="300" y="92" font-size="28" font-weight="700" text-anchor="middle">SANDIK SONUÇ TUTANAĞI</text>
<text x="300" y="132" font-size="20" text-anchor="middle">Okul Temsilciliği Seçimi · ${sandik}</text>
<text x="300" y="170" font-size="20" font-weight="700" text-anchor="middle">${pusula}</text>
${govde.join("\n")}
${imzalar}
</svg>
`;
}

// ---------------------------------------------------------------------------
// 1) Sözleşmeyi yükle
// ---------------------------------------------------------------------------
console.log(`Sandık sözleşmesi yükleniyor (${rpcAdresi})...`);
const platform = await ethers.deployContract("SandikPlatformu", [], yonetici);
await platform.waitForDeployment();
const yuklemeBlogu = (await platform.deploymentTransaction().wait()).blockNumber;
const sozlesmeAdresi = await platform.getAddress();
console.log(`✓ SandikPlatformu: ${sozlesmeAdresi} (blok ${yuklemeBlogu})`);

// ---------------------------------------------------------------------------
// 2) Okul seçimi ve apartman seçimi (ikisi de oylama başlamadan, hemen kurulur)
// ---------------------------------------------------------------------------
let simdi = await time.latest();
const okulBaslangic = simdi + 20;
const okulBitis = okulBaslangic + 15;
await bekle(platform.sandikliSecimOlustur("Okul Temsilciliği Seçimi", okulBaslangic, okulBitis, 2 * GUN, 2));
const okul = Number(await platform.secimSayisi());

await bekle(platform.sandikEkle(okul, "9-A sınıfı", 30, [h[1].address, h[2].address, h[3].address]));
await bekle(platform.sandikEkle(okul, "9-B sınıfı", 28, [h[4].address, h[5].address, h[6].address]));
await bekle(platform.sandikEkle(okul, "10-A sınıfı", 32, [h[7].address, h[8].address, h[9].address]));
const [s9A, s9B, s10A] = (await platform.secimSandiklari(okul)).map(Number);

const temsilciAdaylari = ["Ayşe Kaya", "Mehmet Demir", "Zeynep Çelik"];
await bekle(platform.pusulaEkle(okul, "Okul temsilcisi", ADAY_SECIMI, temsilciAdaylari, TUM_SANDIKLAR));
await bekle(platform.pusulaEkle(okul, "Sınıf başkanı – 9-A", ADAY_SECIMI, ["Elif Yıldız", "Burak Aydın"], [s9A]));
const [pTemsilci, pBaskan] = (await platform.secimPusulalari(okul)).map(Number);
console.log("✓ Okul seçimi kuruldu: 3 sandık, 2 pusula");

simdi = await time.latest();
const universiteBitis = simdi + 20 + 15;
const universite = await universiteSecimiKur(platform, h, simdi + 20, universiteBitis);
console.log("✓ Öğrenci Konseyi Seçimi kuruldu: 6 sandık (fakülte), 2 pusula");

simdi = await time.latest();
await bekle(platform.sandikliSecimOlustur("Apartman Yönetim Kurulu (Sandıklı)", simdi + 10, simdi + GUN, GUN, 2));
const apartman = Number(await platform.secimSayisi());
await bekle(platform.sandikEkle(apartman, "Apartman toplantı salonu", 18, [h[1].address, h[2].address]));
await bekle(platform.pusulaEkle(apartman, "Apartman yöneticisi", ADAY_SECIMI, ["Ali Yılmaz", "Ayşe Demir"], TUM_SANDIKLAR));
await bekle(platform.pusulaEkle(apartman, "Asansör yenilensin mi?", REFERANDUM, ["Evet", "Hayır"], TUM_SANDIKLAR));
console.log("✓ Apartman seçimi kuruldu (kâğıtla oylama birazdan başlar, 1 gün sürer)");

// Seçmenler sandığa kâğıtla oy atar; zincirde işlem olmaz. Oylamaların bitmesi beklenir.
await zincirSaatiniBekle({ provider, time }, Math.max(okulBitis, universiteBitis), "Örnek seçimlerin oylaması");

// ---------------------------------------------------------------------------
// 3) Tutanaklar (oylama bitti, sayım dönemi)
// ---------------------------------------------------------------------------
const ciktiKlasoru = resolve(buKlasor, "../../demo-cikti");
mkdirSync(ciktiKlasoru, { recursive: true });
const tutanak9A = {
  sandik: "9-A sınıfı",
  pusula: "Okul temsilcisi",
  satirlar: [
    ["Ayşe Kaya", 12],
    ["Mehmet Demir", 9],
    ["Zeynep Çelik", 6],
  ],
  gecersiz: 1,
  kayitli: 30,
};
const gorsel = tutanakGorseli(tutanak9A);
const degistirilmis = tutanakGorseli({
  ...tutanak9A,
  satirlar: [
    ["Ayşe Kaya", 12],
    ["Mehmet Demir", 19],
    ["Zeynep Çelik", 6],
  ],
});
writeFileSync(resolve(ciktiKlasoru, "tutanak-9A.svg"), gorsel, "utf8");
writeFileSync(resolve(ciktiKlasoru, "tutanak-9A-degistirilmis.svg"), degistirilmis, "utf8");
const fotograf9A = ethers.keccak256(ethers.toUtf8Bytes(gorsel));

// 9-A: iki pusula da kesin (okul temsilcisinde fotoğraf parmak izi var)
await bekle(platform.connect(h[1]).tutanakGir(pTemsilci, s9A, [12, 9, 6], 1, fotograf9A));
await bekle(platform.connect(h[2]).tutanakGir(pTemsilci, s9A, [12, 9, 6], 1, fotograf9A));
await bekle(platform.connect(h[1]).tutanakGir(pBaskan, s9A, [15, 12], 1, BELGE_YOK));
await bekle(platform.connect(h[3]).tutanakGir(pBaskan, s9A, [15, 12], 1, BELGE_YOK));
// 9-B: bir üye önce yanlış girer, sonra düzeltir; ikinci üye aynı sayıları girince kesinleşir
await bekle(platform.connect(h[4]).tutanakGir(pTemsilci, s9B, [9, 11, 7], 0, BELGE_YOK));
await bekle(platform.connect(h[4]).tutanakGir(pTemsilci, s9B, [9, 10, 7], 0, BELGE_YOK));
await bekle(platform.connect(h[5]).tutanakGir(pTemsilci, s9B, [9, 10, 7], 0, BELGE_YOK));
// Ara sonuç (9-A + 9-B): Ayşe 21 · Mehmet 19 · Zeynep 13 → Ayşe önde.
// 10-A: iki üye farklı sayı girer → uyuşmazlık. Üçüncü üye #9 sunumda 10 · 14 · 6 · 2 geçersiz girince
// tutanak kesinleşir ve sonuç Ayşe 31 · Mehmet 33 · Zeynep 19 olur: Mehmet öne geçer.
await bekle(platform.connect(h[7]).tutanakGir(pTemsilci, s10A, [10, 14, 6], 2, BELGE_YOK));
await bekle(platform.connect(h[8]).tutanakGir(pTemsilci, s10A, [10, 13, 6], 2, BELGE_YOK));
console.log("✓ Tutanaklar: 9-A kesin · 9-B kesin (düzeltmeli) · 10-A uyuşmazlık (#9 çözebilir)");
await universiteTutanaklari(platform, h, universite);
console.log("✓ Öğrenci konseyi tutanakları: 4 fakülte kesin · Eğitim uyuşmazlık · Fen-Edebiyat 1/2 onay (#9 tamamlayabilir)");
console.log(`✓ Örnek tutanak görselleri: ${ciktiKlasoru}`);

// ---------------------------------------------------------------------------
// 4) Web sitesi için bağlantı bilgisi
// ---------------------------------------------------------------------------
const siteDosyasi = resolve(buKlasor, "../../../frontend/public/sandik-dagitim.json");
const abi = JSON.parse((await ethers.getContractFactory("SandikPlatformu")).interface.formatJson());
mkdirSync(dirname(siteDosyasi), { recursive: true });
writeFileSync(
  siteDosyasi,
  JSON.stringify(
    {
      aciklama: "npm run demo:sandik (ya da sandik:kur) tarafından üretilir; elle düzenlemeyin.",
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
