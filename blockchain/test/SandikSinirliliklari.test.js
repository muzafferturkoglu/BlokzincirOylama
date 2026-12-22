// SANDIK PLATFORMU: BİLİNEN İKİ SINIRLILIĞIN KANITI (SandikPlatformu 0.1.0)
//
// DİKKAT: Bu testler sözleşmenin MEVCUT davranışını belgeler. Geçmeleri davranışın doğru ya da
// istenen davranış olduğu anlamına GELMEZ; "sözleşme bugün gerçekten böyle davranıyor" demektir.
// Sözleşme ileride düzeltilirse ilgili testler bilerek kalır ve o zaman yeni kurala göre yazılır.
//
//   1) Pusulada aynı seçenek iki kez yazılabiliyor (OylamaPlatformu aynı listeyi reddediyor).
//   2) Onay eşiği kurulun yarısı ya da daha azıysa iki farklı tutanak da eşiğe ulaşabilir;
//      hangisinin kesinleşeceğini işlemlerin sırası belirler.
//
// Web arayüzü hiç kullanılmaz: işlemler sözleşmenin adresine doğrudan gönderilir. Bu yüzden
// arayüzdeki form denetimleri devreye girmez.
//
// Adım adım çıktı almak için (PowerShell):
//   $env:KANIT="1"; npx hardhat test test/SandikSinirliliklari.test.js

import { expect } from "chai";
import { network } from "hardhat";

const baglanti = await network.getOrCreate();
const { ethers, networkHelpers, provider } = baglanti;
const { time } = networkHelpers;

const SAAT = 60 * 60;
const GUN = 24 * SAAT;
const ADAY_SECIMI = 0;
const TUM_SANDIKLAR = [];
const BELGE_YOK = ethers.ZeroHash;

// Kanıt çıktısı yalnızca KANIT=1 iken yazılır; olağan test çalıştırmasında sessizdir.
const yaz = process.env.KANIT ? (...x) => console.log("       ", ...x) : () => {};
const liste = (dizi) => `[${[...dizi].join(", ")}]`;

