// DEMO KURULUMU
// -----------------------------------------------------------------------------
// Çalışan demo ağına (npm run demo:dugum) sözleşmeyi yükler ve iki örnek seçim kurar:
//
//   1) "Haziran Genel Kurulu"     – küçük ölçek: apartman (tek bölge, görevli yok)
//   2) "2028 Genel Seçimi (Demo)" – büyük ölçek: 3 bölgeli mini ülke seçimi (görevlilerle)
//   3) "Satranç Kulübü Başkanlığı (Kapalı Zarf)" – GİZLİ OY (kapalı zarf), apartman sakinleri üye
//
// Her iki seçim de 10 dakika sonra başlar ve 1 gün sürer. Beklememek için:
//   npm run demo:baslat   → saati oylamanın başına ileri sarar
//   npm run demo:bitir    → saati oylamanın sonuna ileri sarar
//
// Kullanım (blockchain klasöründe, demo ağı çalışırken):  npm run demo:kur
// -----------------------------------------------------------------------------

import { network } from "hardhat";
import { dagitimiYaz, siteIcinYaz, listeyiYukle, tarih, DAGITIM_DOSYASI, SITE_DAGITIM_DOSYASI } from "./ortak.js";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

const ADAY_SECIMI = 0;
const REFERANDUM = 1;
const TUM_BOLGELER = [];

// ---------------------------------------------------------------------------
// Hesaplar ve rolleri (Hardhat'in 20 test hesabı)
// ---------------------------------------------------------------------------
const h = await ethers.getSigners();
const roller = {
  ulkeYoneticisi: h[0],
  apartmanYoneticisi: h[1],
  ankaraGorevlisi: h[2],
  izmirGorevlisi: h[3],
  istanbulGorevlisi: h[4],
  apartmanSakinleri: h.slice(5, 10), // 5 kişi
  ankaraSecmenleri: h.slice(10, 14), // 4 kişi
  izmirSecmenleri: h.slice(14, 17), // 3 kişi
  istanbulSecmenleri: h.slice(17, 20), // 3 kişi
};

// Bir işlemi gönderip onaylanmasını bekleyen kısa yardımcı
const bekle = async (txPromise) => (await txPromise).wait();
// Bir "…Eklendi" notundan yeni kaydın numarasını okur
function olaydanNumara(platform, makbuz, olayAdi) {
  for (const kayit of makbuz.logs) {
    const olay = platform.interface.parseLog(kayit);
    if (olay?.name === olayAdi) return Number(olay.args[0]);
  }
  throw new Error(`${olayAdi} notu bulunamadı`);
}

// ---------------------------------------------------------------------------
// 1) Sözleşmeyi yükle
// ---------------------------------------------------------------------------
console.log("Sözleşme yükleniyor...");
const platform = await ethers.deployContract("OylamaPlatformu", [], roller.ulkeYoneticisi);
await platform.waitForDeployment();
const yuklemeBlogu = (await platform.deploymentTransaction().wait()).blockNumber;
const sozlesmeAdresi = await platform.getAddress();

const simdi = await time.latest();
const baslangic = simdi + 10 * 60; // 10 dakika sonra
const bitis = baslangic + 24 * 60 * 60; // 1 gün sürer

// ---------------------------------------------------------------------------
// 2) Apartman genel kurulu
// ---------------------------------------------------------------------------
console.log("Apartman seçimi kuruluyor...");
const ay = platform.connect(roller.apartmanYoneticisi);
let m = await bekle(ay.secimOlustur("Haziran Genel Kurulu – Çınar Apartmanı", baslangic, bitis));
const apartmanSecimi = olaydanNumara(platform, m, "SecimOlusturuldu");

m = await bekle(ay.bolgeEkle(apartmanSecimi, "Apartman Sakinleri"));
const apartmanBolgesi = olaydanNumara(platform, m, "BolgeEklendi");

await bekle(ay.pusulaEkle(apartmanSecimi, "Apartman Yöneticisi Seçimi", ADAY_SECIMI, ["Ali Yılmaz", "Ayşe Demir", "Mehmet Kaya"], TUM_BOLGELER));
await bekle(ay.pusulaEkle(apartmanSecimi, "Asansör yapılsın mı?", REFERANDUM, ["Evet", "Hayır", "Çekimser"], TUM_BOLGELER));
await bekle(ay.pusulaEkle(apartmanSecimi, "Aylık aidat 750 TL'ye çıkarılsın mı?", REFERANDUM, ["Evet", "Hayır"], TUM_BOLGELER));

