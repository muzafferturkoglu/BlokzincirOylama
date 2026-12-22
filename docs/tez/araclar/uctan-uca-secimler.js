// TEZ ARAŞTIRMA BETİĞİ (projenin parçası değildir): üç yöntemle BAŞTAN SONA seçim kurulur, her işlemin makbuzundaki gasUsed değeri toplanır.
// Çalıştırma: geçici bir kopyada blockchain/scripts/ içine konur →  NLER=100,500 YONTEM=acik npx hardhat run scripts/uctan-uca-secimler.js
// Aynı koşul: 1 pusula, 5 seçenek, 1 bölge ya da 1 sandık, N seçmen, oylar seçeneklere eşit dağılır. Her seçim yeni yüklenmiş sözleşmede.
import { network } from "hardhat";
const { ethers, networkHelpers } = await network.getOrCreate(); const { time } = networkHelpers;
const GUN = 86400, SEC = ["Aday 1", "Aday 2", "Aday 3", "Aday 4", "Aday 5"], PARCA = 500; const h = await ethers.getSigners();
const NLER = (process.env.NLER ?? "100,500").split(",").map(Number), YONTEM = process.env.YONTEM ?? "acik,zarf,sandik";
const adresler = (n) => Array.from({ length: n }, (_, i) => ethers.getAddress(ethers.dataSlice(ethers.id(`denetim-${i}`), 0, 20)));
const imzaci = async (a) => { await networkHelpers.impersonateAccount(a); await networkHelpers.setBalance(a, 10n ** 20n); return ethers.getSigner(a); };
const g = async (p) => Number((await (await p).wait()).gasUsed);
async function acikZarf(N, gizli) {
  const r = {}; const f = await ethers.getContractFactory("OylamaPlatformu"); const p = await f.deploy(); r.yukleme = Number((await p.deploymentTransaction().wait()).gasUsed);
  const bas = (await time.latest()) + 30 * GUN, bit = bas + GUN;
  r.secim = await g(gizli ? p.gizliSecimOlustur("Denetim seçimi", bas, bit, GUN) : p.secimOlustur("Denetim seçimi", bas, bit));
  r.bolge = await g(p.bolgeEkle(1, "Bölge 1")); r.pusula = await g(p.pusulaEkle(1, "Başkanlık", 0, SEC, []));
  const A = adresler(N); r.liste = await g(p.secmenListesiBaslat(1, N)); r.listeIslem = 1;
  for (let i = 0; i < N; i += PARCA) { r.liste += await g(p.secmenleriYayinla(1, A.slice(i, i + PARCA))); r.listeIslem++; }
  await time.increaseTo(bas); const I = []; for (const a of A) I.push(await imzaci(a));
  const sif = A.map((a) => ethers.id("s" + a)); r.oy = 0; r.oyEnAz = Infinity; r.oyEnCok = 0; r.ac = 0;
  for (let i = 0; i < N; i++) { const c = p.connect(I[i]); const x = await g(gizli ? c.zarfAt(1, await p.zarfKodu(1, A[i], i % 5, sif[i])) : c.oyVer(1, i % 5)); r.oy += x; r.oyEnAz = Math.min(r.oyEnAz, x); r.oyEnCok = Math.max(r.oyEnCok, x); }
  if (gizli) { await time.increaseTo(bit); for (let i = 0; i < N; i++) r.ac += await g(p.connect(I[i]).zarfAc(1, A[i], i % 5, sif[i])); }
  const s = (await p.oySonuclari(1)).map(Number); if (s.reduce((a, b) => a + b, 0) !== N) throw new Error("sayım tutmadı");
  r.islemSecmen = gizli ? 2 : 1; r.kurulum = r.secim + r.bolge + r.pusula; r.toplam = r.kurulum + r.liste + r.oy + r.ac; return r;
}
async function sandik(N, kutu, uye = 3, esik = 2) {
  const r = {}; const f = await ethers.getContractFactory("SandikPlatformu"); const p = await f.deploy(); r.yukleme = Number((await p.deploymentTransaction().wait()).gasUsed);
  const bas = (await time.latest()) + 30 * GUN, bit = bas + GUN;
  r.secim = await g(p.sandikliSecimOlustur("Denetim seçimi", bas, bit, GUN, esik)); r.sandikEkle = 0; const K = h.slice(1, 1 + uye);
  const pay = Array.from({ length: kutu }, (_, k) => Math.floor(N / kutu) + (k < N % kutu ? 1 : 0));
  for (let k = 0; k < kutu; k++) r.sandikEkle += await g(p.sandikEkle(1, `Sandık ${k + 1}`, pay[k], K.map((x) => x.address)));
  r.pusula = await g(p.pusulaEkle(1, "Başkanlık", 0, SEC, [])); await time.increaseTo(bit); r.tutanak = 0; r.tutanakIslem = 0;
  for (let k = 0; k < kutu; k++) { const o = Array.from({ length: 5 }, (_, i) => Math.floor(pay[k] / 5) + (i < pay[k] % 5 ? 1 : 0)); for (let u = 0; u < esik; u++) { r.tutanak += await g(p.connect(K[u]).tutanakGir(1, k + 1, o, 0, ethers.ZeroHash)); r.tutanakIslem++; } }
  if (Number(await p.toplamGecerliOy(1)) !== N) throw new Error("tutanak kesinleşmedi");
  r.kurulum = r.secim + r.pusula; r.toplam = r.kurulum + r.sandikEkle + r.tutanak; return r;
}
const out = {};
for (const N of NLER) {
  if (YONTEM.includes("acik")) out[`acik-${N}`] = await acikZarf(N, false);
  if (YONTEM.includes("zarf")) out[`zarf-${N}`] = await acikZarf(N, true);
  if (YONTEM.includes("sandik")) for (const k of [1, 2, 5]) out[`sandik-${N}-${k}kutu`] = await sandik(N, k);
}
console.log("JSON " + JSON.stringify(out));
