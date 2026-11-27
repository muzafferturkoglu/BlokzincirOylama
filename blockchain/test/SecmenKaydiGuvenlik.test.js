// SEÇMEN KAYDI GÜVENLİK TESTLERİ (sürüm 0.3.0)
// Oy hakkının TEK kaynağı sözleşmede saklanan adres kayıtlarıdır. Bu dosya, denetimde bulunan
// "parmak izine yayınlanmamış adres eklenmesi" açığının kapandığını ve liste kurallarını sınar.

import { expect } from "chai";
import { network } from "hardhat";
import { StandardMerkleTree } from "@openzeppelin/merkle-tree";

const { ethers, networkHelpers } = await network.getOrCreate();
const { time } = networkHelpers;

const SAAT = 60 * 60;
const GUN = 24 * SAAT;

describe("Seçmen kaydı güvenliği (sözleşmede saklanan liste)", function () {
  // Ülke seçimi: 1 = Ankara, 2 = İzmir. Pusula 1: Cumhurbaşkanlığı (tüm bölgeler),
  // Pusula 2: Milletvekili – Ankara, Pusula 3: Milletvekili – İzmir.
  // Ankara görevlisi = hesap 10, İzmir görevlisi = hesap 11.
  async function kurulum() {
    const h = await ethers.getSigners();
    const [yonetici, ankaraGorevlisi, izmirGorevlisi] = [h[0], h[10], h[11]];
    const ankaralilar = h.slice(1, 4);
    const izmirliler = h.slice(4, 7);
    const gizliSecmen = h[12];
    const yabanci = h[13];
    const p = await ethers.deployContract("OylamaPlatformu");
    const simdi = await time.latest();
    const baslangic = simdi + GUN;
    const bitis = baslangic + 8 * SAAT;
    await p.secimOlustur("Ülke Seçimi", baslangic, bitis);
    await p.bolgeEkle(1, "Ankara 1");
    await p.bolgeEkle(1, "İzmir 1");
    await p.bolgeGorevlisiAta(1, ankaraGorevlisi.address);
    await p.bolgeGorevlisiAta(2, izmirGorevlisi.address);
    await p.pusulaEkle(1, "Cumhurbaşkanlığı", 0, ["A", "B"], []);
    await p.pusulaEkle(1, "Milletvekili – Ankara", 0, ["X", "Y"], [1]);
    await p.pusulaEkle(1, "Milletvekili – İzmir", 0, ["X", "Y"], [2]);
    return { p, yonetici, ankaraGorevlisi, izmirGorevlisi, ankaralilar, izmirliler, gizliSecmen, yabanci, baslangic, bitis };
  }

  const adresleri = (imzalar) => imzalar.map((s) => s.address);

  async function listeleriYukle(k) {
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar));
    await k.p.connect(k.izmirGorevlisi).secmenListesiBaslat(2, 3);
    await k.p.connect(k.izmirGorevlisi).secmenleriYayinla(2, adresleri(k.izmirliler));
  }

  it("listede bulunan seçmen oy kullanabilir", async function () {
    const k = await kurulum();
    await listeleriYukle(k);
    await time.increaseTo(k.baslangic);
    await expect(k.p.connect(k.ankaralilar[0]).oyVer(1, 0)).to.emit(k.p, "OyVerildi");
    expect(await k.p.toplamOy(1)).to.equal(1n);
  });

  it("listede bulunmayan seçmen oy kullanamaz", async function () {
    const k = await kurulum();
    await listeleriYukle(k);
    await time.increaseTo(k.baslangic);
    await expect(k.p.connect(k.yabanci).oyVer(1, 0)).to.be.revertedWithCustomError(k.p, "ListedeYok");
    expect(await k.p.toplamOy(1)).to.equal(0n);
  });

  it("SALDIRI: parmak izine eklenmiş ama sözleşmeye kaydedilmemiş adres oy kullanamaz", async function () {
    const k = await kurulum();
    // Kötü niyetli Ankara görevlisi, 3 görünen seçmen + 1 GİZLİ seçmen için Merkle ağacı kuruyor.
    const agac = StandardMerkleTree.of([...adresleri(k.ankaralilar), k.gizliSecmen.address].map((a) => [a]), ["address"]);
    let kanit;
    for (const [i, [a]] of agac.entries()) if (a === k.gizliSecmen.address) kanit = agac.getProof(i);
    // Listeyi yalnızca görünen 3 adresle yüklüyor (gizli seçmeni kaydetmiyor)
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar));
    await k.p.connect(k.izmirGorevlisi).secmenListesiBaslat(2, 3);
    await k.p.connect(k.izmirGorevlisi).secmenleriYayinla(2, adresleri(k.izmirliler));
    await time.increaseTo(k.baslangic);

    // 1) Sözleşmede parmak izi ya da kanıt kabul eden hiçbir işlev kalmadı: eski imzayla
    //    (pusula, bölge, seçenek, kanıt) çağrı yapılsa bile sözleşme bunu tanımaz.
    const eskiArayuz = new ethers.Interface(["function oyVer(uint256,uint256,uint256,bytes32[])"]);
    const eskiCagri = eskiArayuz.encodeFunctionData("oyVer", [1, 1, 0, kanit]);
    await expect(k.gizliSecmen.sendTransaction({ to: await k.p.getAddress(), data: eskiCagri })).to.be.revert(ethers);
    expect(k.p.interface.getFunction("oyVer").inputs.map((x) => x.type)).to.deep.equal(["uint256", "uint256"]);
    expect(k.p.interface.fragments.some((f) => f.type === "function" && /merkle|kanit/i.test(f.name))).to.equal(false);

    // 2) Yeni imzayla doğrudan oy da veremez: kaydı yok.
    expect(await k.p.secmenBolgesi(1, k.gizliSecmen.address)).to.equal(0n);
    await expect(k.p.connect(k.gizliSecmen).oyVer(1, 0)).to.be.revertedWithCustomError(k.p, "ListedeYok");
    await expect(k.p.connect(k.gizliSecmen).oyVer(2, 0)).to.be.revertedWithCustomError(k.p, "ListedeYok");
    expect(await k.p.toplamOy(1)).to.equal(0n);
  });

  it("SALDIRI: görevli, kayıtlı seçmen sayısını gizli adresle 'şişiremez' (beyan = kayıt)", async function () {
    const k = await kurulum();
    // 4 kişi beyan edip 3 kayıt yapan görevlinin listesi TAMAM olmaz → kimse oy veremez
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 4);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar));
    await k.p.connect(k.izmirGorevlisi).secmenListesiBaslat(2, 3);
    await k.p.connect(k.izmirGorevlisi).secmenleriYayinla(2, adresleri(k.izmirliler));
    expect(await k.p.listeTamamMi(1)).to.equal(false);
    await time.increaseTo(k.baslangic);
    await expect(k.p.connect(k.ankaralilar[0]).oyVer(1, 0)).to.be.revertedWithCustomError(k.p, "ListeTamamlanmamis");
    // Kayıtlı olan her adresin oy hakkı, yayınlanan notla birebir aynıdır
    const notlar = await k.p.queryFilter(k.p.filters.SecmenlerYayinlandi(1));
    const yayinlanan = notlar.flatMap((n) => [...n.args.adresler]);
    for (const a of yayinlanan) expect(await k.p.secmenBolgesi(1, a)).to.equal(1n);
  });

  it("aynı adres aynı listeye iki kez kaydedilemez (aynı parçada ya da ayrı parçalarda)", async function () {
    const k = await kurulum();
    const [a, b] = adresleri(k.ankaralilar);
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await expect(k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, [a, b, a])).to.be.revertedWithCustomError(
      k.p,
      "SecmenZatenKayitli",
    );
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, [a, b]);
    await expect(k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, [a])).to.be.revertedWithCustomError(
      k.p,
      "SecmenZatenKayitli",
    );
    expect((await k.p.bolgeler(1)).yayinlananSayisi).to.equal(2n);
  });

  it("aynı adres aynı seçimin iki bölgesine kaydedilemez", async function () {
    const k = await kurulum();
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar));
    await k.p.connect(k.izmirGorevlisi).secmenListesiBaslat(2, 1);
    await expect(k.p.connect(k.izmirGorevlisi).secmenleriYayinla(2, [k.ankaralilar[0].address])).to.be.revertedWithCustomError(
      k.p,
      "SecmenBaskaBolgedeKayitli",
    );
  });

  it("boş adres (0x000…) seçmen olarak kaydedilemez", async function () {
    const k = await kurulum();
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 1);
    await expect(k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, [ethers.ZeroAddress])).to.be.revertedWithCustomError(
      k.p,
      "GecersizSecmenAdresi",
    );
  });

  it("yetkisiz kişiler (başka bölgenin görevlisi, yabancı) listeye adres ekleyemez", async function () {
    const k = await kurulum();
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await expect(k.p.connect(k.izmirGorevlisi).secmenleriYayinla(1, [k.gizliSecmen.address])).to.be.revertedWithCustomError(
      k.p,
      "YalnizcaBolgeYetkilisi",
    );
    await expect(k.p.connect(k.yabanci).secmenleriYayinla(1, [k.yabanci.address])).to.be.revertedWithCustomError(
      k.p,
      "YalnizcaBolgeYetkilisi",
    );
    await expect(k.p.connect(k.yabanci).secmenListesiBaslat(1, 1)).to.be.revertedWithCustomError(k.p, "YalnizcaBolgeYetkilisi");
    expect(await k.p.secmenBolgesi(1, k.yabanci.address)).to.equal(0n);
  });

  it("seçim başladıktan sonra liste değiştirilemez (başlatma ve ekleme)", async function () {
    const k = await kurulum();
    await listeleriYukle(k);
    await time.increaseTo(k.baslangic);
    await expect(k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 4)).to.be.revertedWithCustomError(k.p, "SecimBasladi");
    await expect(k.p.connect(k.yonetici).secmenleriYayinla(1, [k.gizliSecmen.address])).to.be.revertedWithCustomError(
      k.p,
      "SecimBasladi",
    );
  });

  it("tüm bölgelerin listesi tamamlanmadan seçimde kimse oy veremez", async function () {
    const k = await kurulum();
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar));
    // İzmir parça parça yükleniyor ve yarıda kalıyor
    await k.p.connect(k.izmirGorevlisi).secmenListesiBaslat(2, 3);
    await k.p.connect(k.izmirGorevlisi).secmenleriYayinla(2, adresleri(k.izmirliler).slice(0, 2));
    expect(await k.p.secimListeleriTamamMi(1)).to.equal(false);
    await time.increaseTo(k.baslangic);
    await expect(k.p.connect(k.ankaralilar[0]).oyVer(1, 0)).to.be.revertedWithCustomError(k.p, "ListeTamamlanmamis");
    await expect(k.p.connect(k.izmirliler[0]).oyVer(1, 0)).to.be.revertedWithCustomError(k.p, "ListeTamamlanmamis");
  });

  it("'tamam bölge' sayacı boş parça ve yeniden yükleme ile bozulmaz", async function () {
    const k = await kurulum();
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar));
    // Tamam listeye boş parçalar: sayaç ikinci kez artmamalı
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, []);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, []);
    expect(await k.p.secimListeleriTamamMi(1)).to.equal(false); // İzmir hâlâ eksik
    // Ankara yeniden başlatılır (tamam → eksik), İzmir tamamlanır: seçim hâlâ eksik olmalı
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 3);
    await k.p.connect(k.izmirGorevlisi).secmenListesiBaslat(2, 3);
    await k.p.connect(k.izmirGorevlisi).secmenleriYayinla(2, adresleri(k.izmirliler));
    expect(await k.p.secimListeleriTamamMi(1)).to.equal(false);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar));
    expect(await k.p.secimListeleriTamamMi(1)).to.equal(true);
  });

  it("liste baştan yüklenince eski kayıtlar oy hakkı vermez; adres başka bölgeye taşınabilir", async function () {
    const k = await kurulum();
    await listeleriYukle(k);
    const tasinan = k.ankaralilar[2];
    // Ankara listesi, 'tasinan' çıkarılarak yeniden yükleniyor; o kişi İzmir'e ekleniyor
    await k.p.connect(k.ankaraGorevlisi).secmenListesiBaslat(1, 2);
    await k.p.connect(k.ankaraGorevlisi).secmenleriYayinla(1, adresleri(k.ankaralilar.slice(0, 2)));
    expect(await k.p.secmenBolgesi(1, tasinan.address)).to.equal(0n);
    await k.p.connect(k.izmirGorevlisi).secmenListesiBaslat(2, 4);
    await k.p.connect(k.izmirGorevlisi).secmenleriYayinla(2, [...adresleri(k.izmirliler), tasinan.address]);
    expect(await k.p.secmenBolgesi(1, tasinan.address)).to.equal(2n);
    await time.increaseTo(k.baslangic);
    await expect(k.p.connect(tasinan).oyVer(2, 0)).to.be.revertedWithCustomError(k.p, "PusulaBuBolgedeGecersiz");
    await expect(k.p.connect(tasinan).oyVer(3, 0)).to.emit(k.p, "OyVerildi");
  });

  it("farklı bölgelerin seçmenleri birbirlerinin bölge pusulalarında oy kullanamaz", async function () {
    const k = await kurulum();
    await listeleriYukle(k);
    await time.increaseTo(k.baslangic);
    await expect(k.p.connect(k.izmirliler[0]).oyVer(2, 0)).to.be.revertedWithCustomError(k.p, "PusulaBuBolgedeGecersiz");
    await expect(k.p.connect(k.ankaralilar[0]).oyVer(3, 0)).to.be.revertedWithCustomError(k.p, "PusulaBuBolgedeGecersiz");
    // Ortak pusulada her oy, seçmenin kendi bölgesine sayılır
    await k.p.connect(k.izmirliler[0]).oyVer(1, 1);
    await k.p.connect(k.ankaralilar[0]).oyVer(1, 0);
    expect(await k.p.bolgeOySonuclari(1, 1)).to.deep.equal([1n, 0n]);
    expect(await k.p.bolgeOySonuclari(1, 2)).to.deep.equal([0n, 1n]);
  });

  it("seçmen aynı pusulada ikinci kez oy kullanamaz", async function () {
    const k = await kurulum();
    await listeleriYukle(k);
    await time.increaseTo(k.baslangic);
    await k.p.connect(k.ankaralilar[0]).oyVer(1, 0);
    await expect(k.p.connect(k.ankaralilar[0]).oyVer(1, 1)).to.be.revertedWithCustomError(k.p, "ZatenOyKullanildi");
    expect(await k.p.oySonuclari(1)).to.deep.equal([1n, 0n]);
  });

  it("kapalı zarfta da yalnızca kayıtlı seçmen zarf atabilir", async function () {
    const h = await ethers.getSigners();
    const p = await ethers.deployContract("OylamaPlatformu");
    const simdi = await time.latest();
    await p.gizliSecimOlustur("Gizli", simdi + GUN, simdi + 2 * GUN, GUN);
    await p.bolgeEkle(1, "Üyeler");
    await p.pusulaEkle(1, "Başkan", 0, ["A", "B"], []);
    await p.secmenListesiBaslat(1, 2);
    await p.secmenleriYayinla(1, [h[1].address, h[2].address]);
    await time.increaseTo(simdi + GUN);
    await expect(p.connect(h[1]).zarfAt(1, ethers.id("z1"))).to.emit(p, "ZarfAtildi");
    await expect(p.connect(h[9]).zarfAt(1, ethers.id("z2"))).to.be.revertedWithCustomError(p, "ListedeYok");
    await expect(p.connect(h[1]).zarfAt(1, ethers.id("z3"))).to.be.revertedWithCustomError(p, "ZatenOyKullanildi");
  });
});