// Görevli yok: listeyi yönetici kendisi yükler
await listeyiYukle(platform, roller.apartmanYoneticisi, apartmanBolgesi, roller.apartmanSakinleri.map((s) => s.address));

// ---------------------------------------------------------------------------
// 3) Mini ülke seçimi
// ---------------------------------------------------------------------------
console.log("Ülke seçimi kuruluyor...");
const uy = platform.connect(roller.ulkeYoneticisi);
m = await bekle(uy.secimOlustur("2028 Genel Seçimi (Demo)", baslangic, bitis));
const ulkeSecimi = olaydanNumara(platform, m, "SecimOlusturuldu");

const bolgeler = {};
for (const ad of ["Ankara 1", "İzmir 1", "İstanbul 1"]) {
  m = await bekle(uy.bolgeEkle(ulkeSecimi, ad));
  bolgeler[ad] = olaydanNumara(platform, m, "BolgeEklendi");
}

await bekle(uy.bolgeGorevlisiAta(bolgeler["Ankara 1"], roller.ankaraGorevlisi.address));
await bekle(uy.bolgeGorevlisiAta(bolgeler["İzmir 1"], roller.izmirGorevlisi.address));
await bekle(uy.bolgeGorevlisiAta(bolgeler["İstanbul 1"], roller.istanbulGorevlisi.address));

const partiler = ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"];
await bekle(uy.pusulaEkle(ulkeSecimi, "Cumhurbaşkanlığı", ADAY_SECIMI, ["Deniz Akın", "Selin Arslan", "Burak Yıldız"], TUM_BOLGELER));
await bekle(uy.pusulaEkle(ulkeSecimi, "Milletvekili – Ankara 1", ADAY_SECIMI, [...partiler, "Bağımsız – Elif Çelik"], [bolgeler["Ankara 1"]]));
await bekle(uy.pusulaEkle(ulkeSecimi, "Milletvekili – İzmir 1", ADAY_SECIMI, partiler, [bolgeler["İzmir 1"]]));
await bekle(uy.pusulaEkle(ulkeSecimi, "Milletvekili – İstanbul 1", ADAY_SECIMI, [...partiler, "Bağımsız – Can Öztürk"], [bolgeler["İstanbul 1"]]));

// Listeleri her bölgenin KENDİ görevlisi yükler
await listeyiYukle(platform, roller.ankaraGorevlisi, bolgeler["Ankara 1"], roller.ankaraSecmenleri.map((s) => s.address));
await listeyiYukle(platform, roller.izmirGorevlisi, bolgeler["İzmir 1"], roller.izmirSecmenleri.map((s) => s.address));
await listeyiYukle(platform, roller.istanbulGorevlisi, bolgeler["İstanbul 1"], roller.istanbulSecmenleri.map((s) => s.address));

// ---------------------------------------------------------------------------
// 3b) Gizli oylu kulüp seçimi (kapalı zarf)
//     Oylama bitince zarflar 1 gün içinde açılır. Üyeler: apartman sakinleri (#5–#9).
// ---------------------------------------------------------------------------
console.log("Kapalı zarflı kulüp seçimi kuruluyor...");
const ACMA_SURESI = 24 * 60 * 60;
m = await bekle(ay.gizliSecimOlustur("Satranç Kulübü Başkanlığı (Kapalı Zarf)", baslangic, bitis, ACMA_SURESI));
const kulupSecimi = olaydanNumara(platform, m, "SecimOlusturuldu");
m = await bekle(ay.bolgeEkle(kulupSecimi, "Kulüp Üyeleri"));
const kulupBolgesi = olaydanNumara(platform, m, "BolgeEklendi");
await bekle(ay.pusulaEkle(kulupSecimi, "Kulüp Başkanı", ADAY_SECIMI, ["Deniz Arslan", "Can Öztürk", "Zeynep Aydın"], TUM_BOLGELER));
await bekle(ay.pusulaEkle(kulupSecimi, "Yıllık aidat 600 TL olsun mu?", REFERANDUM, ["Evet", "Hayır"], TUM_BOLGELER));
await listeyiYukle(platform, roller.apartmanYoneticisi, kulupBolgesi, roller.apartmanSakinleri.map((s) => s.address));

