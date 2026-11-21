// OylamaPlatformu sözleşmesinin testleri
// Her test, sahte blokzincire sözleşmeyi yeniden yükler ve bir davranışı kontrol eder.

import { expect } from "chai";
import { network } from "hardhat";
// Seçmen listesinden parmak izi (Merkle kökü) ve kanıt üreten kütüphane.
// Web sitesi de aynı kütüphaneyi kullanacak.
import { StandardMerkleTree } from "@openzeppelin/merkle-tree";

// Hardhat'in sahte blokzincirine bağlan.
// ethers: sözleşmeyle konuşmak için
// networkHelpers: blokzincirin saatini okumak / ileri sarmak için
const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

// Süreleri okunaklı yazmak için yardımcılar (saniye cinsinden)
const SAAT = 60 * 60;
const GUN = 24 * SAAT;

// Sözleşmedeki PusulaTuru sırası
const ADAY_SECIMI = 0;
const REFERANDUM = 1;

// Pusulanın tüm bölgelerde geçerli olması için boş bölge listesi
const TUM_BOLGELER = [];

describe("OylamaPlatformu", function () {
  // ---------------------------------------------------------------------
  //  HAZIRLIK FONKSİYONLARI
  // ---------------------------------------------------------------------

  // Sözleşmeyi sıfırdan yükler ve test hesaplarını hazırlar.
  // Hardhat bize sahte parası olan 20 test hesabı verir.
  async function kurulum() {
    const [ayse, mehmet] = await ethers.getSigners();
    const platform = await ethers.deployContract("OylamaPlatformu");
    const simdi = await time.latest(); // blokzincirin şimdiki saati
    return { platform, ayse, mehmet, simdi };
  }

  // Ayşe'nin yönettiği, yarın başlayan bir seçim hazırlar.
  async function secimliKurulum() {
    const temel = await kurulum();
    const baslangic = temel.simdi + GUN;
    const bitis = baslangic + 8 * SAAT;
    await temel.platform.connect(temel.ayse).secimOlustur("Haziran Genel Kurulu", baslangic, bitis);
    return { ...temel, baslangic, bitis, secimId: 1 };
  }

  // Küçük bir "ülke seçimi" hazırlar:
  //   Bölgeler:  1 = Ankara 1, 2 = İzmir 1
  //   Pusula 1:  "Cumhurbaşkanlığı"        → TÜM bölgeler   → Aday A (0), Aday B (1)
  //   Pusula 2:  "Milletvekili – Ankara 1" → yalnızca Ankara → Parti X (0), Parti Y (1), Parti Z (2)
  async function ulkeSecimiKurulum() {
    const temel = await secimliKurulum();
    const { platform, ayse, secimId } = temel;
    await platform.connect(ayse).bolgeEkle(secimId, "Ankara 1");
    await platform.connect(ayse).bolgeEkle(secimId, "İzmir 1");
    await platform
      .connect(ayse)
      .pusulaEkle(secimId, "Cumhurbaşkanlığı", ADAY_SECIMI, ["Aday A", "Aday B"], TUM_BOLGELER);
    await platform
      .connect(ayse)
      .pusulaEkle(secimId, "Milletvekili – Ankara 1", ADAY_SECIMI, ["Parti X", "Parti Y", "Parti Z"], [1]);
    const secmenler = (await ethers.getSigners()).slice(2, 8); // 6 seçmen
    return { ...temel, secmenler, ANKARA: 1, IZMIR: 2, CB: 1, MV_ANKARA: 2 };
  }

  it("yüklenebilmeli ve sürümünü göstermeli", async function () {
    const { platform } = await kurulum();
    expect(await platform.SURUM()).to.equal("0.1.0");
  });

  // Ölçeklenebilirlik analizindeki karşılaştırma sözleşmesinin doğru çalıştığını doğrular
  // (platformun parçası değildir; yalnızca ölçüm için).
  it("ölçüm için kullanılan klasik liste sözleşmesi adresleri kaydedebilmeli", async function () {
    const [a, b, c] = await ethers.getSigners();
    const klasik = await ethers.deployContract("KlasikListe");
    await klasik.secmenleriEkle(1, [a.address, b.address]);
    expect(await klasik.kayitli(1, a.address)).to.equal(true);
    expect(await klasik.kayitli(1, b.address)).to.equal(true);
    expect(await klasik.kayitli(1, c.address)).to.equal(false);
  });

  // ---------------------------------------------------------------------
  //  SEÇİM
  // ---------------------------------------------------------------------

  describe("Seçim oluşturma", function () {
    it("yeni seçimi doğru bilgilerle kaydetmeli", async function () {
      const { platform, ayse, simdi } = await kurulum();
      const baslangic = simdi + GUN;
      const bitis = baslangic + 8 * SAAT;

      await platform.connect(ayse).secimOlustur("Haziran Genel Kurulu", baslangic, bitis);

      expect(await platform.secimSayisi()).to.equal(1n);
      const secim = await platform.secimler(1);
      expect(secim.ad).to.equal("Haziran Genel Kurulu");
      expect(secim.yonetici).to.equal(ayse.address); // kuran kişi yönetici olur
      expect(secim.baslangic).to.equal(BigInt(baslangic));
      expect(secim.bitis).to.equal(BigInt(bitis));
    });

    it("kayıt notu (event) yayınlamalı", async function () {
      const { platform, ayse, simdi } = await kurulum();
      const baslangic = simdi + GUN;
      const bitis = baslangic + 8 * SAAT;

      await expect(platform.connect(ayse).secimOlustur("Kulüp Seçimi", baslangic, bitis))
        .to.emit(platform, "SecimOlusturuldu")
        .withArgs(1n, ayse.address, "Kulüp Seçimi", baslangic, bitis);
    });

    it("farklı kişiler kendi seçimlerini kurabilmeli, numaralar sırayla artmalı", async function () {
      const { platform, ayse, mehmet, simdi } = await kurulum();
      const baslangic = simdi + GUN;
      const bitis = baslangic + 8 * SAAT;

      await platform.connect(ayse).secimOlustur("Apartman Seçimi", baslangic, bitis);
      await platform.connect(mehmet).secimOlustur("Kulüp Seçimi", baslangic, bitis);

      expect(await platform.secimSayisi()).to.equal(2n);
      expect((await platform.secimler(1)).yonetici).to.equal(ayse.address);
      expect((await platform.secimler(2)).yonetici).to.equal(mehmet.address);
    });

    it("adı boş seçimi reddetmeli", async function () {
      const { platform, simdi } = await kurulum();
      await expect(platform.secimOlustur("", simdi + GUN, simdi + 2 * GUN))
        .to.be.revertedWithCustomError(platform, "AdBosOlamaz");
    });

    it("geçmişte başlayan seçimi reddetmeli", async function () {
      const { platform, simdi } = await kurulum();
      await expect(platform.secimOlustur("Geç Kalmış Seçim", simdi - SAAT, simdi + GUN))
        .to.be.revertedWithCustomError(platform, "BaslangicGelecekteOlmali");
    });

    it("bitişi başlangıçtan önce olan seçimi reddetmeli", async function () {
      const { platform, simdi } = await kurulum();
      const baslangic = simdi + 2 * GUN;
      await expect(platform.secimOlustur("Ters Seçim", baslangic, baslangic - SAAT))
        .to.be.revertedWithCustomError(platform, "BitisBaslangictanSonraOlmali");
    });

    it("bitişi başlangıçla aynı an olan seçimi reddetmeli (süresi sıfır)", async function () {
      const { platform, simdi } = await kurulum();
      const baslangic = simdi + GUN;
      await expect(platform.secimOlustur("Sıfır Süreli", baslangic, baslangic))
        .to.be.revertedWithCustomError(platform, "BitisBaslangictanSonraOlmali");
    });
  });

  describe("Seçim saatlerini güncelleme", function () {
    it("yönetici başlamadan önce saatleri değiştirebilmeli", async function () {
      const { platform, ayse, simdi, secimId } = await secimliKurulum();
      const yeniBaslangic = simdi + 3 * GUN;
      const yeniBitis = yeniBaslangic + 10 * SAAT;

      await expect(platform.connect(ayse).secimSaatleriniGuncelle(secimId, yeniBaslangic, yeniBitis))
        .to.emit(platform, "SecimSaatleriGuncellendi")
        .withArgs(secimId, yeniBaslangic, yeniBitis);

      const secim = await platform.secimler(secimId);
      expect(secim.baslangic).to.equal(BigInt(yeniBaslangic));
      expect(secim.bitis).to.equal(BigInt(yeniBitis));
    });

    it("yönetici olmayan kişinin değiştirmesini reddetmeli", async function () {
      const { platform, mehmet, simdi, secimId } = await secimliKurulum();
      await expect(
        platform.connect(mehmet).secimSaatleriniGuncelle(secimId, simdi + 3 * GUN, simdi + 4 * GUN),
      ).to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("KİLİT: seçim başladıktan sonra saat değişikliğini reddetmeli", async function () {
      const { platform, ayse, baslangic, secimId } = await secimliKurulum();
      await time.increaseTo(baslangic); // blokzincirin saatini başlangıca ileri sar
      await expect(
        platform.connect(ayse).secimSaatleriniGuncelle(secimId, baslangic + GUN, baslangic + 2 * GUN),
      ).to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("yeni saatler de kurallara uymalı (bitiş başlangıçtan sonra)", async function () {
      const { platform, ayse, simdi, secimId } = await secimliKurulum();
      await expect(
        platform.connect(ayse).secimSaatleriniGuncelle(secimId, simdi + 3 * GUN, simdi + 2 * GUN),
      ).to.be.revertedWithCustomError(platform, "BitisBaslangictanSonraOlmali");
    });

    it("olmayan bir seçimi güncellemeyi reddetmeli", async function () {
      const { platform, ayse, simdi } = await secimliKurulum();
      await expect(
        platform.connect(ayse).secimSaatleriniGuncelle(99, simdi + 3 * GUN, simdi + 4 * GUN),
      ).to.be.revertedWithCustomError(platform, "SecimBulunamadi");
    });
  });

  describe("Seçimi iptal etme", function () {
    it("yönetici başlamadan önce seçimi iptal edebilmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).secimiIptalEt(secimId))
        .to.emit(platform, "SecimIptalEdildi")
        .withArgs(secimId);
      expect((await platform.secimler(secimId)).iptal).to.equal(true);
    });

    it("yönetici olmayan kişinin iptal etmesini reddetmeli", async function () {
      const { platform, mehmet, secimId } = await secimliKurulum();
      await expect(platform.connect(mehmet).secimiIptalEt(secimId))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("KİLİT: başlamış seçimi kimse durduramamalı (yönetici bile)", async function () {
      const { platform, ayse, baslangic, secimId } = await secimliKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(ayse).secimiIptalEt(secimId))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("iptal edilmiş seçim tekrar iptal edilemez ve saatleri değiştirilemez", async function () {
      const { platform, ayse, simdi, secimId } = await secimliKurulum();
      await platform.connect(ayse).secimiIptalEt(secimId);

      await expect(platform.connect(ayse).secimiIptalEt(secimId))
        .to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
      await expect(
        platform.connect(ayse).secimSaatleriniGuncelle(secimId, simdi + 3 * GUN, simdi + 4 * GUN),
      ).to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });
  });

  // ---------------------------------------------------------------------
  //  BÖLGELER
  // ---------------------------------------------------------------------

  describe("Bölgeler", function () {
    it("yönetici seçime bölge ekleyebilmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();

      await expect(platform.connect(ayse).bolgeEkle(secimId, "Ankara 1"))
        .to.emit(platform, "BolgeEklendi")
        .withArgs(1n, secimId, "Ankara 1");
      await platform.connect(ayse).bolgeEkle(secimId, "İzmir 1");

      expect(await platform.secimBolgeleri(secimId)).to.deep.equal([1n, 2n]);
      const bolge = await platform.bolgeler(2);
      expect(bolge.secimId).to.equal(BigInt(secimId));
      expect(bolge.ad).to.equal("İzmir 1");
    });

    it("adı boş bölgeyi reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).bolgeEkle(secimId, ""))
        .to.be.revertedWithCustomError(platform, "AdBosOlamaz");
    });

    it("yönetici olmayan kişinin bölge eklemesini reddetmeli", async function () {
      const { platform, mehmet, secimId } = await secimliKurulum();
      await expect(platform.connect(mehmet).bolgeEkle(secimId, "Sahte Bölge"))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("KİLİT: seçim başladıktan sonra bölge eklenemez", async function () {
      const { platform, ayse, baslangic, secimId } = await secimliKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(ayse).bolgeEkle(secimId, "Geç Bölge"))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("pusula başka bir seçimin bölgesine bağlanamaz", async function () {
      const { platform, ayse, mehmet, simdi, secimId } = await secimliKurulum();
      // Mehmet kendi seçimini ve bölgesini kuruyor (bölge 1)
      await platform.connect(mehmet).secimOlustur("Mehmet'in Seçimi", simdi + GUN, simdi + 2 * GUN);
      await platform.connect(mehmet).bolgeEkle(2, "Mehmet'in Bölgesi");

      // Ayşe kendi pusulasını Mehmet'in bölgesine bağlamaya çalışıyor
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["A", "B"], [1]))
        .to.be.revertedWithCustomError(platform, "BolgeBaskaSecimde");
    });

    it("pusula olmayan bir bölgeye bağlanamaz", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["A", "B"], [99]))
        .to.be.revertedWithCustomError(platform, "BolgeBulunamadi");
    });
  });

  // ---------------------------------------------------------------------
  //  BÖLGE GÖREVLİLERİ
  // ---------------------------------------------------------------------

  describe("Bölge görevlileri", function () {
    // ulkeSecimiKurulum + iki görevli hesabı (Ankara görevlisi, İzmir görevlisi)
    async function gorevliKurulum() {
      const temel = await ulkeSecimiKurulum();
      const imzalayanlar = await ethers.getSigners();
      return { ...temel, ankaraGorevlisi: imzalayanlar[10], izmirGorevlisi: imzalayanlar[11], yabanci: imzalayanlar[12] };
    }

    it("yönetici bölgeye görevli atayabilmeli", async function () {
      const { platform, ayse, secimId, ankaraGorevlisi, ANKARA } = await gorevliKurulum();

      await expect(platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ankaraGorevlisi.address))
        .to.emit(platform, "GorevliAtandi")
        .withArgs(ANKARA, secimId, ankaraGorevlisi.address);

      expect((await platform.bolgeler(ANKARA)).gorevli).to.equal(ankaraGorevlisi.address);
    });

    it("görevli yalnızca KENDİ bölgesinde yetkili olmalı", async function () {
      const { platform, ayse, ankaraGorevlisi, izmirGorevlisi, ANKARA, IZMIR } = await gorevliKurulum();
      await platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ankaraGorevlisi.address);
      await platform.connect(ayse).bolgeGorevlisiAta(IZMIR, izmirGorevlisi.address);

      expect(await platform.bolgeYetkilisiMi(ANKARA, ankaraGorevlisi.address)).to.equal(true);
      expect(await platform.bolgeYetkilisiMi(IZMIR, ankaraGorevlisi.address)).to.equal(false); // başka bölge
      expect(await platform.bolgeYetkilisiMi(IZMIR, izmirGorevlisi.address)).to.equal(true);
    });

    it("yönetici, görevli atansa da atanmasa da her bölgede yetkili olmalı", async function () {
      const { platform, ayse, ankaraGorevlisi, ANKARA, IZMIR } = await gorevliKurulum();
      await platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ankaraGorevlisi.address);

      expect(await platform.bolgeYetkilisiMi(ANKARA, ayse.address)).to.equal(true); // görevli var
      expect(await platform.bolgeYetkilisiMi(IZMIR, ayse.address)).to.equal(true); // görevli yok
    });

    it("ilgisiz kişiler hiçbir bölgede yetkili olmamalı", async function () {
      const { platform, yabanci, ANKARA, IZMIR } = await gorevliKurulum();
      expect(await platform.bolgeYetkilisiMi(ANKARA, yabanci.address)).to.equal(false);
      expect(await platform.bolgeYetkilisiMi(IZMIR, yabanci.address)).to.equal(false);
      expect(await platform.bolgeYetkilisiMi(99, yabanci.address)).to.equal(false); // olmayan bölge
    });

    it("görevli değiştirilebilmeli; eski görevlinin yetkisi kalkmalı", async function () {
      const { platform, ayse, ankaraGorevlisi, izmirGorevlisi, ANKARA } = await gorevliKurulum();
      await platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ankaraGorevlisi.address);
      await platform.connect(ayse).bolgeGorevlisiAta(ANKARA, izmirGorevlisi.address);

      expect(await platform.bolgeYetkilisiMi(ANKARA, ankaraGorevlisi.address)).to.equal(false);
      expect(await platform.bolgeYetkilisiMi(ANKARA, izmirGorevlisi.address)).to.equal(true);
    });

    it("görevli kaldırılabilmeli (boş adres)", async function () {
      const { platform, ayse, ankaraGorevlisi, ANKARA } = await gorevliKurulum();
      await platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ankaraGorevlisi.address);
      await platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ethers.ZeroAddress);

      expect(await platform.bolgeYetkilisiMi(ANKARA, ankaraGorevlisi.address)).to.equal(false);
      expect(await platform.bolgeYetkilisiMi(ANKARA, ethers.ZeroAddress)).to.equal(false);
    });

    it("yönetici olmayan kişi görevli atayamamalı (görevlinin kendisi bile)", async function () {
      const { platform, ayse, ankaraGorevlisi, yabanci, ANKARA, IZMIR } = await gorevliKurulum();
      await platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ankaraGorevlisi.address);

      await expect(platform.connect(yabanci).bolgeGorevlisiAta(ANKARA, yabanci.address))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
      // Ankara görevlisi kendini İzmir'e de atamaya çalışıyor
      await expect(platform.connect(ankaraGorevlisi).bolgeGorevlisiAta(IZMIR, ankaraGorevlisi.address))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("KİLİT: seçim başladıktan sonra görevli değiştirilemez", async function () {
      const { platform, ayse, ankaraGorevlisi, baslangic, ANKARA } = await gorevliKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(ayse).bolgeGorevlisiAta(ANKARA, ankaraGorevlisi.address))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("olmayan bölgeye görevli atanamaz", async function () {
      const { platform, ayse, ankaraGorevlisi } = await gorevliKurulum();
      await expect(platform.connect(ayse).bolgeGorevlisiAta(99, ankaraGorevlisi.address))
        .to.be.revertedWithCustomError(platform, "BolgeBulunamadi");
    });
  });

  // ---------------------------------------------------------------------
  //  SEÇMEN LİSTESİ (kayıt)
  // ---------------------------------------------------------------------

  describe("Seçmen listesi kaydı", function () {
    // Bu adımda yalnızca listenin KAYDINI test ediyoruz. Parmak izinin gerçekten
    // listeden hesaplanması ve oy verirken kontrolü bir sonraki adımda gelecek;
    // şimdilik örnek bir parmak izi yeterli.
    const ORNEK_KOK = ethers.id("ornek-liste-1");
    const YENI_KOK = ethers.id("ornek-liste-2");

    async function listeKurulum() {
      const temel = await ulkeSecimiKurulum();
      const imzalayanlar = await ethers.getSigners();
      const ankaraGorevlisi = imzalayanlar[10];
      const yabanci = imzalayanlar[12];
      await temel.platform.connect(temel.ayse).bolgeGorevlisiAta(temel.ANKARA, ankaraGorevlisi.address);
      // Ankara'nın 5 seçmeni
      const adresler = imzalayanlar.slice(2, 7).map((s) => s.address);
      return { ...temel, ankaraGorevlisi, yabanci, adresler };
    }

    it("görevli kendi bölgesinin listesini başlatabilmeli", async function () {
      const { platform, ankaraGorevlisi, secimId, ANKARA } = await listeKurulum();

      await expect(platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5))
        .to.emit(platform, "SecmenListesiBaslatildi")
        .withArgs(ANKARA, secimId, 1n, ORNEK_KOK, 5n);

      const bolge = await platform.bolgeler(ANKARA);
      expect(bolge.merkleKoku).to.equal(ORNEK_KOK);
      expect(bolge.secmenSayisi).to.equal(5n);
      expect(bolge.yayinlananSayisi).to.equal(0n);
      expect(bolge.listeSurumu).to.equal(1n);
    });

    it("görevli atanmamış bölgede yönetici listeyi kendisi yükleyebilmeli", async function () {
      const { platform, ayse, IZMIR } = await listeKurulum();
      await platform.connect(ayse).secmenListesiBaslat(IZMIR, ORNEK_KOK, 3);
      expect((await platform.bolgeler(IZMIR)).secmenSayisi).to.equal(3n);
    });

    it("liste parça parça yayınlanabilmeli; hepsi yayınlanınca TAMAM olmalı", async function () {
      const { platform, ankaraGorevlisi, adresler, ANKARA } = await listeKurulum();
      await platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5);

      // 1. parça: 3 adres
      await expect(platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, adresler.slice(0, 3)))
        .to.emit(platform, "SecmenlerYayinlandi")
        .withArgs(ANKARA, 1n, adresler.slice(0, 3));
      expect(await platform.listeTamamMi(ANKARA)).to.equal(false); // 3/5

      // 2. parça: kalan 2 adres
      await platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, adresler.slice(3));
      expect((await platform.bolgeler(ANKARA)).yayinlananSayisi).to.equal(5n);
      expect(await platform.listeTamamMi(ANKARA)).to.equal(true); // 5/5
    });

    it("liste hiç yüklenmemiş bölge TAMAM sayılmamalı", async function () {
      const { platform, IZMIR } = await listeKurulum();
      expect(await platform.listeTamamMi(IZMIR)).to.equal(false);
    });

    it("liste baştan yüklenince eski liste geçersiz olmalı (sürüm artar, sayaç sıfırlanır)", async function () {
      const { platform, ankaraGorevlisi, adresler, ANKARA } = await listeKurulum();
      await platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5);
      await platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, adresler);
      expect(await platform.listeTamamMi(ANKARA)).to.equal(true);

      // Görevli hata fark edip listeyi 4 kişiyle yeniden yüklüyor
      await platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, YENI_KOK, 4);

      const bolge = await platform.bolgeler(ANKARA);
      expect(bolge.listeSurumu).to.equal(2n);
      expect(bolge.merkleKoku).to.equal(YENI_KOK);
      expect(bolge.yayinlananSayisi).to.equal(0n);
      expect(await platform.listeTamamMi(ANKARA)).to.equal(false);
    });

    // ---- Kural ihlalleri ----

    it("görevli BAŞKA bölgenin listesine dokunamamalı", async function () {
      const { platform, ankaraGorevlisi, IZMIR } = await listeKurulum();
      await expect(platform.connect(ankaraGorevlisi).secmenListesiBaslat(IZMIR, ORNEK_KOK, 5))
        .to.be.revertedWithCustomError(platform, "YalnizcaBolgeYetkilisi");
    });

    it("ilgisiz biri listeyi başlatamamalı ve adres yayınlayamamalı", async function () {
      const { platform, ankaraGorevlisi, yabanci, ANKARA } = await listeKurulum();
      await expect(platform.connect(yabanci).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5))
        .to.be.revertedWithCustomError(platform, "YalnizcaBolgeYetkilisi");

      await platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5);
      // Yabancı listeye kendi adresini sokmaya çalışıyor
      await expect(platform.connect(yabanci).secmenleriYayinla(ANKARA, [yabanci.address]))
        .to.be.revertedWithCustomError(platform, "YalnizcaBolgeYetkilisi");
    });

    it("boş parmak izini ve sıfır seçmen sayısını reddetmeli", async function () {
      const { platform, ankaraGorevlisi, ANKARA } = await listeKurulum();
      await expect(platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ethers.ZeroHash, 5))
        .to.be.revertedWithCustomError(platform, "GecersizMerkleKoku");
      await expect(platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 0))
        .to.be.revertedWithCustomError(platform, "SecmenSayisiSifirOlamaz");
    });

    it("liste başlatılmadan adres yayınlanamamalı", async function () {
      const { platform, ankaraGorevlisi, adresler, ANKARA } = await listeKurulum();
      await expect(platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, adresler))
        .to.be.revertedWithCustomError(platform, "ListeBaslatilmadi");
    });

    it("beyan edilen sayıdan fazla adres yayınlanamamalı", async function () {
      const { platform, ankaraGorevlisi, adresler, yabanci, ANKARA } = await listeKurulum();
      await platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5);
      await platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, adresler);

      await expect(platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, [yabanci.address]))
        .to.be.revertedWithCustomError(platform, "FazlaSecmenYayinlandi");
    });

    it("KİLİT: seçim başladıktan sonra liste başlatılamaz ve adres yayınlanamaz", async function () {
      const { platform, ankaraGorevlisi, adresler, baslangic, ANKARA } = await listeKurulum();
      await platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5);
      await platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, adresler.slice(0, 3));
      await time.increaseTo(baslangic);

      await expect(platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, YENI_KOK, 5))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
      await expect(platform.connect(ankaraGorevlisi).secmenleriYayinla(ANKARA, adresler.slice(3)))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
      // Yarım kalan liste yarım kalır: bu bölgede oy kullanılamayacak (sonraki adım)
      expect(await platform.listeTamamMi(ANKARA)).to.equal(false);
    });

    it("iptal edilmiş seçimde liste yüklenemez", async function () {
      const { platform, ayse, ankaraGorevlisi, secimId, ANKARA } = await listeKurulum();
      await platform.connect(ayse).secimiIptalEt(secimId);
      await expect(platform.connect(ankaraGorevlisi).secmenListesiBaslat(ANKARA, ORNEK_KOK, 5))
        .to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });

    it("olmayan bölgeye liste yüklenemez", async function () {
      const { platform, ayse } = await listeKurulum();
      await expect(platform.connect(ayse).secmenListesiBaslat(99, ORNEK_KOK, 5))
        .to.be.revertedWithCustomError(platform, "BolgeBulunamadi");
    });
  });

  // ---------------------------------------------------------------------
  //  PUSULALAR
  // ---------------------------------------------------------------------

  describe("Pusulalar", function () {
    it("yönetici aday seçimi pusulası ekleyebilmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      const adaylar = ["Ali", "Ayşe", "Mehmet"];

      await expect(
        platform.connect(ayse).pusulaEkle(secimId, "Yönetici Seçimi", ADAY_SECIMI, adaylar, TUM_BOLGELER),
      )
        .to.emit(platform, "PusulaEklendi")
        .withArgs(1n, secimId, "Yönetici Seçimi", ADAY_SECIMI, adaylar, TUM_BOLGELER);

      const pusula = await platform.pusulalar(1);
      expect(pusula.secimId).to.equal(BigInt(secimId));
      expect(pusula.baslik).to.equal("Yönetici Seçimi");
      expect(pusula.tur).to.equal(BigInt(ADAY_SECIMI));
      expect(await platform.pusulaSecenekleri(1)).to.deep.equal(adaylar);
      expect(await platform.pusulaBolgeleri(1)).to.deep.equal([]); // tüm bölgeler
    });

    it("aynı seçime birden fazla pusula eklenebilmeli (aday seçimi + referandum)", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await platform.connect(ayse).pusulaEkle(secimId, "Yönetici Seçimi", ADAY_SECIMI, ["Ali", "Veli"], []);
      await platform
        .connect(ayse)
        .pusulaEkle(secimId, "Asansör yapılsın mı?", REFERANDUM, ["Evet", "Hayır", "Çekimser"], []);

      expect(await platform.secimPusulalari(secimId)).to.deep.equal([1n, 2n]);
      expect((await platform.pusulalar(2)).tur).to.equal(BigInt(REFERANDUM));
    });

    it("pusula belirli bölgelere bağlanabilmeli", async function () {
      const { platform, MV_ANKARA, ANKARA } = await ulkeSecimiKurulum();
      expect(await platform.pusulaBolgeleri(MV_ANKARA)).to.deep.equal([BigInt(ANKARA)]);
    });

    it("yönetici başlamadan önce pusulayı ve bölgelerini güncelleyebilmeli", async function () {
      const { platform, ayse, secimId, MV_ANKARA, IZMIR } = await ulkeSecimiKurulum();

      // Yazım hatası düzeltiliyor ve pusula Ankara'dan İzmir'e taşınıyor
      await expect(
        platform
          .connect(ayse)
          .pusulayiGuncelle(MV_ANKARA, "Milletvekili – İzmir 1", ADAY_SECIMI, ["Parti X", "Parti Y"], [IZMIR]),
      ).to.emit(platform, "PusulaGuncellendi");

      expect(await platform.pusulaSecenekleri(MV_ANKARA)).to.deep.equal(["Parti X", "Parti Y"]);
      expect(await platform.pusulaBolgeleri(MV_ANKARA)).to.deep.equal([BigInt(IZMIR)]);
      expect((await platform.pusulalar(MV_ANKARA)).secimId).to.equal(BigInt(secimId));
    });

    it("yönetici olmayan kişinin pusula eklemesini reddetmeli", async function () {
      const { platform, mehmet, secimId } = await secimliKurulum();
      await expect(platform.connect(mehmet).pusulaEkle(secimId, "Sahte Pusula", ADAY_SECIMI, ["A", "B"], []))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("yönetici olmayan kişinin pusulayı değiştirmesini reddetmeli", async function () {
      const { platform, mehmet, CB } = await ulkeSecimiKurulum();
      await expect(platform.connect(mehmet).pusulayiGuncelle(CB, "Cumhurbaşkanlığı", ADAY_SECIMI, ["Mehmet", "B"], []))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("KİLİT: seçim başladıktan sonra pusula eklenemez", async function () {
      const { platform, ayse, baslangic, secimId } = await secimliKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Geç Pusula", ADAY_SECIMI, ["A", "B"], []))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("KİLİT: seçim başladıktan sonra adaylar ve bölgeler değiştirilemez", async function () {
      const { platform, ayse, baslangic, CB } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(ayse).pusulayiGuncelle(CB, "Cumhurbaşkanlığı", ADAY_SECIMI, ["Aday A", "Aday C"], []))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("iptal edilmiş seçime pusula eklenemez", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await platform.connect(ayse).secimiIptalEt(secimId);
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["A", "B"], []))
        .to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });

    it("olmayan seçime pusula eklenemez, olmayan pusula güncellenemez", async function () {
      const { platform, ayse } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(99, "Pusula", ADAY_SECIMI, ["A", "B"], []))
        .to.be.revertedWithCustomError(platform, "SecimBulunamadi");
      await expect(platform.connect(ayse).pusulayiGuncelle(99, "Pusula", ADAY_SECIMI, ["A", "B"], []))
        .to.be.revertedWithCustomError(platform, "PusulaBulunamadi");
    });

    it("başlığı boş pusulayı reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "", ADAY_SECIMI, ["A", "B"], []))
        .to.be.revertedWithCustomError(platform, "BaslikBosOlamaz");
    });

    it("tek seçenekli pusulayı reddetmeli (en az 2)", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Tek Aday", ADAY_SECIMI, ["Ali"], []))
        .to.be.revertedWithCustomError(platform, "GecersizSecenekSayisi");
    });

    it("50 seçeneğe izin vermeli, 51 seçeneği reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      const elli = Array.from({ length: 50 }, (_, i) => `Aday ${i + 1}`);
      const elliBir = Array.from({ length: 51 }, (_, i) => `Aday ${i + 1}`);

      await platform.connect(ayse).pusulaEkle(secimId, "Büyük Pusula", ADAY_SECIMI, elli, []);
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Çok Büyük Pusula", ADAY_SECIMI, elliBir, []))
        .to.be.revertedWithCustomError(platform, "GecersizSecenekSayisi");
    });

    it("boş seçeneği reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["Ali", ""], []))
        .to.be.revertedWithCustomError(platform, "SecenekBosOlamaz");
    });

    it("aynı isimli iki seçeneği reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["Ali", "Veli", "Ali"], []))
        .to.be.revertedWithCustomError(platform, "AyniSecenekIkiKez");
    });
  });


  // ---------------------------------------------------------------------
  //  OY VERME (seçmen listesi + Merkle kanıtı ile)
  // ---------------------------------------------------------------------

  // Adres listesinden Merkle ağacı kurar (web sitesinin yapacağı işin aynısı).
  function agacKur(adresler) {
    return StandardMerkleTree.of(
      adresler.map((a) => [a]),
      ["address"],
    );
  }

  // Bir bölgenin listesini zincire tam olarak kaydeder: parmak izi + sayı + adres notları.
  async function listeyiKaydet(platform, yetkili, bolgeId, adresler) {
    const agac = agacKur(adresler);
    await platform.connect(yetkili).secmenListesiBaslat(bolgeId, agac.root, adresler.length);
    await platform.connect(yetkili).secmenleriYayinla(bolgeId, adresler);
    return agac;
  }

  // Bir adresin ağaçtaki kanıtını verir. Listede yoksa boş kanıt döner.
  function kanit(agac, adres) {
    for (const [i, [a]] of agac.entries()) {
      if (a.toLowerCase() === adres.toLowerCase()) return agac.getProof(i);
    }
    return [];
  }

  describe("Oy verme", function () {
    // Ülke seçimi + gerçek seçmen listeleri:
    //   Ankara 1 listesi: Mehmet, S0, S1, S2
    //   İzmir 1 listesi:  S3, S4, S5
    //   Yabancı: hiçbir listede yok
    async function oylamaKurulum() {
      const temel = await ulkeSecimiKurulum();
      const { platform, ayse, mehmet, secmenler, ANKARA, IZMIR } = temel;
      const ankaraAdresleri = [mehmet, ...secmenler.slice(0, 3)].map((s) => s.address);
      const izmirAdresleri = secmenler.slice(3, 6).map((s) => s.address);
      const ankaraAgaci = await listeyiKaydet(platform, ayse, ANKARA, ankaraAdresleri);
      const izmirAgaci = await listeyiKaydet(platform, ayse, IZMIR, izmirAdresleri);
      const yabanci = (await ethers.getSigners())[12];
      return { ...temel, ankaraAgaci, izmirAgaci, yabanci };
    }

    it("listedeki seçmen oylama saatleri içinde oy verebilmeli ve oyu sayılmalı", async function () {
      const { platform, mehmet, baslangic, secimId, CB, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);

      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 1, kanit(ankaraAgaci, mehmet.address)))
        .to.emit(platform, "OyVerildi")
        .withArgs(CB, secimId, mehmet.address, ANKARA, 1n);

      expect(await platform.oyKullandi(CB, mehmet.address)).to.equal(true);
      expect(await platform.toplamOy(CB)).to.equal(1n);
      expect(await platform.oySonuclari(CB)).to.deep.equal([0n, 1n]);
    });

    it("oylar hem bölge bölge hem de toplamda doğru sayılmalı", async function () {
      const { platform, secmenler, baslangic, CB, ANKARA, IZMIR, ankaraAgaci, izmirAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);

      // Ankara'dan S0, S1, S2 → A, A, B   |   İzmir'den S3, S4, S5 → B, B, B
      const oylar = [
        [ANKARA, ankaraAgaci, 0], [ANKARA, ankaraAgaci, 0], [ANKARA, ankaraAgaci, 1],
        [IZMIR, izmirAgaci, 1], [IZMIR, izmirAgaci, 1], [IZMIR, izmirAgaci, 1],
      ];
      for (let i = 0; i < oylar.length; i++) {
        const [bolge, agac, secenek] = oylar[i];
        await platform.connect(secmenler[i]).oyVer(CB, bolge, secenek, kanit(agac, secmenler[i].address));
      }

      expect(await platform.bolgeOySonuclari(CB, ANKARA)).to.deep.equal([2n, 1n]);
      expect(await platform.bolgeOySonuclari(CB, IZMIR)).to.deep.equal([0n, 3n]);
      expect(await platform.oySonuclari(CB)).to.deep.equal([2n, 4n]); // toplam
      expect(await platform.bolgeToplamOy(CB, ANKARA)).to.equal(3n);
      expect(await platform.bolgeToplamOy(CB, IZMIR)).to.equal(3n);
      expect(await platform.toplamOy(CB)).to.equal(6n);
    });

    it("Ankara'daki seçmen hem Cumhurbaşkanlığı hem de Ankara milletvekili pusulasına oy verebilmeli", async function () {
      const { platform, mehmet, baslangic, CB, MV_ANKARA, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      const k = kanit(ankaraAgaci, mehmet.address);

      await platform.connect(mehmet).oyVer(CB, ANKARA, 0, k);
      await platform.connect(mehmet).oyVer(MV_ANKARA, ANKARA, 2, k);

      expect(await platform.oySonuclari(CB)).to.deep.equal([1n, 0n]);
      expect(await platform.oySonuclari(MV_ANKARA)).to.deep.equal([0n, 0n, 1n]);
    });

    // ---- Seçmen listesi saldırıları ----

    it("LİSTE: listede olmayan kişi oy verememeli", async function () {
      const { platform, yabanci, baslangic, CB, ANKARA } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(yabanci).oyVer(CB, ANKARA, 0, []))
        .to.be.revertedWithCustomError(platform, "ListedeYok");
    });

    it("LİSTE: başkasının kanıtını kullanarak oy verilememeli", async function () {
      const { platform, mehmet, yabanci, baslangic, CB, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      // Yabancı, Mehmet'in kanıtını kopyalayıp kullanmaya çalışıyor
      await expect(platform.connect(yabanci).oyVer(CB, ANKARA, 0, kanit(ankaraAgaci, mehmet.address)))
        .to.be.revertedWithCustomError(platform, "ListedeYok");
    });

    it("LİSTE: İzmir'e kayıtlı seçmen Ankara bölgesinden oy verememeli", async function () {
      const { platform, secmenler, baslangic, CB, ANKARA, izmirAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      const izmirli = secmenler[3];
      // Ne İzmir kanıtıyla ne de boş kanıtla Ankara bölgesinden oy verebilir
      await expect(platform.connect(izmirli).oyVer(CB, ANKARA, 0, kanit(izmirAgaci, izmirli.address)))
        .to.be.revertedWithCustomError(platform, "ListedeYok");
      await expect(platform.connect(izmirli).oyVer(CB, ANKARA, 0, []))
        .to.be.revertedWithCustomError(platform, "ListedeYok");
    });

    it("LİSTE: listesi tam yayınlanmamış bölgede kimse oy verememeli", async function () {
      const temel = await ulkeSecimiKurulum();
      const { platform, ayse, mehmet, secmenler, baslangic, CB, ANKARA } = temel;
      const adresler = [mehmet, ...secmenler.slice(0, 3)].map((s) => s.address);
      const agac = agacKur(adresler);
      // Liste 4 kişi olarak başlatılıyor ama yalnızca 3 adres yayınlanıyor
      await platform.connect(ayse).secmenListesiBaslat(ANKARA, agac.root, 4);
      await platform.connect(ayse).secmenleriYayinla(ANKARA, adresler.slice(0, 3));
      await time.increaseTo(baslangic);

      // Mehmet'in kanıtı geçerli olsa bile liste yarım olduğu için reddedilmeli
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0, kanit(agac, mehmet.address)))
        .to.be.revertedWithCustomError(platform, "ListeTamamlanmamis");
    });

    it("LİSTE: hiç listesi olmayan bölgede kimse oy verememeli", async function () {
      const { platform, mehmet, baslangic, CB, ANKARA } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0, []))
        .to.be.revertedWithCustomError(platform, "ListeTamamlanmamis");
    });

    // ---- Bölge saldırıları ----

    it("BÖLGE: Ankara milletvekili pusulasına İzmir'den oy verilemez", async function () {
      const { platform, secmenler, baslangic, MV_ANKARA, IZMIR, izmirAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      const izmirli = secmenler[3];
      await expect(platform.connect(izmirli).oyVer(MV_ANKARA, IZMIR, 0, kanit(izmirAgaci, izmirli.address)))
        .to.be.revertedWithCustomError(platform, "PusulaBuBolgedeGecersiz");
    });

    it("BÖLGE: başka seçimin bölgesinden oy verilemez", async function () {
      const { platform, mehmet, simdi, baslangic, CB } = await oylamaKurulum();
      await platform.connect(mehmet).secimOlustur("Başka Seçim", simdi + GUN, simdi + 2 * GUN);
      await platform.connect(mehmet).bolgeEkle(2, "Başka Bölge"); // bölge 3
      await time.increaseTo(baslangic);

      await expect(platform.connect(mehmet).oyVer(CB, 3, 0, []))
        .to.be.revertedWithCustomError(platform, "BolgeBaskaSecimde");
    });

    // ---- Tek oy ----

    it("TEK OY: aynı pusulaya ikinci oy reddedilmeli", async function () {
      const { platform, mehmet, baslangic, CB, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      const k = kanit(ankaraAgaci, mehmet.address);
      await platform.connect(mehmet).oyVer(CB, ANKARA, 0, k);

      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 1, k))
        .to.be.revertedWithCustomError(platform, "ZatenOyKullanildi");
      expect(await platform.oySonuclari(CB)).to.deep.equal([1n, 0n]); // sonuç değişmedi
    });

    it("TEK OY: görevli hatasıyla iki bölgeye kayıtlı seçmen bile ikinci kez oy verememeli", async function () {
      const temel = await ulkeSecimiKurulum();
      const { platform, ayse, mehmet, secmenler, baslangic, CB, ANKARA, IZMIR } = temel;
      // Mehmet HATAYLA hem Ankara'ya hem İzmir'e kaydedilmiş
      const ankaraAgaci = await listeyiKaydet(platform, ayse, ANKARA, [mehmet.address, secmenler[0].address]);
      const izmirAgaci = await listeyiKaydet(platform, ayse, IZMIR, [mehmet.address, secmenler[3].address]);
      await time.increaseTo(baslangic);

      await platform.connect(mehmet).oyVer(CB, ANKARA, 0, kanit(ankaraAgaci, mehmet.address));
      await expect(platform.connect(mehmet).oyVer(CB, IZMIR, 1, kanit(izmirAgaci, mehmet.address)))
        .to.be.revertedWithCustomError(platform, "ZatenOyKullanildi");
      expect(await platform.toplamOy(CB)).to.equal(1n);
    });

    // ---- Zaman, seçenek ve iptal ----

    it("oylama başlamadan oy verilememeli", async function () {
      const { platform, mehmet, CB, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0, kanit(ankaraAgaci, mehmet.address)))
        .to.be.revertedWithCustomError(platform, "OylamaHenuzBaslamadi");
    });

    it("oylama bittikten sonra oy verilememeli", async function () {
      const { platform, mehmet, bitis, CB, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await time.increaseTo(bitis);
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0, kanit(ankaraAgaci, mehmet.address)))
        .to.be.revertedWithCustomError(platform, "OylamaBitti");
    });

    it("var olmayan seçeneğe oy verilememeli", async function () {
      const { platform, mehmet, baslangic, CB, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      // Cumhurbaşkanlığı pusulasında sadece 0 ve 1 numaralı seçenekler var
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 2, kanit(ankaraAgaci, mehmet.address)))
        .to.be.revertedWithCustomError(platform, "GecersizSecenek");
    });

    it("var olmayan pusulaya veya bölgeye oy verilememeli", async function () {
      const { platform, mehmet, baslangic, CB, ANKARA } = await oylamaKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(99, ANKARA, 0, []))
        .to.be.revertedWithCustomError(platform, "PusulaBulunamadi");
      await expect(platform.connect(mehmet).oyVer(CB, 99, 0, []))
        .to.be.revertedWithCustomError(platform, "BolgeBulunamadi");
    });

    it("iptal edilmiş seçimde, saati gelse bile oy verilememeli", async function () {
      const { platform, ayse, mehmet, baslangic, secimId, CB, ANKARA, ankaraAgaci } = await oylamaKurulum();
      await platform.connect(ayse).secimiIptalEt(secimId);
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0, kanit(ankaraAgaci, mehmet.address)))
        .to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });
  });
});
