// SandikPlatformu sözleşmesinin testleri (sandık tutanağı yöntemi)
// Seçmenler kâğıtla oy atar; zincire yalnızca sandık kurulunun tutanakları yazılır.
// Tutanak, kurulun en az "onay eşiği" kadar üyesi aynı sayıları girince kesinleşir.

import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

const SAAT = 60 * 60;
const GUN = 24 * SAAT;
const ADAY_SECIMI = 0;
const REFERANDUM = 1;
const TUM_SANDIKLAR = [];
const BELGE_YOK = ethers.ZeroHash;

describe("SandikPlatformu", function () {
  // ---------------------------------------------------------------------
  //  HAZIRLIK
  // ---------------------------------------------------------------------

  async function kurulum() {
    const h = await ethers.getSigners();
    const platform = await ethers.deployContract("SandikPlatformu");
    const simdi = await time.latest();
    return { platform, h, yonetici: h[0], yabanci: h[9], simdi };
  }

  // Okul seçimi: yarın başlar, 8 saat sürer, sayım süresi 1 gün, onay eşiği 2.
  //   Sandık 1: "9-A" (30 seçmen), kurul: h1, h2, h3
  //   Sandık 2: "9-B" (25 seçmen), kurul: h4, h5
  //   Pusula 1: "Okul temsilcisi"   → tüm sandıklar → Ayşe (0), Mehmet (1), Can (2)
  //   Pusula 2: "Sınıf başkanı – 9-A" → yalnızca 9-A → Elif (0), Deniz (1)
  async function okulSecimi({ esik = 2 } = {}) {
    const t = await kurulum();
    const { platform, h, yonetici, simdi } = t;
    const baslangic = simdi + GUN;
    const bitis = baslangic + 8 * SAAT;
    await platform.connect(yonetici).sandikliSecimOlustur("Okul Temsilciliği", baslangic, bitis, GUN, esik);
    await platform.connect(yonetici).sandikEkle(1, "9-A", 30, [h[1].address, h[2].address, h[3].address]);
    await platform.connect(yonetici).sandikEkle(1, "9-B", 25, [h[4].address, h[5].address]);
    await platform
      .connect(yonetici)
      .pusulaEkle(1, "Okul temsilcisi", ADAY_SECIMI, ["Ayşe", "Mehmet", "Can"], TUM_SANDIKLAR);
    await platform.connect(yonetici).pusulaEkle(1, "Sınıf başkanı – 9-A", ADAY_SECIMI, ["Elif", "Deniz"], [1]);
    return { ...t, baslangic, bitis, secimId: 1 };
  }

  // Oylama bitmiş, sayım dönemi başlamış hâl
  async function sayimDonemi(secenekler) {
    const t = await okulSecimi(secenekler);
    await time.increaseTo(t.bitis);
    return t;
  }

  // ---------------------------------------------------------------------
  //  SEÇİM KURULUMU
  // ---------------------------------------------------------------------

  describe("Seçim kurulumu", function () {
    it("seçim, sandıklar ve pusulalar kaydedilir", async function () {
      const { platform, h } = await okulSecimi();
      const secim = await platform.secimler(1);
      expect(secim.ad).to.equal("Okul Temsilciliği");
      expect(secim.onayEsigi).to.equal(2);
      expect(await platform.secimSandiklari(1)).to.deep.equal([1n, 2n]);
      expect(await platform.secimPusulalari(1)).to.deep.equal([1n, 2n]);
      const s = await platform.sandikBilgisi(1);
      expect(s.ad).to.equal("9-A");
      expect(s.kayitliSecmen).to.equal(30n);
      expect(s.kurul).to.deep.equal([h[1].address, h[2].address, h[3].address]);
      expect(await platform.kurulUyesiMi(1, h[2].address)).to.equal(true);
      expect(await platform.kurulUyesiMi(1, h[4].address)).to.equal(false);
    });

    it("pusula yalnızca seçtiği sandıklarda geçerlidir; boş liste tüm sandıklar demektir", async function () {
      const { platform } = await okulSecimi();
      expect(await platform.pusulaSandiktaGecerliMi(1, 1)).to.equal(true);
      expect(await platform.pusulaSandiktaGecerliMi(1, 2)).to.equal(true);
      expect(await platform.pusulaSandiktaGecerliMi(2, 1)).to.equal(true);
      expect(await platform.pusulaSandiktaGecerliMi(2, 2)).to.equal(false);
    });

    it("geçersiz onay eşiği ve sayım süresi reddedilir", async function () {
      const { platform, yonetici, simdi } = await kurulum();
      const b = simdi + GUN;
      await expect(
        platform.connect(yonetici).sandikliSecimOlustur("X", b, b + SAAT, GUN, 0),
      ).to.be.revertedWithCustomError(platform, "GecersizOnayEsigi");
      await expect(
        platform.connect(yonetici).sandikliSecimOlustur("X", b, b + SAAT, GUN, 6),
      ).to.be.revertedWithCustomError(platform, "GecersizOnayEsigi");
      await expect(
        platform.connect(yonetici).sandikliSecimOlustur("X", b, b + SAAT, 60, 2),
      ).to.be.revertedWithCustomError(platform, "GecersizSayimSuresi");
    });

    it("kurul onay eşiğinden küçük olamaz, aynı üye iki kez yazılamaz", async function () {
      const { platform, h, yonetici } = await okulSecimi();
      await expect(
        platform.connect(yonetici).sandikEkle(1, "9-C", 20, [h[6].address]),
      ).to.be.revertedWithCustomError(platform, "KurulEsiktenKucuk");
      await expect(
        platform.connect(yonetici).sandikEkle(1, "9-C", 20, [h[6].address, h[6].address]),
      ).to.be.revertedWithCustomError(platform, "KurulUyesiTekrarlandi");
      await expect(
        platform.connect(yonetici).sandikEkle(1, "9-C", 0, [h[6].address, h[7].address]),
      ).to.be.revertedWithCustomError(platform, "SecmenSayisiSifirOlamaz");
    });

    it("yalnızca yönetici, yalnızca oylama başlamadan önce düzenler", async function () {
      const { platform, h, yabanci, baslangic } = await okulSecimi();
      await expect(
        platform.connect(yabanci).sandikEkle(1, "9-C", 20, [h[6].address, h[7].address]),
      ).to.be.revertedWithCustomError(platform, "YalnizcaYonetici");
      await time.increaseTo(baslangic);
      await expect(
        platform.connect(h[0]).sandikEkle(1, "9-C", 20, [h[6].address, h[7].address]),
      ).to.be.revertedWithCustomError(platform, "SecimBasladi");
      await expect(platform.connect(h[0]).secimiIptalEt(1)).to.be.revertedWithCustomError(platform, "SecimBasladi");
    });

    it("başka seçimin sandığı pusulaya eklenemez", async function () {
      const { platform, h, yonetici, baslangic, bitis } = await okulSecimi();
      await platform.connect(yonetici).sandikliSecimOlustur("Kulüp", baslangic, bitis, GUN, 1);
      await expect(
        platform.connect(yonetici).pusulaEkle(2, "Başkan", ADAY_SECIMI, ["A", "B"], [1]),
      ).to.be.revertedWithCustomError(platform, "SandikBaskaSecimde");
      void h;
    });
  });

  // ---------------------------------------------------------------------
  //  TUTANAK
  // ---------------------------------------------------------------------

  describe("Tutanak girme", function () {
    it("oylama bitmeden tutanak girilemez", async function () {
      const { platform, h, baslangic } = await okulSecimi();
      await time.increaseTo(baslangic);
      await expect(
        platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "SayimHenuzBaslamadi");
    });

    it("sayım süresi dolduktan sonra tutanak girilemez", async function () {
      const { platform, h, bitis } = await okulSecimi();
      await time.increaseTo(bitis + GUN);
      await expect(
        platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "SayimSuresiDoldu");
    });

    it("yalnızca o sandığın kurul üyesi girebilir", async function () {
      const { platform, h } = await sayimDonemi();
      await expect(
        platform.connect(h[4]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "YalnizcaKurulUyesi");
      await expect(
        platform.connect(h[9]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "YalnizcaKurulUyesi");
    });

    it("pusula o sandıkta geçerli değilse reddedilir", async function () {
      const { platform, h } = await sayimDonemi();
      await expect(
        platform.connect(h[4]).tutanakGir(2, 2, [5, 5], 0, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "PusulaBuSandiktaGecersiz");
    });

    it("seçenek sayısı tutmazsa reddedilir", async function () {
      const { platform, h } = await sayimDonemi();
      await expect(
        platform.connect(h[1]).tutanakGir(1, 1, [10, 8], 1, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "OySayisiUyusmuyor");
    });

    it("toplam oy kayıtlı seçmen sayısını geçemez", async function () {
      const { platform, h } = await sayimDonemi();
      await expect(
        platform.connect(h[1]).tutanakGir(1, 1, [15, 10, 5], 1, BELGE_YOK), // 31 > 30
      ).to.be.revertedWithCustomError(platform, "KayitliSecmendenFazlaOy");
      await platform.connect(h[1]).tutanakGir(1, 1, [15, 10, 4], 1, BELGE_YOK); // tam 30: kabul edilir
      expect((await platform.tutanakDurumu(1, 1)).girenUye).to.equal(1n);
    });

    it("tek üyenin tutanağı kesinleştirmez; sonuca eklenmez", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      expect(await platform.tutanakKesin(1, 1)).to.equal(false);
      expect(await platform.oySonuclari(1)).to.deep.equal([0n, 0n, 0n]);
      const d = await platform.tutanakDurumu(1, 1);
      expect(d.girenUye).to.equal(1n);
      expect(d.enCokOnay).to.equal(1n);
      expect(d.uyusmazlik).to.equal(false);
    });

    it("iki üye aynı sayıları girince tutanak kesinleşir ve sonuca eklenir", async function () {
      const { platform, h } = await sayimDonemi();
      const belge = ethers.keccak256(ethers.toUtf8Bytes("tutanak-fotografi"));
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 2, belge);
      await expect(platform.connect(h[2]).tutanakGir(1, 1, [10, 8, 5], 2, belge))
        .to.emit(platform, "TutanakKesinlesti")
        .withArgs(1, 1, 1, await platform.tutanakOzeti([10, 8, 5], 2, belge), [10, 8, 5], 2, belge);

      expect(await platform.tutanakKesin(1, 1)).to.equal(true);
      expect(await platform.oySonuclari(1)).to.deep.equal([10n, 8n, 5n]);
      expect(await platform.toplamGecerliOy(1)).to.equal(23n);
      expect(await platform.toplamGecersizOy(1)).to.equal(2n);
      expect(await platform.kesinSandikSayisi(1)).to.equal(1n);
      const t = await platform.kesinTutanak(1, 1);
      expect(t.kesin).to.equal(true);
      expect(t.oylar).to.deep.equal([10n, 8n, 5n]);
      expect(t.belgeOzeti).to.equal(belge);
    });

    it("iki sandığın tutanakları toplanır", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      await platform.connect(h[2]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      await platform.connect(h[4]).tutanakGir(1, 2, [4, 12, 6], 0, BELGE_YOK);
      await platform.connect(h[5]).tutanakGir(1, 2, [4, 12, 6], 0, BELGE_YOK);
      expect(await platform.oySonuclari(1)).to.deep.equal([14n, 20n, 11n]);
      expect(await platform.kesinSandikSayisi(1)).to.equal(2n);
    });

    it("farklı sayılar uyuşmazlık doğurur ve kesinleşmez", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      await expect(platform.connect(h[2]).tutanakGir(1, 1, [10, 9, 5], 1, BELGE_YOK))
        .to.emit(platform, "TutanakUyusmazligi")
        .withArgs(1, 1, h[2].address);
      expect(await platform.tutanakKesin(1, 1)).to.equal(false);
      const d = await platform.tutanakDurumu(1, 1);
      expect(d.girenUye).to.equal(2n);
      expect(d.uyusmazlik).to.equal(true);
    });

    it("uyuşmazlıkta üçüncü üye birini doğrularsa o sayılar kesinleşir", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      await platform.connect(h[2]).tutanakGir(1, 1, [10, 9, 5], 1, BELGE_YOK);
      await platform.connect(h[3]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      expect(await platform.tutanakKesin(1, 1)).to.equal(true);
      expect(await platform.oySonuclari(1)).to.deep.equal([10n, 8n, 5n]);
    });

    it("üye kesinleşmeden önce kendi girdiğini düzeltebilir", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 9, 5], 1, BELGE_YOK); // yazım hatası
      await platform.connect(h[2]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      expect(await platform.tutanakKesin(1, 1)).to.equal(false);
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK); // düzeltme
      expect(await platform.tutanakKesin(1, 1)).to.equal(true);
      expect(await platform.oySonuclari(1)).to.deep.equal([10n, 8n, 5n]);
    });

    it("düzeltilen eski tutanak onay sayısından düşer", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 9, 5], 1, BELGE_YOK);
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      // h[2] eski (yanlış) sayıları girerse tek onay olur; kesinleşmemeli
      await platform.connect(h[2]).tutanakGir(1, 1, [10, 9, 5], 1, BELGE_YOK);
      expect(await platform.tutanakKesin(1, 1)).to.equal(false);
    });

    it("aynı üye aynı tutanağı iki kez giremez", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      await expect(
        platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "AyniTutanakZatenGirildi");
    });

    it("kesinleşen tutanak bir daha değiştirilemez", async function () {
      const { platform, h } = await sayimDonemi();
      await platform.connect(h[1]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      await platform.connect(h[2]).tutanakGir(1, 1, [10, 8, 5], 1, BELGE_YOK);
      await expect(
        platform.connect(h[3]).tutanakGir(1, 1, [1, 1, 1], 0, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "TutanakZatenKesin");
      await expect(
        platform.connect(h[1]).tutanakGir(1, 1, [1, 1, 1], 0, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "TutanakZatenKesin");
    });

    it("onay eşiği 1 ise tek üye yeterlidir", async function () {
      const t = await okulSecimi({ esik: 1 });
      await time.increaseTo(t.bitis);
      await t.platform.connect(t.h[4]).tutanakGir(1, 2, [3, 3, 3], 0, BELGE_YOK);
      expect(await t.platform.tutanakKesin(1, 2)).to.equal(true);
    });

    it("referandum pusulası da aynı şekilde sayılır", async function () {
      const { platform, h, yonetici, simdi } = await kurulum();
      const b = simdi + GUN;
      await platform.connect(yonetici).sandikliSecimOlustur("Aidat", b, b + SAAT, GUN, 2);
      await platform.connect(yonetici).sandikEkle(1, "Apartman", 12, [h[1].address, h[2].address]);
      await platform.connect(yonetici).pusulaEkle(1, "Aidat artsın mı?", REFERANDUM, ["Evet", "Hayır"], TUM_SANDIKLAR);
      await time.increaseTo(b + SAAT);
      await platform.connect(h[1]).tutanakGir(1, 1, [7, 4], 1, BELGE_YOK);
      await platform.connect(h[2]).tutanakGir(1, 1, [7, 4], 1, BELGE_YOK);
      expect(await platform.oySonuclari(1)).to.deep.equal([7n, 4n]);
    });

    it("iptal edilen seçimde tutanak girilemez", async function () {
      const { platform, h, yonetici, bitis } = await okulSecimi();
      await platform.connect(yonetici).secimiIptalEt(1);
      await time.increaseTo(bitis);
      await expect(
        platform.connect(h[1]).tutanakGir(1, 1, [1, 1, 1], 0, BELGE_YOK),
      ).to.be.revertedWithCustomError(platform, "SecimIptalEdilmis");
    });

    it("tutanak özeti sözleşmede ve sitede aynı hesaplanır", async function () {
      const { platform } = await kurulum();
      const belge = ethers.keccak256(ethers.toUtf8Bytes("x"));
      const beklenen = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256[]", "uint256", "bytes32"], [[1, 2], 3, belge]),
      );
      expect(await platform.tutanakOzeti([1, 2], 3, belge)).to.equal(beklenen);
    });
  });

  // ---------------------------------------------------------------------
  //  KURALLARIN REDDETTİĞİ İŞLEMLER (her kural ayrı ayrı denenir)
  // ---------------------------------------------------------------------

  describe("Kural ihlalleri", function () {
    it("başlangıç gelecekte, bitiş başlangıçtan sonra olmalı; ad boş ya da çok uzun olamaz", async function () {
      const { platform, simdi } = await kurulum();
      await expect(platform.sandikliSecimOlustur("S", simdi - 10, simdi + GUN, GUN, 2)).to.be.revertedWithCustomError(
        platform,
        "BaslangicGelecekteOlmali",
      );
      await expect(
        platform.sandikliSecimOlustur("S", simdi + GUN, simdi + GUN, GUN, 2),
      ).to.be.revertedWithCustomError(platform, "BitisBaslangictanSonraOlmali");
      await expect(
        platform.sandikliSecimOlustur("", simdi + GUN, simdi + 2 * GUN, GUN, 2),
      ).to.be.revertedWithCustomError(platform, "AdBosOlamaz");
      await expect(
        platform.sandikliSecimOlustur("a".repeat(201), simdi + GUN, simdi + 2 * GUN, GUN, 2),
      ).to.be.revertedWithCustomError(platform, "MetinCokUzun");
    });

    it("olmayan ya da iptal edilmiş seçime sandık eklenemez", async function () {
      const { platform, h } = await okulSecimi();
      await expect(platform.sandikEkle(99, "X", 10, [h[1].address, h[2].address])).to.be.revertedWithCustomError(
        platform,
        "SecimBulunamadi",
      );
      await platform.secimiIptalEt(1);
      await expect(platform.sandikEkle(1, "X", 10, [h[1].address, h[2].address])).to.be.revertedWithCustomError(
        platform,
        "SecimIptalEdilmis",
      );
    });

    it("kurul en fazla 5 üyeli olur ve sıfır adres içeremez", async function () {
      const { platform, h } = await okulSecimi();
      const alti = h.slice(1, 7).map((x) => x.address);
      await expect(platform.sandikEkle(1, "X", 10, alti)).to.be.revertedWithCustomError(platform, "KurulCokBuyuk");
      await expect(platform.sandikEkle(1, "X", 10, [h[1].address, ethers.ZeroAddress])).to.be.revertedWithCustomError(
        platform,
        "GecersizKurulUyesi",
      );
    });

    it("bir seçimde en fazla 100 sandık ve 100 pusula olabilir", async function () {
      const { platform, h, simdi } = await kurulum();
      await platform.sandikliSecimOlustur("Büyük seçim", simdi + 30 * GUN, simdi + 31 * GUN, GUN, 1);
      for (let i = 0; i < 100; i++) await platform.sandikEkle(1, `S${i}`, 10, [h[1].address]);
      await expect(platform.sandikEkle(1, "Fazla", 10, [h[1].address])).to.be.revertedWithCustomError(
        platform,
        "CokFazlaSandik",
      );
      for (let i = 0; i < 100; i++) await platform.pusulaEkle(1, `P${i}`, ADAY_SECIMI, ["A", "B"], TUM_SANDIKLAR);
      await expect(platform.pusulaEkle(1, "Fazla", ADAY_SECIMI, ["A", "B"], TUM_SANDIKLAR)).to.be.revertedWithCustomError(
        platform,
        "CokFazlaPusula",
      );
    });

    it("pusulada 2–50 seçenek olur; seçenek boş ya da çok uzun olamaz", async function () {
      const { platform } = await okulSecimi();
      const ekle = (secenekler) => platform.pusulaEkle(1, "P", ADAY_SECIMI, secenekler, TUM_SANDIKLAR);
      await expect(ekle(["Tek"])).to.be.revertedWithCustomError(platform, "GecersizSecenekSayisi");
      await expect(ekle(Array.from({ length: 51 }, (_, i) => `A${i}`))).to.be.revertedWithCustomError(
        platform,
        "GecersizSecenekSayisi",
      );
      await expect(ekle(["A", ""])).to.be.revertedWithCustomError(platform, "SecenekBosOlamaz");
      await expect(ekle(["A", "b".repeat(201)])).to.be.revertedWithCustomError(platform, "MetinCokUzun");
    });

    it("pusulanın sandık listesinde olmayan ya da tekrarlanan sandık olamaz", async function () {
      const { platform } = await okulSecimi();
      await expect(platform.pusulaEkle(1, "P", ADAY_SECIMI, ["A", "B"], [99])).to.be.revertedWithCustomError(
        platform,
        "SandikBulunamadi",
      );
      await expect(platform.pusulaEkle(1, "P", ADAY_SECIMI, ["A", "B"], [1, 1])).to.be.revertedWithCustomError(
        platform,
        "SandikTekrarlandi",
      );
    });

    it("tutanak olmayan pusulaya, olmayan sandığa ya da başka seçimin sandığına girilemez", async function () {
      const { platform, h, simdi } = await okulSecimi();
      // İkinci seçim ve onun sandığı (sandık 3)
      await platform.sandikliSecimOlustur("Başka seçim", simdi + 2 * GUN, simdi + 3 * GUN, GUN, 1);
      await platform.sandikEkle(2, "Başka sandık", 10, [h[1].address]);
      await time.increaseTo(simdi + GUN + 8 * SAAT);
      const gir = (pusula, sandik) => platform.connect(h[1]).tutanakGir(pusula, sandik, [1, 1, 1], 0, BELGE_YOK);
      await expect(gir(99, 1)).to.be.revertedWithCustomError(platform, "PusulaBulunamadi");
      await expect(gir(1, 99)).to.be.revertedWithCustomError(platform, "SandikBulunamadi");
      await expect(gir(1, 3)).to.be.revertedWithCustomError(platform, "SandikBaskaSecimde");
    });
  });

  // ---------------------------------------------------------------------
  //  OKUMA FONKSİYONLARI
  // ---------------------------------------------------------------------

  describe("Okuma", function () {
    it("pusula bilgisi, geçerlilik, kesin olmayan tutanak ve üye özeti doğru okunur", async function () {
      const { platform, h, bitis } = await okulSecimi();
      const p = await platform.pusulaBilgisi(2);
      expect(p.secimId).to.equal(1n);
      expect(p.baslik).to.equal("Sınıf başkanı – 9-A");
      expect(p.secenekler).to.deep.equal(["Elif", "Deniz"]);
      expect(p.sandiklar).to.deep.equal([1n]);
      expect(await platform.pusulaSandiktaGecerliMi(99, 1)).to.equal(false);
      expect(await platform.pusulaSandiktaGecerliMi(1, 99)).to.equal(false);

      const bos = await platform.kesinTutanak(1, 1);
      expect(bos.kesin).to.equal(false);
      expect(bos.oylar).to.deep.equal([]);

      await time.increaseTo(bitis);
      expect(await platform.uyeTutanakOzeti(1, 1, h[1].address)).to.equal(ethers.ZeroHash);
      await platform.connect(h[1]).tutanakGir(1, 1, [3, 2, 1], 0, BELGE_YOK);
      expect(await platform.uyeTutanakOzeti(1, 1, h[1].address)).to.equal(await platform.tutanakOzeti([3, 2, 1], 0, BELGE_YOK));
    });
  });
});