// ---------------------------------------------------------------------------
// 4) Dağıtım bilgisini kaydet (diğer betikler ve ileride web sitesi okuyacak)
// ---------------------------------------------------------------------------
const adresler = (liste) => liste.map((s) => s.address);
const hesapNo = (s) => h.indexOf(s);
dagitimiYaz({
  aciklama: "Demo kurulum çıktısı. npm run demo:kur tarafından üretilir; elle düzenlemeyin.",
  agAdi: "Hardhat demo ağı",
  chainId: Number((await ethers.provider.getNetwork()).chainId),
  rpcAdresi: "http://127.0.0.1:8545",
  sozlesmeAdresi,
  yuklemeBlogu,
  kurulumZamani: new Date().toISOString(),
  oylamaBaslangici: baslangic,
  oylamaBitisi: bitis,
  secimler: {
    apartman: { secimId: apartmanSecimi, bolgeId: apartmanBolgesi },
    ulke: { secimId: ulkeSecimi, bolgeler },
    kulup: { secimId: kulupSecimi, bolgeId: kulupBolgesi, gizli: true, acmaBitisi: bitis + ACMA_SURESI },
  },
  roller: {
    ulkeYoneticisi: { hesapNo: hesapNo(roller.ulkeYoneticisi), adres: roller.ulkeYoneticisi.address },
    apartmanYoneticisi: { hesapNo: hesapNo(roller.apartmanYoneticisi), adres: roller.apartmanYoneticisi.address },
    ankaraGorevlisi: { hesapNo: hesapNo(roller.ankaraGorevlisi), adres: roller.ankaraGorevlisi.address },
    izmirGorevlisi: { hesapNo: hesapNo(roller.izmirGorevlisi), adres: roller.izmirGorevlisi.address },
    istanbulGorevlisi: { hesapNo: hesapNo(roller.istanbulGorevlisi), adres: roller.istanbulGorevlisi.address },
    apartmanSakinleri: adresler(roller.apartmanSakinleri),
    ankaraSecmenleri: adresler(roller.ankaraSecmenleri),
    izmirSecmenleri: adresler(roller.izmirSecmenleri),
    istanbulSecmenleri: adresler(roller.istanbulSecmenleri),
  },
});

// Web sitesi için: ağ adresi, sözleşme adresi ve sözleşmenin arayüz tanımı (ABI).
// ABI, sitenin sözleşmenin hangi işlevleri ve notları olduğunu bilmesini sağlar.
const chainId = Number((await ethers.provider.getNetwork()).chainId);
siteIcinYaz({
  aciklama: "npm run demo:kur tarafından üretilir; elle düzenlemeyin.",
  agAdi: "AçıkSandık Demo Ağı",
  chainId,
  rpcAdresi: "http://127.0.0.1:8545",
  sozlesmeAdresi,
  yuklemeBlogu,
  abi: JSON.parse(platform.interface.formatJson()),
});

// ---------------------------------------------------------------------------
// 5) Özet
// ---------------------------------------------------------------------------
console.log(`
✅ Demo kuruldu.

Sözleşme adresi : ${sozlesmeAdresi}
Oylama başlangıcı: ${tarih(baslangic)}  (10 dakika sonra)
Oylama bitişi    : ${tarih(bitis)}

Seçim ${apartmanSecimi}: Haziran Genel Kurulu – Çınar Apartmanı  (1 bölge, 3 pusula, 5 seçmen)
Seçim ${ulkeSecimi}: 2028 Genel Seçimi (Demo)                 (3 bölge, 4 pusula, 10 seçmen)
Seçim ${kulupSecimi}: Satranç Kulübü Başkanlığı (GİZLİ OY)      (1 bölge, 2 pusula, 5 seçmen; zarflar 1 günde açılır)

Hesaplar ve rolleri (numaralar, demo ağı açılırken listelenen "Account #" numaralarıdır):
  #0       Ülke seçimi yöneticisi
  #1       Apartman yöneticisi
  #2 #3 #4 Ankara 1 / İzmir 1 / İstanbul 1 görevlileri
  #5 – #9  Apartman sakinleri
  #10–#13  Ankara 1 seçmenleri
  #14–#16  İzmir 1 seçmenleri
  #17–#19  İstanbul 1 seçmenleri

Ayrıntılar: ${DAGITIM_DOSYASI}
Web sitesi bağlantı bilgisi: ${SITE_DAGITIM_DOSYASI}

Sıradaki komutlar:
  npm run demo:baslat        → oylamayı hemen başlat (saati ileri sarar)
  npm run demo:ornek-oylar   → bazı seçmenler adına örnek oylar ver
  npm run demo:bitir         → oylamayı bitir (saati ileri sarar)
  npm run demo:zarflari-ac   → gizli seçimde örnek zarfları aç (oylama bittikten sonra)
  npm run demo:durum         → seçimlerin anlık durumunu göster
`);
