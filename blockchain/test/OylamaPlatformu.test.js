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

describe("OylamaPlatformu", function () {
  // Her testten önce sözleşmeyi sıfırdan yükler ve test hesaplarını hazırlar.
  // Hardhat bize sahte parası olan 20 test hesabı verir.
  async function kurulum() {
    const [ayse, mehmet] = await ethers.getSigners();
    const platform = await ethers.deployContract("OylamaPlatformu");
    const simdi = await time.latest(); // blokzincirin şimdiki saati
    return { platform, ayse, mehmet, simdi };
  }

  it("yüklenebilmeli ve sürümünü göstermeli", async function () {
    const { platform } = await kurulum();
    expect(await platform.SURUM()).to.equal("0.1.0");
  });

  describe("Seçim oluşturma", function () {
    it("yeni seçimi doğru bilgilerle kaydetmeli", async function () {
      const { platform, ayse, simdi } = await kurulum();
      const baslangic = simdi + GUN; // yarın
      const bitis = baslangic + 8 * SAAT; // yarın, 8 saat sonra

      await platform.connect(ayse).secimOlustur("Haziran Genel Kurulu", baslangic, bitis);

      // İlk seçim 1 numara olmalı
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

    // ---- Kural ihlalleri: bu işlemler REDDEDİLMELİ ----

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
});
