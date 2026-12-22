// Soru: Görevli listeyi eksik bırakırsa ve başlangıç gelirse seçim kurtarılabilir mi?
import { network } from "hardhat"; const { ethers, networkHelpers } = await network.getOrCreate(); const { time } = networkHelpers; const h = await ethers.getSigners();
const p = await ethers.deployContract("OylamaPlatformu"); const b = (await time.latest()) + 86400;
await p.secimOlustur("K", b, b + 86400); await p.bolgeEkle(1, "A"); await p.bolgeEkle(1, "B"); await p.bolgeGorevlisiAta(2, h[2].address); await p.pusulaEkle(1, "P", 0, ["x", "y"], []);
await p.secmenListesiBaslat(1, 1); await p.secmenleriYayinla(1, [h[5].address]); await p.connect(h[2]).secmenListesiBaslat(2, 5); await time.increaseTo(b);
const dene = async (ad, f) => { try { await (await f()).wait(); console.log(ad, "→ kabul"); } catch (e) { console.log(ad, "→ RED", String(e.message).match(/custom error '(\w+)/)?.[1]); } };
await dene("A bölgesinin kayıtlı seçmeni oy verir", () => p.connect(h[5]).oyVer(1, 0)); await dene("Yönetici eksik listeyi tamamlar", () => p.secmenleriYayinla(2, [h[6].address])); await dene("Yönetici saatleri ileri alır", () => p.secimSaatleriniGuncelle(1, b + 9e5, b + 9.9e5)); await dene("Yönetici seçimi iptal eder", () => p.secimiIptalEt(1));
