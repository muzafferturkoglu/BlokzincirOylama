// Sandık yöntemi: aşama, özet sayılar ve "Sayımı kendin yap" hesabı (tarayıcı tarafı).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { AbiCoder, Interface, keccak256 } from "ethers";
import {
  BOS_OZET,
  SANDIK_HATALARI,
  gecerliSecimNo,
  reddedildiMi,
  sandikHataMesaji,
  sandikAsamasi,
  sandikOzetleri,
  sonGirisler,
  tutanakOzeti,
  tutanakSayilari,
  tutanaklariYenidenSay,
} from "./sandik.js";

const U1 = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const U2 = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
const U3 = "0x90F79bf6EB2c4f870365E785982E1f101E93b906";

/** Zincirdeki "TutanakGirildi" kaydının sade hâli (özet sayılardan hesaplanır). */
let sira = 0;
const giris = (pusulaId, sandikId, uye, oylar, gecersiz = 0, belgeOzeti = BOS_OZET) => ({
  pusulaId,
  sandikId,
  uye,
  oylar,
  gecersiz,
  belgeOzeti,
  ozet: tutanakOzeti(oylar, gecersiz, belgeOzeti),
  blok: ++sira,
  sira: 0,
  zaman: 1000 + sira,
});

/** Üç sandıklı, tek pusulalı (3 aday) örnek seçim; sözleşmenin açıkladığı sayılar parametreyle verilir. */
function ornekSecim({ asama = "sayim", sonuclar = [20, 20, 13], gecersiz = 1, kesinSandik = 2, kesinler = [1, 2] } = {}) {
  const tutanaklar = {
    1: { kesin: kesinler.includes(1), girenUye: 2, enCokOnay: 2, uyusmazlik: false, oylar: [12, 9, 6], gecersiz: 1 },
    2: { kesin: kesinler.includes(2), girenUye: 2, enCokOnay: 2, uyusmazlik: false, oylar: [8, 11, 7], gecersiz: 0 },
    3: { kesin: kesinler.includes(3), girenUye: 2, enCokOnay: 1, uyusmazlik: true },
  };
  return {
    asama,
    onayEsigi: 2,
    sandiklar: [
      { id: 1, ad: "9-A", kayitliSecmen: 30, kurul: [U1, U2, U3] },
      { id: 2, ad: "9-B", kayitliSecmen: 28, kurul: [U1, U2, U3] },
      { id: 3, ad: "10-A", kayitliSecmen: 32, kurul: [U1, U2, U3] },
    ],
    pusulalar: [
      {
        id: 1,
        secenekler: ["Ayşe", "Mehmet", "Zeynep"],
        gecerliSandiklar: [1, 2, 3],
        sonuclar,
        gecersiz,
        kesinSandik,
        tutanaklar,
      },
    ],
  };
}

/** Örnek seçimin zincirdeki tutanak girişleri. */
function ornekGirisler() {
  return {
    // 9-A: iki üye aynı → kesin
    "1-1": [giris(1, 1, U1, [12, 9, 6], 1), giris(1, 1, U2, [12, 9, 6], 1)],
    // 9-B: U1 önce yanlış girer, sonra düzeltir; U2 aynı sayıları girince kesin
    "1-2": [giris(1, 2, U1, [8, 12, 7]), giris(1, 2, U1, [8, 11, 7]), giris(1, 2, U2, [8, 11, 7])],
    // 10-A: iki üye farklı → uyuşmazlık, kesin değil
    "1-3": [giris(1, 3, U1, [10, 14, 6], 2), giris(1, 3, U2, [10, 13, 6], 2)],
  };
}

describe("Aşama", () => {
  const s = { iptal: false, baslangic: 100, bitis: 200, sayimBitis: 300 };
  it("zamana göre hazırlık → oylama → sayım → bitti", () => {
    expect(sandikAsamasi(s, 50)).toBe("hazirlik");
    expect(sandikAsamasi(s, 100)).toBe("oylama");
    expect(sandikAsamasi(s, 200)).toBe("sayim");
    expect(sandikAsamasi(s, 299)).toBe("sayim");
    expect(sandikAsamasi(s, 300)).toBe("bitti");
  });
  it("iptal edilen seçim her zaman iptal", () => {
    expect(sandikAsamasi({ ...s, iptal: true }, 250)).toBe("iptal");
  });
});

describe("Özet sayılar", () => {
  it("kesin ve uyuşmazlık sayılır; sayım sürerken kesinleşmeyen yoktur", () => {
    expect(tutanakSayilari(ornekSecim())).toEqual({ toplam: 3, kesin: 2, uyusmazlik: 1, kesinlesmedi: 0 });
  });
  it("sayım süresi dolunca kesinleşmeyen tutanaklar 'kesinleşmedi' sayılır", () => {
    expect(tutanakSayilari(ornekSecim({ asama: "bitti" })).kesinlesmedi).toBe(1);
  });
  it("sandık özeti: tamam, uyuşmazlık ve kullanılan oy", () => {
    const [a, , c] = sandikOzetleri(ornekSecim());
    expect(a).toMatchObject({ tamam: true, uyusmazlik: false, kullanilan: 28 });
    expect(c).toMatchObject({ tamam: false, uyusmazlik: true, kullanilan: 0 });
  });
  it("her üyenin yalnızca son girişi geçerlidir (adres büyük/küçük harf fark etmez)", () => {
    const g = [giris(1, 2, U1, [1, 1, 1]), giris(1, 2, U2, [2, 2, 2]), giris(1, 2, U1.toLowerCase(), [3, 3, 3])];
    const son = sonGirisler(g);
    expect(son).toHaveLength(2);
    expect(son.find((x) => x.uye.toLowerCase() === U1.toLowerCase()).oylar).toEqual([3, 3, 3]);
  });
});

