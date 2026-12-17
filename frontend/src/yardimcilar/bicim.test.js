// Ekranda gösterim biçimleri: oylama aralığı (zamanAraligi)
import { describe, expect, it } from "vitest";
import { tarihSaat, zamanAraligi } from "./bicim.js";

// Yerel saatle 17 Aralık 2026, 20:48:00
const BAS = Math.floor(new Date(2026, 11, 17, 20, 48, 0).getTime() / 1000);

describe("Oylama aralığı", () => {
  it("bir dakikadan kısa oylama saniyeyle yazılır (20:48 → 20:48 görünmez)", () => {
    expect(zamanAraligi(BAS, BAS + 15)).toBe(`${tarihSaat(BAS)} · 15 saniye`);
    // dakika sınırını geçse bile (20:48:50 → 20:49:05)
    expect(zamanAraligi(BAS + 50, BAS + 65)).toBe(`${tarihSaat(BAS + 50)} · 15 saniye`);
  });
  it("aynı gün içinde bitişte yalnızca saat yazılır", () => {
    const metin = zamanAraligi(BAS, BAS + 3600);
    expect(metin).toBe(`${tarihSaat(BAS)} → 21:48`);
  });
  it("farklı günlerde iki tarih de tam yazılır", () => {
    expect(zamanAraligi(BAS, BAS + 86400)).toBe(`${tarihSaat(BAS)} → ${tarihSaat(BAS + 86400)}`);
  });
});