describe("SandikPlatformu: bilinen sınırlılıkların kanıtı", function () {
  // Başlamamış bir seçim: kurul h[1]…h[n], verilen eşik, tek sandık (30 seçmen).
  async function secimKur({ uye, esik }) {
    const h = await ethers.getSigners();
    const platform = await ethers.deployContract("SandikPlatformu");
    const baslangic = (await time.latest()) + GUN;
    const bitis = baslangic + 8 * SAAT;
    const kurul = h.slice(1, uye + 1);
    await platform.sandikliSecimOlustur("Deneme", baslangic, bitis, GUN, esik);
    await platform.sandikEkle(1, "Sandık 1", 30, kurul.map((x) => x.address));
    return { platform, h, yonetici: h[0], kurul, baslangic, bitis };
  }

  // Sözleşmeye doğrudan işlem: çağrı verisi elle kodlanır, sözleşmenin adresine gönderilir.
  async function dogrudanGonder(gonderen, sozlesme, islev, degerler, ek = {}) {
    const data = sozlesme.interface.encodeFunctionData(islev, degerler);
    return gonderen.sendTransaction({ to: await sozlesme.getAddress(), data, ...ek });
  }

  // =====================================================================
  //  1) PUSULADA AYNI SEÇENEK
  // =====================================================================

  describe("Aynı seçeneğin pusulaya iki kez yazılması", function () {
    const KOPYALI = ["Ayşe", "Mehmet", "Ayşe"];

    it("doğrudan gönderilen işlem kabul edilir ve iki aynı seçenek saklanır", async function () {
      const { platform, yonetici } = await secimKur({ uye: 3, esik: 2 });
      const islem = await dogrudanGonder(yonetici, platform, "pusulaEkle", [1, "Temsilci", ADAY_SECIMI, KOPYALI, TUM_SANDIKLAR]);
      await expect(islem)
        .to.emit(platform, "PusulaEklendi")
        .withArgs(1, 1, "Temsilci", ADAY_SECIMI, KOPYALI, TUM_SANDIKLAR);
      const makbuz = await islem.wait();
      expect(makbuz.status).to.equal(1);
      const p = await platform.pusulaBilgisi(1);
      expect(p.secenekler).to.deep.equal(KOPYALI);

      yaz(`SandikPlatformu.pusulaEkle(${liste(KOPYALI)}) → işlem durumu ${makbuz.status} (1 = kabul edildi)`);
      yaz(`zincirde saklanan seçenekler: ${liste(p.secenekler)}`);
    });

    it("karşılaştırma: OylamaPlatformu aynı listeyi doğrudan gönderilen işlemde reddeder", async function () {
      const [yonetici] = await ethers.getSigners();
      const oylama = await ethers.deployContract("OylamaPlatformu");
      const baslangic = (await time.latest()) + GUN;
      await oylama.secimOlustur("Deneme", baslangic, baslangic + SAAT);
      await oylama.bolgeEkle(1, "Bölge 1");
      await expect(
        dogrudanGonder(yonetici, oylama, "pusulaEkle", [1, "Temsilci", ADAY_SECIMI, KOPYALI, []]),
      ).to.be.revertedWithCustomError(oylama, "AyniSecenekIkiKez");
      expect(await oylama.pusulaSayisi()).to.equal(0n);

      yaz(`OylamaPlatformu.pusulaEkle(${liste(KOPYALI)}) → reddedildi: AyniSecenekIkiKez`);
    });

    it("aynı adlı iki seçenek sonuçta ayrı sayılır ve sıralamayı değiştirebilir", async function () {
      const { platform, yonetici, kurul, bitis } = await secimKur({ uye: 3, esik: 2 });
      await dogrudanGonder(yonetici, platform, "pusulaEkle", [1, "Temsilci", ADAY_SECIMI, KOPYALI, TUM_SANDIKLAR]);
      await time.increaseTo(bitis);
      const oylar = [9, 10, 8]; // Ayşe toplam 17, Mehmet 10
      await platform.connect(kurul[0]).tutanakGir(1, 1, oylar, 0, BELGE_YOK);
      await platform.connect(kurul[1]).tutanakGir(1, 1, oylar, 0, BELGE_YOK);
      const sonuc = (await platform.oySonuclari(1)).map(Number);
      expect(sonuc).to.deep.equal(oylar);
      // Satır satır bakılınca en yüksek oy Mehmet'te, ada göre toplanınca Ayşe'de.
      expect(KOPYALI[sonuc.indexOf(Math.max(...sonuc))]).to.equal("Mehmet");
      expect(sonuc[0] + sonuc[2]).to.be.greaterThan(sonuc[1]);

      yaz(`kesinleşen sonuç: Ayşe ${sonuc[0]}, Mehmet ${sonuc[1]}, Ayşe ${sonuc[2]}`);
      yaz(`en yüksek satır: Mehmet (${sonuc[1]}); "Ayşe" adının toplamı: ${sonuc[0] + sonuc[2]}`);
    });

    it("aynı sayımı iki satıra farklı bölen üyeler uyuşmazlığa düşer", async function () {
      const { platform, yonetici, kurul, bitis } = await secimKur({ uye: 2, esik: 2 });
      await dogrudanGonder(yonetici, platform, "pusulaEkle", [1, "Temsilci", ADAY_SECIMI, KOPYALI, TUM_SANDIKLAR]);
      await time.increaseTo(bitis);
      // İki üye de "Ayşe 17, Mehmet 10" saymıştır; Ayşe'nin oylarını farklı satırlara yazarlar.
      await platform.connect(kurul[0]).tutanakGir(1, 1, [17, 10, 0], 0, BELGE_YOK);
      await platform.connect(kurul[1]).tutanakGir(1, 1, [0, 10, 17], 0, BELGE_YOK);
      const d = await platform.tutanakDurumu(1, 1);
      expect(d.uyusmazlik).to.equal(true);
      expect(d.kesin).to.equal(false);

      yaz("üye 1: [17, 10, 0], üye 2: [0, 10, 17] → uyuşmazlık: evet, kesinleşti: hayır");
    });

    it("kopyalı pusula düzeltilemez; tek yol oylama başlamadan seçimi iptal etmektir", async function () {
      const { platform, yonetici, baslangic } = await secimKur({ uye: 3, esik: 2 });
      await dogrudanGonder(yonetici, platform, "pusulaEkle", [1, "Temsilci", ADAY_SECIMI, KOPYALI, TUM_SANDIKLAR]);
      const yazmaIslevleri = platform.interface.fragments
        .filter((f) => f.type === "function" && !["view", "pure"].includes(f.stateMutability))
        .map((f) => f.name)
        .sort();
      expect(yazmaIslevleri).to.deep.equal(["pusulaEkle", "sandikEkle", "sandikliSecimOlustur", "secimiIptalEt", "tutanakGir"]);
      const basi = await networkHelpers.takeSnapshot();
      await platform.connect(yonetici).secimiIptalEt(1); // oylama başlamadan önce iptal mümkün
      expect((await platform.secimler(1)).iptal).to.equal(true);
      await basi.restore();
      await time.increaseTo(baslangic);
      await expect(platform.secimiIptalEt(1)).to.be.revertedWithCustomError(platform, "SecimBasladi");

      yaz(`sözleşmenin yazma işlevleri: ${yazmaIslevleri.join(", ")}`);
      yaz("pusula güncelleme ya da silme işlevi yok; oylama başladıktan sonra iptal → reddedildi: SecimBasladi");
    });

    it("tutanakta seçenek adı yoktur; pusuladakinden fazla sayı içeren tutanak reddedilir", async function () {
      const { platform, yonetici, kurul, bitis } = await secimKur({ uye: 3, esik: 2 });
      await platform.connect(yonetici).pusulaEkle(1, "Temsilci", ADAY_SECIMI, ["Ayşe", "Mehmet"], TUM_SANDIKLAR);
      await time.increaseTo(bitis);
      // Birinci seçeneğin oyunu bir kez daha eklemeye çalışan tutanak
      await expect(
        dogrudanGonder(kurul[0], platform, "tutanakGir", [1, 1, [9, 10, 9], 0, BELGE_YOK]),
      ).to.be.revertedWithCustomError(platform, "OySayisiUyusmuyor");

      yaz("2 seçenekli pusulaya 3 sayılı tutanak → reddedildi: OySayisiUyusmuyor");
    });
  });

  // =====================================================================
  //  2) ONAY EŞİĞİ VE İŞLEM SIRASI
  // =====================================================================

  describe("Onay eşiği kurulun yarısı olduğunda işlem sırası", function () {
    const A = [12, 10]; // geçersiz 1
    const B = [10, 12]; // geçersiz 1
    const GECERSIZ = 1;
    const ad = (oylar) => (oylar === A ? "A" : "B");

    // Sayım dönemine gelmiş, 2 seçenekli pusulası olan sandık
    async function sayimda(ayar) {
      const t = await secimKur(ayar);
      await t.platform.pusulaEkle(1, "Temsilci", ADAY_SECIMI, ["Ayşe", "Mehmet"], TUM_SANDIKLAR);
      await time.increaseTo(t.bitis);
      return t;
    }

    // Girişleri verilen sırayla gönderir. Kesinleşen tutanağı ("A", "B" ya da null) ve reddedilenleri döndürür.
    async function sirayla(platform, girisler) {
      const reddedilen = [];
      for (const { uye, oylar, no } of girisler) {
        try {
          await (await dogrudanGonder(uye, platform, "tutanakGir", [1, 1, oylar, GECERSIZ, BELGE_YOK])).wait();
        } catch (hata) {
          if (!String(hata.message).includes("TutanakZatenKesin")) throw hata;
          reddedilen.push(no);
        }
      }
      const t = await platform.kesinTutanak(1, 1);
      if (!t.kesin) return { kesin: null, reddedilen };
      return { kesin: Number(t.oylar[0]) === A[0] ? "A" : "B", reddedilen };
    }

    // Bir dizinin bütün sıralamaları
    const siralamalar = (dizi) =>
      dizi.length < 2 ? [dizi] : dizi.flatMap((x, i) => siralamalar([...dizi.slice(0, i), ...dizi.slice(i + 1)]).map((s) => [x, ...s]));

    // Dört üye, 2–2 bölünme: 1 ve 3 numaralı üyeler A, 2 ve 4 numaralı üyeler B girer
    const ikiyeIki = (kurul) => kurul.map((uye, i) => ({ uye, no: i + 1, oylar: i % 2 === 0 ? A : B }));

    it("dört üyeli kurulda iki onay eşiği kabul edilir; aynı dört giriş iki farklı sonuç kesinleştirebilir", async function () {
      const { platform, kurul } = await sayimda({ uye: 4, esik: 2 });
      expect((await platform.secimler(1)).onayEsigi).to.equal(2n);
      expect((await platform.sandikBilgisi(1)).kurul.length).to.equal(4);
      const g = ikiyeIki(kurul);
      const basi = await networkHelpers.takeSnapshot();

      const birinci = await sirayla(platform, [g[0], g[1], g[2], g[3]]);
      expect(birinci).to.deep.equal({ kesin: "A", reddedilen: [4] });
      expect(await platform.oySonuclari(1)).to.deep.equal([12n, 10n]);

      await basi.restore(); // aynı başlangıç durumu
      const ikinci = await sirayla(platform, [g[0], g[1], g[3], g[2]]);
      expect(ikinci).to.deep.equal({ kesin: "B", reddedilen: [3] });
      expect(await platform.oySonuclari(1)).to.deep.equal([10n, 12n]);

      yaz("kurul 4 üye, onay eşiği 2 · A = Ayşe 12, Mehmet 10 · B = Ayşe 10, Mehmet 12 (geçersiz 1)");
      yaz("üye 1 ve 3 → A, üye 2 ve 4 → B; iki deneme aynı başlangıç durumundan başlar");
      yaz("sıra 1-2-3-4 → A kesinleşti (sonuç 12, 10); 4. üyenin girişi reddedildi: TutanakZatenKesin");
      yaz("sıra 1-2-4-3 → B kesinleşti (sonuç 10, 12); 3. üyenin girişi reddedildi: TutanakZatenKesin");
    });

    it("24 sıralamanın 12'sinde A, 12'sinde B kesinleşir; belirleyen, eşiğe önce ulaşmaktır", async function () {
      const { platform, kurul } = await sayimda({ uye: 4, esik: 2 });
      const basi = await networkHelpers.takeSnapshot();
      const sayac = { A: 0, B: 0 };
      const desenler = new Map();
      for (const sira of siralamalar(ikiyeIki(kurul))) {
        await basi.restore();
        const { kesin } = await sirayla(platform, sira);
        const desen = sira.map((g) => ad(g.oylar)).join("");
        // Beklenen: iki girişe ilk ulaşan sonuç
        const beklenen = desen.slice(0, 3).split("A").length - 1 >= 2 ? "A" : "B";
        expect(kesin, desen).to.equal(beklenen);
        sayac[kesin] += 1;
        const d = desenler.get(desen) ?? { kesin, adet: 0 };
        expect(d.kesin).to.equal(kesin);
        desenler.set(desen, { kesin, adet: d.adet + 1 });
      }
      expect(sayac).to.deep.equal({ A: 12, B: 12 });

      yaz("giriş deseni | kesinleşen | sıralama sayısı");
      for (const [desen, d] of [...desenler].sort()) yaz(`${desen}         | ${d.kesin}          | ${d.adet}`);
      yaz(`toplam: A ${sayac.A}, B ${sayac.B} (24 sıralama)`);
    });

    it("aynı bloktaki iki girişte sonucu blok içindeki sıra belirler; yerel ağda sırayı öncelik ücreti verdi", async function () {
      const sonuclar = {};
      for (const [etiket, ucretA, ucretB] of [["A yüksek ücret", 5n, 1n], ["B yüksek ücret", 1n, 5n]]) {
        const { platform, kurul } = await sayimda({ uye: 4, esik: 2 });
        const g = ikiyeIki(kurul);
        await sirayla(platform, [g[0], g[1]]); // A: 1 onay, B: 1 onay
        const ek = (ucret) => ({
          gasLimit: 1_000_000n,
          maxPriorityFeePerGas: ucret * 10n ** 9n,
          maxFeePerGas: 100n * 10n ** 9n,
        });
        await provider.request({ method: "evm_setAutomine", params: [false] });
        let islemA, islemB;
        try {
          // Gönderme sırası iki denemede de aynıdır: önce A, sonra B
          islemA = await dogrudanGonder(g[2].uye, platform, "tutanakGir", [1, 1, A, GECERSIZ, BELGE_YOK], ek(ucretA));
          islemB = await dogrudanGonder(g[3].uye, platform, "tutanakGir", [1, 1, B, GECERSIZ, BELGE_YOK], ek(ucretB));
          await provider.request({ method: "evm_mine", params: [] });
        } finally {
          await provider.request({ method: "evm_setAutomine", params: [true] });
        }
        const mA = await ethers.provider.getTransactionReceipt(islemA.hash);
        const mB = await ethers.provider.getTransactionReceipt(islemB.hash);
        expect(mA.blockNumber).to.equal(mB.blockNumber);
        const t = await platform.kesinTutanak(1, 1);
        sonuclar[etiket] = Number(t.oylar[0]) === A[0] ? "A" : "B";
        expect([mA.status, mB.status].sort()).to.deep.equal([0, 1]); // biri kesinleştirir, öteki geri çevrilir

        yaz(`${etiket}: aynı blokta A sırası ${mA.index}, durum ${mA.status} · B sırası ${mB.index}, durum ${mB.status} → ${sonuclar[etiket]} kesinleşti`);
      }
      expect(sonuclar).to.deep.equal({ "A yüksek ücret": "A", "B yüksek ücret": "B" });
    });

    it("kesinleştikten sonra diğer üyeler itiraz giremez; uyuşmazlığın izi kayıtta kalır", async function () {
      const { platform, kurul } = await sayimda({ uye: 4, esik: 2 });
      const g = ikiyeIki(kurul);
      await sirayla(platform, [g[0], g[1], g[2]]);
      await expect(platform.connect(kurul[3]).tutanakGir(1, 1, B, GECERSIZ, BELGE_YOK)).to.be.revertedWithCustomError(
        platform,
        "TutanakZatenKesin",
      );
      await expect(platform.connect(kurul[0]).tutanakGir(1, 1, B, GECERSIZ, BELGE_YOK)).to.be.revertedWithCustomError(
        platform,
        "TutanakZatenKesin",
      ); // A giren üye de artık düzeltemez
      const d = await platform.tutanakDurumu(1, 1);
      expect(d.kesin).to.equal(true);
      expect(d.uyusmazlik).to.equal(true);
      expect(d.girenUye).to.equal(3n);
      expect(d.enCokOnay).to.equal(2n);
      expect(await platform.uyeTutanakOzeti(1, 1, kurul[3].address)).to.equal(ethers.ZeroHash);
      const notlar = await platform.queryFilter(platform.filters.TutanakUyusmazligi());
      expect(notlar.length).to.equal(2); // 2. ve 3. üyenin girişinde

      yaz(`A kesinleşti; durum: giren üye ${d.girenUye}, en çok onay ${d.enCokOnay}, uyuşmazlık ${d.uyusmazlik ? "evet" : "hayır"}`);
      yaz(`TutanakUyusmazligi olayı: ${notlar.length} · 4. üyenin tutanağı sözleşmede yok (özet = 0)`);
    });

    it("karşılaştırma: eşik üç olursa 2–2 bölünmede 24 sıralamanın hiçbirinde tutanak kesinleşmez", async function () {
      const { platform, kurul } = await sayimda({ uye: 4, esik: 3 });
      const g = ikiyeIki(kurul);
      const basi = await networkHelpers.takeSnapshot();
      let kesinlesen = 0;
      for (const sira of siralamalar(g)) {
        await basi.restore();
        const { kesin, reddedilen } = await sirayla(platform, sira);
        if (kesin) kesinlesen += 1;
        expect(reddedilen).to.deep.equal([]);
      }
      expect(kesinlesen).to.equal(0);
      expect((await platform.tutanakDurumu(1, 1)).uyusmazlik).to.equal(true);
      // Bir üye sayımını düzeltince üç üye birleşir ve tutanak kesinleşir
      const { kesin } = await sirayla(platform, [{ ...g[1], oylar: A }]);
      expect(kesin).to.equal("A");

      yaz("kurul 4 üye, onay eşiği 3, aynı 2–2 bölünme: 24 sıralamada kesinleşen 0, uyuşmazlık açık kaldı");
      yaz("2. üye girişini A olarak düzeltince 3 onayla A kesinleşti");
    });

    it("sözleşmenin izin verdiği 15 kurul/eşik ikilisinden yalnızca 2 × eşik ≤ üye olanlarda sonuç sıraya bağlıdır", async function () {
      const tablo = [];
      for (let uye = 1; uye <= 5; uye++) {
        for (let esik = 1; esik <= uye; esik++) {
          const { platform, kurul } = await sayimda({ uye, esik });
          const basi = await networkHelpers.takeSnapshot();
          let siraBelirledi = false;
          // Üyeler sözleşmede eşittir; bu yüzden yalnızca grup büyüklükleri denenir:
          // ilk k üye A, kalanlar B girer. Her bölünme iki uç sırayla gönderilir.
          for (let k = 0; k <= uye; k++) {
            const a = kurul.slice(0, k).map((x) => ({ uye: x, oylar: A }));
            const b = kurul.slice(k).map((x) => ({ uye: x, oylar: B }));
            await basi.restore();
            const onceA = (await sirayla(platform, [...a, ...b])).kesin;
            await basi.restore();
            const onceB = (await sirayla(platform, [...b, ...a])).kesin;
            if (onceA !== onceB) siraBelirledi = true;
          }
          expect(siraBelirledi, `üye ${uye}, eşik ${esik}`).to.equal(2 * esik <= uye);
          tablo.push({ uye, esik, siraBelirledi });
        }
      }
      expect(tablo.length).to.equal(15);
      expect(tablo.filter((x) => x.siraBelirledi).map((x) => [x.uye, x.esik])).to.deep.equal([
        [2, 1], [3, 1], [4, 1], [4, 2], [5, 1], [5, 2],
      ]);

      yaz("üye | eşik | sonuç işlem sırasına bağlı mı?");
      for (const x of tablo) yaz(`${x.uye}   | ${x.esik}    | ${x.siraBelirledi ? "EVET" : "hayır"}`);
    });
  });
});
