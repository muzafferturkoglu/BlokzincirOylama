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

  // Ayşe'nin yönettiği, yarın başlayan bir seçim hazırlar.
  async function secimliKurulum() {
    const temel = await kurulum();
    const baslangic = temel.simdi + GUN;
    const bitis = baslangic + 8 * SAAT;
    await temel.platform.connect(temel.ayse).secimOlustur("Haziran Genel Kurulu", baslangic, bitis);
    return { ...temel, baslangic, bitis, secimId: 1 };
  }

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
      // Blokzincirin saatini seçimin başlangıç anına ileri sar
      await time.increaseTo(baslangic);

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

  describe("Pusulalar", function () {
    // Sözleşmedeki PusulaTuru sırası: 0 = AdaySecimi, 1 = Referandum
    const ADAY_SECIMI = 0;
    const REFERANDUM = 1;

    it("yönetici aday seçimi pusulası ekleyebilmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      const adaylar = ["Ali", "Ayşe", "Mehmet"];

      await expect(platform.connect(ayse).pusulaEkle(secimId, "Yönetici Seçimi", ADAY_SECIMI, adaylar))
        .to.emit(platform, "PusulaEklendi")
        .withArgs(1n, secimId, "Yönetici Seçimi", ADAY_SECIMI, adaylar);

      const pusula = await platform.pusulalar(1);
      expect(pusula.secimId).to.equal(BigInt(secimId));
      expect(pusula.baslik).to.equal("Yönetici Seçimi");
      expect(pusula.tur).to.equal(BigInt(ADAY_SECIMI));
      expect(await platform.pusulaSecenekleri(1)).to.deep.equal(adaylar);
    });

    it("aynı seçime birden fazla pusula eklenebilmeli (aday seçimi + referandum)", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await platform.connect(ayse).pusulaEkle(secimId, "Yönetici Seçimi", ADAY_SECIMI, ["Ali", "Veli"]);
      await platform
        .connect(ayse)
        .pusulaEkle(secimId, "Asansör yapılsın mı?", REFERANDUM, ["Evet", "Hayır", "Çekimser"]);

      expect(await platform.secimPusulalari(secimId)).to.deep.equal([1n, 2n]);
      expect((await platform.pusulalar(2)).tur).to.equal(BigInt(REFERANDUM));
    });

    it("yönetici başlamadan önce pusulayı güncelleyebilmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await platform.connect(ayse).pusulaEkle(secimId, "Başkan Seçimi", ADAY_SECIMI, ["Ali", "Vel"]);

      // Yazım hatası düzeltiliyor: "Vel" → "Veli", bir aday daha ekleniyor
      await expect(
        platform.connect(ayse).pusulayiGuncelle(1, "Başkan Seçimi", ADAY_SECIMI, ["Ali", "Veli", "Zeynep"]),
      ).to.emit(platform, "PusulaGuncellendi");

      expect(await platform.pusulaSecenekleri(1)).to.deep.equal(["Ali", "Veli", "Zeynep"]);
    });

    // ---- Yetki ve kilit kuralları ----

    it("yönetici olmayan kişinin pusula eklemesini reddetmeli", async function () {
      const { platform, mehmet, secimId } = await secimliKurulum();
      await expect(platform.connect(mehmet).pusulaEkle(secimId, "Sahte Pusula", ADAY_SECIMI, ["A", "B"]))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("yönetici olmayan kişinin pusulayı değiştirmesini reddetmeli", async function () {
      const { platform, ayse, mehmet, secimId } = await secimliKurulum();
      await platform.connect(ayse).pusulaEkle(secimId, "Başkan Seçimi", ADAY_SECIMI, ["Ali", "Veli"]);
      await expect(platform.connect(mehmet).pusulayiGuncelle(1, "Başkan Seçimi", ADAY_SECIMI, ["Mehmet", "Veli"]))
        .to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
    });

    it("KİLİT: seçim başladıktan sonra pusula eklenemez", async function () {
      const { platform, ayse, baslangic, secimId } = await secimliKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Geç Pusula", ADAY_SECIMI, ["A", "B"]))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("KİLİT: seçim başladıktan sonra adaylar değiştirilemez", async function () {
      const { platform, ayse, baslangic, secimId } = await secimliKurulum();
      await platform.connect(ayse).pusulaEkle(secimId, "Başkan Seçimi", ADAY_SECIMI, ["Ali", "Veli"]);
      await time.increaseTo(baslangic);
      await expect(platform.connect(ayse).pusulayiGuncelle(1, "Başkan Seçimi", ADAY_SECIMI, ["Ali", "Zeynep"]))
        .to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("iptal edilmiş seçime pusula eklenemez", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await platform.connect(ayse).secimiIptalEt(secimId);
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["A", "B"]))
        .to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });

    it("olmayan seçime pusula eklenemez, olmayan pusula güncellenemez", async function () {
      const { platform, ayse } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(99, "Pusula", ADAY_SECIMI, ["A", "B"]))
        .to.be.revertedWithCustomError(platform, "SecimBulunamadi");
      await expect(platform.connect(ayse).pusulayiGuncelle(99, "Pusula", ADAY_SECIMI, ["A", "B"]))
        .to.be.revertedWithCustomError(platform, "PusulaBulunamadi");
    });

    // ---- Pusula içeriği kuralları ----

    it("başlığı boş pusulayı reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "", ADAY_SECIMI, ["A", "B"]))
        .to.be.revertedWithCustomError(platform, "BaslikBosOlamaz");
    });

    it("tek seçenekli pusulayı reddetmeli (en az 2)", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Tek Aday", ADAY_SECIMI, ["Ali"]))
        .to.be.revertedWithCustomError(platform, "GecersizSecenekSayisi");
    });

    it("50 seçeneğe izin vermeli, 51 seçeneği reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      const elli = Array.from({ length: 50 }, (_, i) => `Aday ${i + 1}`);
      const elliBir = Array.from({ length: 51 }, (_, i) => `Aday ${i + 1}`);

      await platform.connect(ayse).pusulaEkle(secimId, "Büyük Pusula", ADAY_SECIMI, elli);
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Çok Büyük Pusula", ADAY_SECIMI, elliBir))
        .to.be.revertedWithCustomError(platform, "GecersizSecenekSayisi");
    });

    it("boş seçeneği reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["Ali", ""]))
        .to.be.revertedWithCustomError(platform, "SecenekBosOlamaz");
    });

    it("aynı isimli iki seçeneği reddetmeli", async function () {
      const { platform, ayse, secimId } = await secimliKurulum();
      await expect(platform.connect(ayse).pusulaEkle(secimId, "Pusula", ADAY_SECIMI, ["Ali", "Veli", "Ali"]))
        .to.be.revertedWithCustomError(platform, "AyniSecenekIkiKez");
    });
  });

  describe("Oy verme", function () {
    // Ayşe'nin seçimine iki pusula ekler:
    //   1 numara: "Yönetici Seçimi"      → Ali (0), Veli (1), Zeynep (2)
    //   2 numara: "Asansör yapılsın mı?" → Evet (0), Hayır (1)
    async function pusulaliKurulum() {
      const temel = await secimliKurulum();
      const { platform, ayse, secimId } = temel;
      await platform.connect(ayse).pusulaEkle(secimId, "Yönetici Seçimi", 0, ["Ali", "Veli", "Zeynep"]);
      await platform.connect(ayse).pusulaEkle(secimId, "Asansör yapılsın mı?", 1, ["Evet", "Hayır"]);
      const secmenler = (await ethers.getSigners()).slice(2, 7); // 5 seçmen
      return { ...temel, secmenler };
    }

    it("oylama saatleri içinde oy verilebilmeli ve sayılmalı", async function () {
      const { platform, mehmet, baslangic, secimId } = await pusulaliKurulum();
      await time.increaseTo(baslangic);

      await expect(platform.connect(mehmet).oyVer(1, 2)) // Zeynep'e oy
        .to.emit(platform, "OyVerildi")
        .withArgs(1n, secimId, mehmet.address, 2n);

      expect(await platform.oyKullandi(1, mehmet.address)).to.equal(true);
      expect(await platform.toplamOy(1)).to.equal(1n);
      expect(await platform.oySonuclari(1)).to.deep.equal([0n, 0n, 1n]);
    });

    it("birden çok seçmenin oyları doğru sayılmalı", async function () {
      const { platform, secmenler, baslangic } = await pusulaliKurulum();
      await time.increaseTo(baslangic);

      // Ali: 3 oy, Veli: 1 oy, Zeynep: 1 oy
      const tercihler = [0, 0, 1, 0, 2];
      for (let i = 0; i < secmenler.length; i++) {
        await platform.connect(secmenler[i]).oyVer(1, tercihler[i]);
      }

      expect(await platform.oySonuclari(1)).to.deep.equal([3n, 1n, 1n]);
      expect(await platform.toplamOy(1)).to.equal(5n);
    });

    it("aynı seçmen farklı pusulalara ayrı ayrı oy verebilmeli", async function () {
      const { platform, mehmet, baslangic } = await pusulaliKurulum();
      await time.increaseTo(baslangic);

      await platform.connect(mehmet).oyVer(1, 0); // Yönetici: Ali
      await platform.connect(mehmet).oyVer(2, 0); // Asansör: Evet

      expect(await platform.oySonuclari(1)).to.deep.equal([1n, 0n, 0n]);
      expect(await platform.oySonuclari(2)).to.deep.equal([1n, 0n]);
    });

    // ---- Saldırı / kural ihlali denemeleri ----

    it("TEK OY: aynı pusulaya ikinci oyu reddetmeli", async function () {
      const { platform, mehmet, baslangic } = await pusulaliKurulum();
      await time.increaseTo(baslangic);
      await platform.connect(mehmet).oyVer(1, 0);

      // Fikrini değiştirip başka adaya oy vermeye çalışıyor
      await expect(platform.connect(mehmet).oyVer(1, 1))
        .to.be.revertedWithCustomError(platform, "ZatenOyKullanildi");
      // Sonuçlar değişmemiş olmalı
      expect(await platform.oySonuclari(1)).to.deep.equal([1n, 0n, 0n]);
    });

    it("oylama başlamadan oy verilememeli", async function () {
      const { platform, mehmet } = await pusulaliKurulum();
      await expect(platform.connect(mehmet).oyVer(1, 0))
        .to.be.revertedWithCustomError(platform, "OylamaHenuzBaslamadi");
    });

    it("oylama bittikten sonra oy verilememeli", async function () {
      const { platform, mehmet, bitis } = await pusulaliKurulum();
      await time.increaseTo(bitis);
      await expect(platform.connect(mehmet).oyVer(1, 0))
        .to.be.revertedWithCustomError(platform, "OylamaBitti");
    });

    it("var olmayan seçeneğe oy verilememeli", async function () {
      const { platform, mehmet, baslangic } = await pusulaliKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(1, 3)) // sadece 0, 1, 2 var
        .to.be.revertedWithCustomError(platform, "GecersizSecenek");
    });

    it("var olmayan pusulaya oy verilememeli", async function () {
      const { platform, mehmet, baslangic } = await pusulaliKurulum();
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(99, 0))
        .to.be.revertedWithCustomError(platform, "PusulaBulunamadi");
    });

    it("iptal edilmiş seçimde, saati gelse bile oy verilememeli", async function () {
      const { platform, ayse, mehmet, baslangic, secimId } = await pusulaliKurulum();
      await platform.connect(ayse).secimiIptalEt(secimId);
      await time.increaseTo(baslangic);
      await expect(platform.connect(mehmet).oyVer(1, 0))
        .to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });
  });
});
