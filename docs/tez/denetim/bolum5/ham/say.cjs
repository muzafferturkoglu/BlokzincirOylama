// Test sayımı: düzenli ifade değil, sözdizim ağacı (acorn). it() gövdesinde ya da çağırdığı yardımcıda revertedWithCustomError arar.
const acorn = require(process.argv[2] + "/frontend/node_modules/acorn"); const fs = require("fs"); const K = process.argv[2] + "/blockchain/";
const gez = (n, f, y = []) => { if (!n || typeof n !== "object") return; if (n.type) f(n, y); for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach((c) => c && gez(c, f, [...y, n])); else if (v && typeof v.type === "string") gez(v, f, [...y, n]); } };
const ad = (x) => (x.type === "Literal" ? x.value : x.quasis?.map((q) => q.value.cooked).join("${}")); let top = 0, topR = 0; const hatalar = {}; const tum = [];
for (const d of fs.readdirSync(K + "test")) {
  const a = acorn.parse(fs.readFileSync(K + "test/" + d, "utf8"), { ecmaVersion: "latest", sourceType: "module", allowAwaitOutsideFunction: true, locations: true }); const F = {};
  const hata = (n) => { const h = []; gez(n, (m) => { if (m.type === "MemberExpression" && m.property.name === "revertedWithCustomError") h.push(m); if (m.type === "CallExpression" && m.callee.property?.name === "revertedWithCustomError") h.push(["ad", m.arguments[1]?.value, m.arguments[0]?.name ?? m.arguments[0]?.property?.name]); }); return h; };
  gez(a, (n) => { if (n.type === "FunctionDeclaration") F[n.id.name] = hata(n).length > 0; if (n.type === "VariableDeclarator" && /Function/.test(n.init?.type)) F[n.id.name] = hata(n.init).length > 0; });
  let s = 0, r = 0, dolayli = [];
  gez(a, (n) => { if (n.type === "CallExpression" && n.callee.name === "it") { s++; const h = hata(n.arguments[1]); let dol = false; gez(n.arguments[1], (m) => { if (m.type === "CallExpression" && F[m.callee.name]) dol = true; }); if (h.length) r++; else if (dol) dolayli.push(ad(n.arguments[0])); const L = h.filter((x) => Array.isArray(x)); L.forEach((x) => ((hatalar[d] ??= new Set()).add(x[1]))); tum.push({ dosya: d, satir: n.loc.start.line, son: n.loc.end.line, ad: ad(n.arguments[0]), hatalar: [...new Set(L.map((x) => x[1]))] }); } });
  console.log(d.padEnd(34), "test", s, "| reddi sınayan", r, "| yalnızca yardımcı üzerinden:", dolayli.length); top += s; topR += r;
}
console.log("TOPLAM", top, topR); fs.writeFileSync(process.argv[3], JSON.stringify(tum));
for (const [c, D] of [["OylamaPlatformu", ["OylamaPlatformu", "SecmenKaydiGuvenlik", "SinirlarVeGirdiler"]], ["SandikPlatformu", ["SandikPlatformu"]]]) { const t = fs.readFileSync(K + `contracts/${c}.sol`, "utf8"); const E = [...t.matchAll(/^\s*error (\w+)\(/gm)].map((m) => m[1]); const G = new Set(D.flatMap((x) => [...(hatalar[x + ".test.js"] ?? [])])); console.log(c, "hata türü", E.length, "| testte beklenmeyen:", E.filter((e) => !G.has(e))); }
