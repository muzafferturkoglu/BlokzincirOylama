// ÜST MENÜDEKİ ZİNCİR DURUMU: "● Zincire bağlı · #346"
// Blokzincir kütüphanesi yüklenmeden, düz bir istekle son blok numarasını sorar
// (sitenin ilk açılışı hızlı kalsın diye). 4 saniyede bir yenilenir.

import { useEffect, useState } from "react";

async function sonBlok() {
  const dagitim = await fetch("/dagitim.json", { cache: "no-store" }).then((r) => r.json());
  const yanit = await fetch(dagitim.rpcAdresi, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
  }).then((r) => r.json());
  return parseInt(yanit.result, 16);
}

export default function ZincirDurumu() {
  const [blok, setBlok] = useState(null);
  const [bagli, setBagli] = useState(null);
  useEffect(() => {
    let iptal = false;
    const oku = () =>
      sonBlok()
        .then((b) => !iptal && (setBlok(b), setBagli(true)))
        .catch(() => !iptal && setBagli(false));
    oku();
    const z = setInterval(() => !document.hidden && oku(), 4000);
    return () => {
      iptal = true;
      clearInterval(z);
    };
  }, []);
  if (bagli === null) return null;
  return (
    <span className={`zincir-durumu ${bagli ? "bagli" : "kopuk"}`} role="status" title={bagli ? "Demo blokzincirine bağlı" : "Demo blokzincirine ulaşılamıyor"}>
      <span className="zincir-nokta" aria-hidden="true" />
      {bagli ? (
        <>
          <span className="zincir-yazi">Blok</span> <span key={blok} className="zincir-blok">{blok.toLocaleString("tr-TR")}</span>
        </>
      ) : (
        <span className="zincir-yazi">Zincir kapalı</span>
      )}
    </span>
  );
}
