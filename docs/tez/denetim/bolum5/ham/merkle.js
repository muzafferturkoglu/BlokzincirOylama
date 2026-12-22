// Bağımsız denetim: aynı seçim iki sürümde (0.2.0 Merkle, 0.3.1 kayıt) kurulur; N seçmen 3 pusulada oy verir. Yalnızca gasUsed toplanır.
import { network } from "hardhat"; import { StandardMerkleTree } from "@openzeppelin/merkle-tree";
const { ethers, networkHelpers } = await network.getOrCreate(); const { time } = networkHelpers;
const g = async (p) => Number((await (await p).wait()).gasUsed); const out = {};
for (const N of (process.env.NLER ?? "10,100,1000").split(",").map(Number)) {
  const p = await ethers.deployContract("OylamaPlatformu"); const eski = (await p.SURUM()) === "0.2.0"; const bas = (await time.latest()) + 30 * 86400;
  await (await p.secimOlustur("Denetim", bas, bas + 86400)).wait(); await (await p.bolgeEkle(1, "B")).wait(); for (let i = 0; i < 3; i++) await (await p.pusulaEkle(1, `P${i}`, 0, ["1", "2", "3", "4", "5"], [])).wait();
  const A = Array.from({ length: N }, (_, i) => ethers.getAddress(ethers.dataSlice(ethers.id(`denetim-${i}`), 0, 20))); const agac = StandardMerkleTree.of(A.map((a) => [a]), ["address"]);
  let liste = await g(eski ? p.secmenListesiBaslat(1, agac.root, N) : p.secmenListesiBaslat(1, N)); const parcalar = [];
  for (let i = 0; i < N; i += 500) { const x = await g(p.secmenleriYayinla(1, A.slice(i, i + 500))); parcalar.push(x); liste += x; }
  await time.increaseTo(bas); const pus = []; let son = 0;
  for (let q = 1; q <= 3; q++) { let t = 0; for (let i = 0; i < N; i++) { await networkHelpers.impersonateAccount(A[i]); if (q === 1) await networkHelpers.setBalance(A[i], 10n ** 20n); const c = p.connect(await ethers.getSigner(A[i])); son = await g(eski ? c.oyVer(q, 1, i % 5, agac.getProof([A[i]])) : c.oyVer(q, i % 5)); t += son; } pus.push(t); }
  out[N] = { surum: await p.SURUM(), liste, parcalar, pus, ortalama: pus[0] / N, sonOy: son, kanitAdimi: agac.getProof([A[0]]).length };
}
console.log("JSON " + JSON.stringify(out));
