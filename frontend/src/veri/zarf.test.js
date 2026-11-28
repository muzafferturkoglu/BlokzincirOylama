// Kapalı zarf: açma kodu ve zarf hesabı (tarayıcı tarafı).
import { describe, expect, it } from "vitest";
import { AbiCoder, keccak256 } from "ethers";
import { acmaKodunuCoz, acmaKoduYap, zarfHazirla, zarfHesapla } from "./zarf.js";

const SECMEN = "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720";

describe("Açma kodu", () => {
  it("hazırlanan zarfın açma kodu çözülünce aynı bilgiler ve aynı zarf çıkar", () => {
    const z = zarfHazirla(8, SECMEN, 1);
    const c = acmaKodunuCoz(z.acmaKodu);
    expect(c).toMatchObject({ pusulaId: 8, secmen: SECMEN, secenekNo: 1 });
    expect(zarfHesapla(c.pusulaId, c.secmen, c.secenekNo, c.sifre)).toBe(z.zarf);
  });

  it("her zarfın gizli şifresi farklıdır (aynı seçim iki kez aynı zarfı üretmez)", () => {
    expect(zarfHazirla(8, SECMEN, 1).zarf).not.toBe(zarfHazirla(8, SECMEN, 1).zarf);
  });

  it("zarf, sözleşmedeki zarfKodu ile aynı şekilde kodlanır: keccak256(abi.encode(pusula, seçmen, seçenek, şifre))", () => {
    const sifre = "0x" + "11".repeat(32);
    const beklenen = keccak256(AbiCoder.defaultAbiCoder().encode(["uint256", "address", "uint256", "bytes32"], [3, SECMEN, 2, sifre]));
    expect(zarfHesapla(3, SECMEN, 2, sifre)).toBe(beklenen);
  });

  it("biçimi bozuk kodlar reddedilir", () => {
    const iyi = acmaKoduYap({ pusulaId: 1, secmen: SECMEN, secenekNo: 0, sifre: "0x" + "22".repeat(32) });
    expect(acmaKodunuCoz(iyi)).not.toBeNull();
    expect(acmaKodunuCoz("")).toBeNull();
    expect(acmaKodunuCoz(iyi.replace("AS1", "AS2"))).toBeNull();
    expect(acmaKodunuCoz(iyi.slice(0, -2))).toBeNull(); // eksik şifre
    expect(acmaKodunuCoz(iyi.replace(SECMEN, "0x123"))).toBeNull(); // geçersiz adres
  });
});
