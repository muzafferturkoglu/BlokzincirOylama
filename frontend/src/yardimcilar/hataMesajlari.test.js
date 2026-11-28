// Türkçe hata mesajları: sözleşmenin her hatasının karşılığı olmalı; cüzdan reddi ve site açıklamaları doğru gösterilmeli.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Interface } from "ethers";
import { bilgiHatasi, hataMesaji } from "./hataMesajlari.js";

const ABI_DOSYASI = fileURLToPath(new URL("../../../blockchain/artifacts/contracts/OylamaPlatformu.sol/OylamaPlatformu.json", import.meta.url));
const abiVar = existsSync(ABI_DOSYASI);

describe("Cüzdan ve site hataları", () => {
  it("cüzdanda reddetme (4001 / ACTION_REJECTED) anlaşılır mesaj verir", () => {
    expect(hataMesaji({ code: 4001 })).toContain("reddettiniz");
    expect(hataMesaji({ code: "ACTION_REJECTED" })).toContain("reddettiniz");
  });
  it("sitenin kendi açıklamaları önek eklenmeden gösterilir", () => {
    expect(hataMesaji(bilgiHatasi("Başlangıca az kaldı."))).toBe("Başlangıca az kaldı.");
  });
  it("bilinmeyen hata ayrıntısıyla birlikte gösterilir", () => {
    expect(hataMesaji(new Error("tuhaf bir şey"))).toContain("tuhaf bir şey");
  });
});

describe.skipIf(!abiVar)("Sözleşme hataları (derlenmiş sözleşmeden)", () => {
  const abi = abiVar ? JSON.parse(readFileSync(ABI_DOSYASI, "utf8")).abi : [];
  const arayuz = new Interface(abi);
  const hatalar = abi.filter((x) => x.type === "error").map((x) => x.name);

  it("sözleşmedeki her hatanın Türkçe karşılığı var", () => {
    expect(hatalar.length).toBeGreaterThan(30);
    for (const ad of hatalar) {
      const veri = arayuz.encodeErrorResult(ad, []);
      const mesaj = hataMesaji({ data: veri }, arayuz);
      expect(mesaj, ad).not.toContain("İşlem başarısız oldu");
    }
  });
});
