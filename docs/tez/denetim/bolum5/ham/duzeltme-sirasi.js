// Soru: Eşik çoğunluk olsa bile (3 üye, eşik 2) üye girişini DÜZELTİRSE kesinleşen sonuç işlem sırasına bağlı olur mu?
import { network } from "hardhat";
const { ethers, networkHelpers } = await network.getOrCreate(); const { time } = networkHelpers; const h = await ethers.getSigners(); const A = [12, 10], B = [10, 12];
async function dene(uye, esik, adimlar) {
  const p = await ethers.deployContract("SandikPlatformu"); const b = (await time.latest()) + 86400;
  await p.sandikliSecimOlustur("D", b, b + 3600, 86400, esik); await p.sandikEkle(1, "S", 30, h.slice(1, uye + 1).map((x) => x.address)); await p.pusulaEkle(1, "P", 0, ["Ayşe", "Mehmet"], []); await time.increaseTo(b + 3600);
  const iz = []; for (const [u, d] of adimlar) { try { await (await p.connect(h[u]).tutanakGir(1, 1, d === "A" ? A : B, 0, ethers.ZeroHash)).wait(); iz.push(`${u}:${d}`); } catch (e) { iz.push(`${u}:${d}=RED(${String(e.message).match(/custom error '(\w+)/)?.[1]})`); } }
  const k = await p.kesinTutanak(1, 1); return `${iz.join(" → ")}  ⇒  ${k.kesin ? (Number(k.oylar[0]) === 12 ? "A" : "B") + " kesinleşti" : "kesinleşmedi"}`;
}
console.log("3 üye, eşik 2. Aynı dört giriş: üye 1 A, üye 2 B, üye 3 B, üye 2 düzeltme A");
console.log(await dene(3, 2, [[1, "A"], [2, "B"], [3, "B"], [2, "A"]])); console.log(await dene(3, 2, [[1, "A"], [2, "B"], [2, "A"], [3, "B"]]));
console.log("4 üye, eşik 3. Aynı altı giriş: 1 A, 2 A, 3 B, 4 B, sonra 3 düzeltme A, 2 düzeltme B");
console.log(await dene(4, 3, [[1, "A"], [2, "A"], [3, "B"], [4, "B"], [3, "A"], [2, "B"]])); console.log(await dene(4, 3, [[1, "A"], [2, "A"], [3, "B"], [4, "B"], [2, "B"], [3, "A"]]));