describe("Sayımı kendin yap (tutanaklardan yeniden hesap)", () => {
  it("girişlerden kesin tutanakları ve sonucu kendisi bulur; sözleşmeyle aynıysa 'aynı' der", () => {
    const sonuc = tutanaklariYenidenSay(ornekSecim(), ornekGirisler());
    const p = sonuc.pusulalar[0];
    expect(p.oylar).toEqual([20, 20, 13]);
    expect(p.gecersiz).toBe(1);
    expect(p.kesinSandik).toBe(2);
    expect(p.sandiklar[3].kesin).toBe(false);
    expect(sonuc.girisSayisi).toBe(7);
    expect(sonuc.bozukOzet).toBe(0);
    expect(sonuc.hepsiAyni).toBe(true);
  });

  it("düzeltilen eski giriş onaydan düşer: tek üyenin iki farklı girişi tutanağı kesinleştirmez", () => {
    const secim = ornekSecim();
    const gruplar = { ...ornekGirisler(), "1-2": [giris(1, 2, U1, [8, 11, 7]), giris(1, 2, U1, [8, 12, 7]), giris(1, 2, U2, [8, 11, 7])] };
    const p = tutanaklariYenidenSay(secim, gruplar).pusulalar[0];
    expect(p.sandiklar[2].kesin).toBe(false);
  });

  it("sözleşmenin açıkladığı sayı farklıysa 'fark var' der", () => {
    const sonuc = tutanaklariYenidenSay(ornekSecim({ sonuclar: [20, 21, 13] }), ornekGirisler());
    expect(sonuc.pusulalar[0].ayni).toBe(false);
    expect(sonuc.hepsiAyni).toBe(false);
  });

  it("sözleşme bir sandığı kesin sayıp girişler bunu desteklemiyorsa 'fark var' der", () => {
    const sonuc = tutanaklariYenidenSay(ornekSecim({ kesinler: [1, 2, 3] }), ornekGirisler());
    expect(sonuc.hepsiAyni).toBe(false);
  });

  it("özeti girilen sayılarla tutmayan kayıt 'bozuk' sayılır ve hesaba katılmaz", () => {
    const gruplar = ornekGirisler();
    gruplar["1-1"][1] = { ...gruplar["1-1"][1], oylar: [99, 9, 6] }; // sayılar değiştirilmiş, özet eski
    const sonuc = tutanaklariYenidenSay(ornekSecim(), gruplar);
    expect(sonuc.bozukOzet).toBe(1);
    expect(sonuc.pusulalar[0].sandiklar[1].kesin).toBe(false);
    expect(sonuc.hepsiAyni).toBe(false);
  });

  it("tutanak özeti sözleşmedeki gibi kodlanır: keccak256(abi.encode(oylar, geçersiz, belgeÖzeti))", () => {
    const belge = "0x" + "ab".repeat(32);
    const beklenen = keccak256(AbiCoder.defaultAbiCoder().encode(["uint256[]", "uint256", "bytes32"], [[1, 2], 3, belge]));
    expect(tutanakOzeti([1, 2], 3, belge)).toBe(beklenen);
  });
});

describe("Adres çubuğundaki seçim numarası", () => {
  it("yalnızca 1, 2, 3 … geçerli; ötekiler 'böyle bir seçim yok' sayılır", () => {
    expect(gecerliSecimNo("1")).toBe(1);
    expect(gecerliSecimNo("42")).toBe(42);
    expect(gecerliSecimNo(7)).toBe(7);
    for (const kotu of ["abc", "0", "-1", "1.5", "1e3", "", " ", NaN, null, undefined, "99999999999999999999"])
      expect(gecerliSecimNo(kotu)).toBeNull();
  });
});

describe("Hata mesajları", () => {
  const arayuz = new Interface(["error AyniTutanakZatenGirildi()", "error SayimSuresiDoldu()"]);

  it("sözleşmedeki her hatanın Türkçe karşılığı var", () => {
    const kaynak = readFileSync(new URL("../../../blockchain/contracts/SandikPlatformu.sol", import.meta.url), "utf8");
    const adlar = [...kaynak.matchAll(/^\s*error (\w+)\(\);/gm)].map((m) => m[1]);
    expect(adlar.length).toBeGreaterThan(25);
    expect(adlar.filter((ad) => !SANDIK_HATALARI[ad])).toEqual([]);
  });

  it("cüzdanın döndürdüğü ham hata verisi sözleşmenin arayüzüyle çözülür", () => {
    const veri = arayuz.encodeErrorResult("AyniTutanakZatenGirildi", []);
    expect(sandikHataMesaji({ data: veri }, arayuz)).toBe("Bu sayıları zaten girdiniz.");
    expect(sandikHataMesaji({ info: { error: { data: { data: veri } } } }, arayuz)).toBe("Bu sayıları zaten girdiniz.");
  });

  it("veri yoksa hatanın adı metinden okunur", () => {
    const hata = new Error("VM Exception while processing transaction: reverted with custom error 'SayimSuresiDoldu()'");
    expect(sandikHataMesaji(hata)).toBe("Sayım süresi doldu; artık tutanak girilemez.");
  });

  it("cüzdanda reddetme tanınır", () => {
    expect(reddedildiMi({ code: 4001 })).toBe(true);
    expect(reddedildiMi({ code: "ACTION_REJECTED" })).toBe(true);
    expect(reddedildiMi({ info: { error: { code: 4001 } } })).toBe(true);
    expect(reddedildiMi({ code: -32603 })).toBe(false);
    expect(sandikHataMesaji({ code: 4001 })).toContain("reddettiniz");
  });
});
