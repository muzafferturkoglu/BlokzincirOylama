// OylamaPlatformu sözleşmesinin testleri
// Her test, sahte blokzincire sözleşmeyi yeniden yükler ve bir davranışı kontrol eder.

import { expect } from "chai";
import { network } from "hardhat";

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
  //  OY VERME
  // ---------------------------------------------------------------------

  describe("Oy verme", function () {
    it("oylama saatleri içinde oy verilebilmeli ve sayılmalı", async function () {
      const { platform, mehmet, baslangic, secimId, CB, ANKARA } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);

      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 1)) // Aday B
        .to.emit(platform, "OyVerildi")
        .withArgs(CB, secimId, mehmet.address, ANKARA, 1n);

      expect(await platform.oyKullandi(CB, mehmet.address)).to.equal(true);
      expect(await platform.toplamOy(CB)).to.equal(1n);
      expect(await platform.oySonuclari(CB)).to.deep.equal([0n, 1n]);
    });

    it("oylar hem bölge bölge hem de toplamda doğru sayılmalı", async function () {
      const { platform, secmenler, baslangic, CB, ANKARA, IZMIR } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);

      // Cumhurbaşkanlığı: Ankara'dan 3 seçmen (A, A, B), İzmir'den 3 seçmen (B, B, B)
      const oylar = [
        [ANKARA, 0], [ANKARA, 0], [ANKARA, 1],
        [IZMIR, 1], [IZMIR, 1], [IZMIR, 1],
      ];
      for (let i = 0; i < oylar.length; i++) {
        await platform.connect(secmenler[i]).oyVer(CB, oylar[i][0], oylar[i][1]);
      }

      expect(await platform.bolgeOySonuclari(CB, ANKARA)).to.deep.equal([2n, 1n]);
      expect(await platform.bolgeOySonuclari(CB, IZMIR)).to.deep.equal([0n, 3n]);
      expect(await platform.oySonuclari(CB)).to.deep.equal([2n, 4n]); // toplam
      expect(await platform.bolgeToplamOy(CB, ANKARA)).to.equal(3n);
      expect(await platform.bolgeToplamOy(CB, IZMIR)).to.equal(3n);
      expect(await platform.toplamOy(CB)).to.equal(6n);
    });

    it("Ankara'daki seçmen hem Cumhurbaşkanlığı hem de Ankara milletvekili pusulasına oy verebilmeli", async function () {
      const { platform, mehmet, baslangic, CB, MV_ANKARA, ANKARA } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);

      await platform.connect(mehmet).oyVer(CB, ANKARA, 0);
      await platform.connect(mehmet).oyVer(MV_ANKARA, ANKARA, 2);

      expect(await platform.oySonuclari(CB)).to.deep.equal([1n, 0n]);
      expect(await platform.oySonuclari(MV_ANKARA)).to.deep.equal([0n, 0n, 1n]);
    });

    // ---- Saldırı / kural ihlali denemeleri ----

    it("BÖLGE: Ankara milletvekili pusulasına İzmir'den oy verilemez", async function () {
      const { platform, mehmet, baslangic, MV_ANKARA, IZMIR } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(MV_ANKARA, IZMIR, 0))
        .to.be.revertedWithCustomError(platform, "PusulaBuBolgedeGecersiz");
    });

    it("BÖLGE: başka seçimin bölgesinden oy verilemez", async function () {
      const { platform, mehmet, simdi, baslangic, CB } = await ulkeSecimiKurulum();
      await platform.connect(mehmet).secimOlustur("Başka Seçim", simdi + GUN, simdi + 2 * GUN);
      await platform.connect(mehmet).bolgeEkle(2, "Başka Bölge"); // bölge 3
      await time.increaseTo(baslangic);

      await expect(platform.connect(mehmet).oyVer(CB, 3, 0))
        .to.be.revertedWithCustomError(platform, "BolgeBaskaSecimde");
    });

    it("TEK OY: aynı pusulaya ikinci oyu reddetmeli — başka bölgeden denese bile", async function () {
      const { platform, mehmet, baslangic, CB, ANKARA, IZMIR } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);
      await platform.connect(mehmet).oyVer(CB, ANKARA, 0);

      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 1))
        .to.be.revertedWithCustomError(platform, "ZatenOyKullanildi");
      await expect(platform.connect(mehmet).oyVer(CB, IZMIR, 1))
        .to.be.revertedWithCustomError(platform, "ZatenOyKullanildi");
      expect(await platform.oySonuclari(CB)).to.deep.equal([1n, 0n]); // sonuç değişmedi
    });

    it("oylama başlamadan oy verilememeli", async function () {
      const { platform, mehmet, CB, ANKARA } = await ulkeSecimiKurulum();
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0))
        .to.be.revertedWithCustomError(platform, "OylamaHenuzBaslamadi");
    });

    it("oylama bittikten sonra oy verilememeli", async function () {
      const { platform, mehmet, bitis, CB, ANKARA } = await ulkeSecimiKurulum();
      await time.increaseTo(bitis);
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0))
        .to.be.revertedWithCustomError(platform, "OylamaBitti");
    });

    it("var olmayan seçeneğe oy verilememeli", async function () {
      const { platform, mehmet, baslangic, CB, ANKARA } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 2)) // sadece 0 ve 1 var
        .to.be.revertedWithCustomError(platform, "GecersizSecenek");
    });

    it("var olmayan pusulaya veya bölgeye oy verilememeli", async function () {
      const { platform, mehmet, baslangic, CB, ANKARA } = await ulkeSecimiKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(99, ANKARA, 0))
        .to.be.revertedWithCustomError(platform, "PusulaBulunamadi");
      await expect(platform.connect(mehmet).oyVer(CB, 99, 0))
        .to.be.revertedWithCustomError(platform, "BolgeBulunamadi");
    });

    it("iptal edilmiş seçimde, saati gelse bile oy verilememeli", async function () {
      const { platform, ayse, mehmet, baslangic, secimId, CB, ANKARA } = await ulkeSecimiKurulum();
      await platform.connect(ayse).secimiIptalEt(secimId);
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(CB, ANKARA, 0))
        .to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });
  });
});
