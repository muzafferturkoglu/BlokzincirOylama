import { describe, expect, it } from "vitest";
import { ayniSecenek, baytUzunlugu, pusulaKurallari, secimFormunuDogrula, tarihHatasi, uzunlukHatasi } from "./dogrulama.js";
import { sadeMetin } from "./bicim.js";

const SIMDI = 1_800_000_000;
const gecerliForm = () => ({
  ad: "Genel Kurul",
  baslangic: SIMDI + 3600,
  bitis: SIMDI + 7200,
  bolgeler: ["Genel"],
  pusulalar: [{ baslik: "Başkan", secenekler: ["Ali", "Ayşe"] }],
});

describe("sadeMetin (Türkçe harf ve büyük/küçük harf farkı)", () => {
  it("ISTANBUL, istanbul ve İstanbul aynı sayılır", () => {
    expect(sadeMetin("ISTANBUL")).toBe(sadeMetin("İstanbul"));
    expect(sadeMetin("istanbul")).toBe(sadeMetin("İstanbul"));
  });
  it("ş/ğ/ü/ö/ç farkını ve fazla boşlukları yok sayar", () => {
    expect(sadeMetin("  Çınar   Apartmanı ")).toBe("cinar apartmani");
    expect(sadeMetin("ŞÜĞÖ")).toBe("sugo");
  });
});

describe("Seçim formu kuralları", () => {
  it("geçerli form hata vermez", () => {
    expect(secimFormunuDogrula(gecerliForm(), SIMDI)).toEqual([]);
  });
  it("boş ad, geçmiş başlangıç ve ters saatleri yakalar", () => {
    const f = { ...gecerliForm(), ad: " ", baslangic: SIMDI - 1, bitis: SIMDI - 2 };
    const h = secimFormunuDogrula(f, SIMDI).join("\n");
    expect(h).toContain("Seçimin adı boş olamaz");
    expect(h).toContain("Başlangıç zamanı gelecekte olmalı");
  });
  it("seçilmemiş ve geçersiz (5 haneli yıl) tarihleri yakalar", () => {
    expect(tarihHatasi(0, "Bitiş")).toContain("seçilmeli");
    expect(tarihHatasi(NaN, "Bitiş")).toContain("geçerli bir tarih değil");
    expect(tarihHatasi(Date.UTC(10000, 0, 2) / 1000, "Bitiş")).toContain("geçerli bir tarih değil");
    expect(tarihHatasi(Date.UTC(2030, 0, 1) / 1000, "Bitiş")).toBeNull();
  });
  it("zarf açma süresi 1 saat – 30 gün aralığında olmalı", () => {
    expect(secimFormunuDogrula({ ...gecerliForm(), acmaSaat: 24 }, SIMDI)).toEqual([]);
    expect(secimFormunuDogrula({ ...gecerliForm(), acmaSaat: 0 }, SIMDI).join()).toContain("Zarf açma süresi");
    expect(secimFormunuDogrula({ ...gecerliForm(), acmaSaat: 721 }, SIMDI).join()).toContain("Zarf açma süresi");
  });
  it("bölge ve pusula sayısı en fazla 100", () => {
    const f = { ...gecerliForm(), bolgeler: Array.from({ length: 101 }, (_, i) => `B${i}`) };
    expect(secimFormunuDogrula(f, SIMDI).join()).toContain("en fazla 100 bölge");
    const p = { ...gecerliForm(), pusulalar: Array.from({ length: 101 }, (_, i) => ({ baslik: `P${i}`, secenekler: ["A", "B"] })) };
    expect(secimFormunuDogrula(p, SIMDI).join()).toContain("en fazla 100 pusula");
  });
});

describe("Metin uzunluğu (sözleşmeyle aynı: UTF-8 bayt)", () => {
  it("Türkçe harfler 2 bayt sayılır", () => {
    expect(baytUzunlugu("ş")).toBe(2);
    expect(uzunlukHatasi("ş".repeat(100), "Ad")).toBeNull();
    expect(uzunlukHatasi("ş".repeat(101), "Ad")).toContain("202");
  });
});

describe("Aynı seçenek", () => {
  it("'Evet'/'evet' ve 'İSTANBUL'/'istanbul' aynı sayılır", () => {
    expect(ayniSecenek(["Evet", "Hayır", "evet"])).toEqual({ ilk: "Evet", ikinci: "evet" });
    expect(ayniSecenek(["İSTANBUL", "istanbul"])).not.toBeNull();
    expect(ayniSecenek(["Ali", "Ayşe", "Can"])).toBeNull();
  });
  it("pusula kuralları seçenek sayısını ve tekrarı birlikte bildirir", () => {
    expect(pusulaKurallari("Soru", ["Evet"], "P").join()).toContain("2 ile 50 arasında");
    expect(pusulaKurallari("Soru", ["Evet", "EVET"], "P").join()).toContain("aynı seçenek sayılır");
    expect(pusulaKurallari("", ["A", "B"], "P").join()).toContain("başlık boş olamaz");
  });
});
