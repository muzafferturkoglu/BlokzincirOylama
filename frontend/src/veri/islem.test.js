// İşlem bekleme: zaman aşımında işlem "başarısız" sayılmamalı, gerçek durumu zincirden okunmalı.
import { beforeEach, describe, expect, it, vi } from "vitest";

const zincir = { makbuz: null, islem: null };
vi.mock("./zincir.js", () => ({
  baglan: async () => ({
    saglayici: {
      getTransactionReceipt: async () => zincir.makbuz,
      getTransaction: async () => zincir.islem,
    },
  }),
}));
vi.mock("./cuzdan.js", () => ({ cuzdanlaCalistir: vi.fn() }));

const { onayBekle, IslemBeklemede } = await import("./islem.js");
const { hataMesaji } = await import("../yardimcilar/hataMesajlari.js");

const zamanAsimi = () => Object.assign(new Error("wait for transaction timeout"), { code: "TIMEOUT" });
const islem = (wait) => ({ hash: "0x" + "ab".repeat(32), wait });

describe("onayBekle", () => {
  beforeEach(() => {
    zincir.makbuz = null;
    zincir.islem = null;
  });

  it("işlem süre içinde onaylanırsa makbuzu döner", async () => {
    const makbuz = { status: 1, blockNumber: 7 };
    await expect(onayBekle(islem(async () => makbuz))).resolves.toBe(makbuz);
  });

  it("süre dolup işlem aslında bloğa girmişse makbuzu döner (başarısız demez)", async () => {
    zincir.makbuz = { status: 1, blockNumber: 9 };
    await expect(onayBekle(islem(async () => Promise.reject(zamanAsimi())))).resolves.toEqual({ status: 1, blockNumber: 9 });
  });

  it("süre dolup işlem geri çevrilmişse açık bir hata verir", async () => {
    zincir.makbuz = { status: 0, blockNumber: 9 };
    const hata = await onayBekle(islem(async () => Promise.reject(zamanAsimi()))).catch((e) => e);
    expect(hata.geriCevrildi).toBe(true);
    expect(hataMesaji(hata)).toContain("geri çevrildi");
  });

  it("süre dolup işlem hâlâ bekliyorsa IslemBeklemede fırlatır; mesaj 'başarısız' demez", async () => {
    zincir.islem = { hash: "x" };
    const hata = await onayBekle(islem(async () => Promise.reject(zamanAsimi()))).catch((e) => e);
    expect(hata).toBeInstanceOf(IslemBeklemede);
    expect(hata.agda).toBe(true);
    const mesaj = hataMesaji(hata);
    expect(mesaj).toContain("başarısız olduğu anlamına gelmez");
    expect(mesaj).toContain(hata.islemKodu);
  });

  it("düğüm işlemi hiç görmüyorsa yine 'bilinmiyor' der, başarısız demez", async () => {
    const hata = await onayBekle(islem(async () => Promise.reject(zamanAsimi()))).catch((e) => e);
    expect(hata.agda).toBe(false);
    expect(hataMesaji(hata)).toContain("henüz bilinmiyor");
  });

  it("zaman aşımı dışındaki hatalar olduğu gibi iletilir", async () => {
    const red = Object.assign(new Error("reverted"), { code: "CALL_EXCEPTION" });
    await expect(onayBekle(islem(async () => Promise.reject(red)))).rejects.toBe(red);
  });
});
