// TEZ ARAŞTIRMA BETİĞİ (projenin parçası değildir; sözleşmeyi değiştirmez).
// Soru: SandikPlatformu'nda aynı girişler farklı sırayla gönderilince kesinleşen sonuç değişir mi? Üyeler girişini düzeltirse ne olur?
// Çalıştırma: betik geçici bir kopyada blockchain/scripts/ içine konur →  UYE=1,2,3,4 npx hardhat run scripts/esik-senaryolari.js
// Yöntem: her kurul/eşik ikilisi için olası BÜTÜN sıralamalar sözleşmeye gerçekten gönderilir (anlık görüntüyle geri dönülür).
//   S0: her üye bir kez girer (k üye A, kalanlar B).   S1: ayrıca bir üye önce B girer, sonra A diye düzeltir.
//   S2: ayrıca bir üye B'den A'ya, başka bir üye A'dan B'ye döner.   Üyeler sözleşmede eşit olduğundan aynı türden girişler ayrı sayılmaz.
//   A ile B'nin yeri değişince durum aynı olduğundan S1'de yalnızca B → A yönü çalıştırılır.
import { network } from "hardhat";
const { ethers, networkHelpers } = await network.getOrCreate(); const { time } = networkHelpers; const h = await ethers.getSigners();
const A = [60, 40], B = [40, 60], UYE = (process.env.UYE ?? "1,2,3,4").split(",").map(Number), SEN = (process.env.SEN ?? "S0,S1,S2").split(","), ESIK = (process.env.ESIK ?? "1,2,3,4,5").split(",").map(Number);
const cikti = []; let islem = 0;
const kur = async (uye, esik) => {
  const p = await ethers.deployContract("SandikPlatformu"); const b = (await time.latest()) + 86400;
  await p.sandikliSecimOlustur("S", b, b + 3600, 86400, esik); await p.sandikEkle(1, "S1", 100, h.slice(1, uye + 1).map((x) => x.address)); await p.pusulaEkle(1, "P", 0, ["x", "y"], []);
  await time.increaseTo(b + 3600); return p;
};
const durum = async (p) => { const d = await p.tutanakDurumu(1, 1); if (!d.kesin) return "-"; return Number((await p.oySonuclari(1))[0]) === A[0] ? "A" : "B"; };
const fak = (n) => (n < 2 ? 1 : n * fak(n - 1));
// Kalan girişlerin kaç farklı sırası var? (düzeltmede ilk giriş her zaman önce gelir)
const kalanSira = (z) => { const n = z.reduce((t, x) => t + x.girisler.length * x.adet, 0); return fak(n) / z.reduce((t, x) => t * (x.duz ? fak(x.girisler.length) : fak(x.adet)), 1); };
async function gez(p, z, yol, sonuc) {
  const kalan = z.filter((x) => x.adet > 0 && x.girisler.length > 0);
  if (!kalan.length) { ekle(sonuc, "-", 1, yol); return; }
  for (const x of kalan) {
    const g = await networkHelpers.takeSnapshot(); const deger = x.girisler[0], uye = x.duz ? x.uyeler[0] : x.uyeler[x.uyeler.length - x.adet];
    await (await p.connect(uye).tutanakGir(1, 1, deger === "A" ? A : B, 0, ethers.ZeroHash)).wait(); islem++;
    const yeni = z.map((y) => (y !== x ? y : x.duz ? { ...x, girisler: x.girisler.slice(1), adet: x.girisler.length > 1 ? 1 : 0 } : { ...x, adet: x.adet - 1 }));
    const y2 = [...yol, x.duz && x.girisler.length === 1 ? `${x.ad}:düzeltme→${deger}` : x.duz ? `${x.ad}:${deger}` : deger]; const d = await durum(p);
    if (d !== "-") { let red = "-"; const s = yeni.find((y) => y.adet > 0 && y.girisler.length); if (s) { try { await p.connect(s.uyeler[0]).tutanakGir(1, 1, A, 0, ethers.ZeroHash); throw new Error("KESİN TUTANAK DEĞİŞTİ"); } catch (e) { red = String(e.message).includes("TutanakZatenKesin"); if (!red) throw e; } }
      ekle(sonuc, d, kalanSira(yeni.filter((y) => y.adet > 0 && y.girisler.length)) || 1, y2); }
    else await gez(p, yeni, y2, sonuc);
    await g.restore();
  }
}
const ekle = (s, d, n, yol) => { s[d] = (s[d] ?? 0) + n; s.ornek[d] ??= yol.join(" "); };
for (const uye of UYE) for (let esik = 1; esik <= uye; esik++) { if (!ESIK.includes(esik)) continue;
  const p = await kur(uye, esik), K = h.slice(1, uye + 1), bas = await networkHelpers.takeSnapshot();
  for (const sen of SEN) {
    const duzelten = sen === "S0" ? 0 : sen === "S1" ? 1 : 2; if (uye < duzelten) continue;
    for (let k = 0; k <= uye - duzelten; k++) {
      await bas.restore(); const sonuc = { ornek: {} }; const z = [];
      if (duzelten > 0) z.push({ ad: "X", duz: true, adet: 1, girisler: ["B", "A"], uyeler: [K[0]] }); if (duzelten > 1) z.push({ ad: "Y", duz: true, adet: 1, girisler: ["A", "B"], uyeler: [K[1]] });
      const kalan = K.slice(duzelten); z.push({ adet: k, girisler: ["A"], uyeler: kalan.slice(0, k) }, { adet: kalan.length - k, girisler: ["B"], uyeler: kalan.slice(k) });
      await gez(p, z.filter((x) => x.adet > 0), [], sonuc); const { ornek, ...say } = sonuc;
      cikti.push({ sen, uye, esik, tekA: k, tekB: kalan.length - k, toplam: Object.values(say).reduce((a, b) => a + b, 0), A: say.A ?? 0, B: say.B ?? 0, yok: say["-"] ?? 0, ornek });
    }
  }
}
for (const x of cikti) console.log(`${x.sen} üye ${x.uye} eşik ${x.esik} · tek giriş A ${x.tekA}, B ${x.tekB} · sıralama ${x.toplam} → A ${x.A}, B ${x.B}, kesinleşmedi ${x.yok}`);
console.log("Gönderilen tutanak işlemi:", islem); console.log("JSON " + JSON.stringify(cikti));
