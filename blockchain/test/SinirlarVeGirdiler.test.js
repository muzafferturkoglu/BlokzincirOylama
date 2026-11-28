// SINIRLAR VE GİRDİ KONTROLLERİ (sürüm 0.3.1)
// Denetimde bulunan küçük (P3) sözleşme sorunlarının kapandığını sınar:
// - "Evet" ile "evet" aynı seçenek sayılır.
// - Ad, başlık ve seçenek metinleri için uzunluk sınırı.
// - Seçim başına bölge ve pusula sayısı sınırı; pusulanın bölge listesinde kopya bölge olamaz.
// - Bitiş zamanı, zarf açma süresi eklendiğinde taşacak kadar büyük olamaz (zarflar açılamaz hâle gelmesin).

import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

const SAAT = 60 * 60;
const GUN = 24 * SAAT;
const UINT64_MAX = 2n ** 64n - 1n;

describe("Sınırlar ve girdi kontrolleri", function () {
  async function kurulum() {
    const p = await ethers.deployContract("OylamaPlatformu");
    const simdi = await time.latest();
    const baslangic = simdi + GUN;
    const bitis = baslangic + 8 * SAAT;
    await p.secimOlustur("Deneme Seçimi", baslangic, bitis);
    await p.bolgeEkle(1, "Bölge 1");
    return { p, simdi, baslangic, bitis };
  }

  it("sabitler: metin 200 bayt, seçimde en fazla 100 bölge ve 100 pusula", async function () {
    const { p } = await kurulum();
    expect(await p.EN_FAZLA_METIN()).to.equal(200n);
    expect(await p.EN_FAZLA_BOLGE()).to.equal(100n);
    expect(await p.EN_FAZLA_PUSULA()).to.equal(100n);
  });

  describe("Büyük/küçük harf farkıyla aynı seçenek", function () {
    it("'Evet' ile 'evet' aynı seçenek sayılır (ekleme ve güncellemede)", async function () {
      const { p } = await kurulum();
      await expect(p.pusulaEkle(1, "Soru", 1, ["Evet", "Hayır", "evet"], [])).to.be.revertedWithCustomError(p, "AyniSecenekIkiKez");
      await expect(p.pusulaEkle(1, "Soru", 0, ["ALİ", "Veli", "VELI", "veli"], [])).to.be.revertedWithCustomError(p, "AyniSecenekIkiKez");
      await p.pusulaEkle(1, "Soru", 1, ["Evet", "Hayır"], []);
      await expect(p.pusulayiGuncelle(1, "Soru", 1, ["EVET", "Hayır", "evet"], [])).to.be.revertedWithCustomError(p, "AyniSecenekIkiKez");
    });

    it("farklı seçenekler büyük harfle yazılsa da kabul edilir ve olduğu gibi saklanır", async function () {
      const { p } = await kurulum();
      await p.pusulaEkle(1, "Soru", 1, ["EVET", "Hayır", "Çekimser"], []);
      expect(await p.pusulaSecenekleri(1)).to.deep.equal(["EVET", "Hayır", "Çekimser"]);
    });
  });

  describe("Metin uzunluğu", function () {
    const tam = "a".repeat(200);
    const uzun = "a".repeat(201);

    it("seçim adı en fazla 200 bayt", async function () {
      const { p, baslangic, bitis } = await kurulum();
      await p.secimOlustur(tam, baslangic, bitis);
      await expect(p.secimOlustur(uzun, baslangic, bitis)).to.be.revertedWithCustomError(p, "MetinCokUzun");
      await expect(p.gizliSecimOlustur(uzun, baslangic, bitis, GUN)).to.be.revertedWithCustomError(p, "MetinCokUzun");
    });

    it("Türkçe harfler 2 bayt sayılır (100 'ş' = 200 bayt kabul, 101 'ş' red)", async function () {
      const { p } = await kurulum();
      await p.bolgeEkle(1, "ş".repeat(100));
      await expect(p.bolgeEkle(1, "ş".repeat(101))).to.be.revertedWithCustomError(p, "MetinCokUzun");
    });

    it("bölge adı, pusula başlığı ve seçenek en fazla 200 bayt", async function () {
      const { p } = await kurulum();
      await expect(p.bolgeEkle(1, uzun)).to.be.revertedWithCustomError(p, "MetinCokUzun");
      await expect(p.pusulaEkle(1, uzun, 0, ["A", "B"], [])).to.be.revertedWithCustomError(p, "MetinCokUzun");
      await expect(p.pusulaEkle(1, "Başlık", 0, ["A", uzun], [])).to.be.revertedWithCustomError(p, "MetinCokUzun");
      await p.pusulaEkle(1, tam, 0, [tam, "B"], []);
      await expect(p.pusulayiGuncelle(1, "Başlık", 0, [uzun, "B"], [])).to.be.revertedWithCustomError(p, "MetinCokUzun");
    });
  });

  describe("Bölge ve pusula sayısı", function () {
    it("bir seçimde 100 bölge olabilir, 101. bölge reddedilir", async function () {
      const { p } = await kurulum(); // 1 bölge zaten var
      for (let i = 2; i <= 100; i++) await p.bolgeEkle(1, `Bölge ${i}`);
      expect((await p.secimBolgeleri(1)).length).to.equal(100);
      await expect(p.bolgeEkle(1, "Bölge 101")).to.be.revertedWithCustomError(p, "CokFazlaBolge");
    });

    it("bir seçimde 100 pusula olabilir, 101. pusula reddedilir", async function () {
      const { p } = await kurulum();
      for (let i = 1; i <= 100; i++) await p.pusulaEkle(1, `Pusula ${i}`, 0, ["A", "B"], []);
      expect((await p.secimPusulalari(1)).length).to.equal(100);
      await expect(p.pusulaEkle(1, "Pusula 101", 0, ["A", "B"], [])).to.be.revertedWithCustomError(p, "CokFazlaPusula");
    });

    it("sınır seçim başınadır: başka bir seçim kendi bölgelerini ekleyebilir", async function () {
      const { p, baslangic, bitis } = await kurulum();
      for (let i = 2; i <= 100; i++) await p.bolgeEkle(1, `Bölge ${i}`);
      await p.secimOlustur("İkinci Seçim", baslangic, bitis);
      await p.bolgeEkle(2, "Başka Bölge");
      expect((await p.secimBolgeleri(2)).length).to.equal(1);
    });

    it("pusulanın bölge listesinde aynı bölge iki kez olamaz", async function () {
      const { p } = await kurulum();
      await p.bolgeEkle(1, "Bölge 2");
      await expect(p.pusulaEkle(1, "MV", 0, ["A", "B"], [1, 2, 1])).to.be.revertedWithCustomError(p, "AyniBolgeIkiKez");
      await p.pusulaEkle(1, "MV", 0, ["A", "B"], [1, 2]);
      await expect(p.pusulayiGuncelle(1, "MV", 0, ["A", "B"], [2, 2])).to.be.revertedWithCustomError(p, "AyniBolgeIkiKez");
      // Güncellemede eski bölgeler temizlendiği için aynı bölgeleri yeniden vermek sorun değil
      await p.pusulayiGuncelle(1, "MV", 0, ["A", "B"], [2, 1]);
      expect(await p.pusulaBolgeleri(1)).to.deep.equal([2n, 1n]);
    });
  });

  describe("Tarih taşması", function () {
    it("bitiş, zarf açma süresi eklenince uint64'ü taşıracaksa reddedilir", async function () {
      const { p, baslangic } = await kurulum();
      const enFazlaAcma = await p.EN_FAZLA_ACMA_SURESI();
      const sinir = UINT64_MAX - enFazlaAcma;
      await expect(p.secimOlustur("Taşma", baslangic, UINT64_MAX)).to.be.revertedWithCustomError(p, "GecersizBitisZamani");
      await expect(p.gizliSecimOlustur("Taşma", baslangic, sinir + 1n, GUN)).to.be.revertedWithCustomError(p, "GecersizBitisZamani");
      await expect(p.secimSaatleriniGuncelle(1, baslangic, sinir + 1n)).to.be.revertedWithCustomError(p, "GecersizBitisZamani");
      // Tam sınır kabul edilir: bitis + en uzun açma süresi tam olarak uint64'e sığar
      await p.gizliSecimOlustur("Sınırda", baslangic, sinir, enFazlaAcma);
      const s = await p.secimler(2);
      expect(s.bitis + (await p.acmaSuresi(2))).to.equal(UINT64_MAX);
    });
  });
});
