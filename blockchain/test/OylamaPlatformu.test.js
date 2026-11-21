// OylamaPlatformu sözleşmesinin testleri
// Her test, sahte blokzincire sözleşmeyi yeniden yükler ve bir davranışı kontrol eder.

import { expect } from "chai";
import { network } from "hardhat";

// Hardhat'in sahte blokzincirine bağlan
const { ethers } = await network.getOrCreate();

describe("OylamaPlatformu", function () {
  it("yüklenebilmeli ve sürümünü göstermeli", async function () {
    // Sözleşmeyi sahte blokzincire yükle
    const platform = await ethers.deployContract("OylamaPlatformu");

    // Sürüm bilgisini oku ve doğru mu diye kontrol et
    expect(await platform.SURUM()).to.equal("0.1.0");
  });
});
