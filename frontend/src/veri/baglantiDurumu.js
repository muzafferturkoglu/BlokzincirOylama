// BLOKZİNCİR BAĞLANTI DURUMU (tüm site için tek kaynak)
// -----------------------------------------------------------------------------
// Demo blokzincirine birkaç saniyede bir düz bir istekle "son blok kaç?" diye sorulur.
// Sonuç hem üst menüdeki "● Blok 346" göstergesini hem de bağlantı koptuğunda çıkan
// "bilgiler güncel olmayabilir" uyarısını besler.
// - dagitim.json (RPC adresi) yalnızca BİR KEZ indirilir; indirilemezse sonraki turda yeniden denenir.
// - Sekme görünmüyorken sorulmaz; sekmeye dönülünce hemen sorulur.
// -----------------------------------------------------------------------------

import { useSyncExternalStore } from "react";

const ARALIK = 4000; // ms

let durum = { bagli: null, blok: null, sonBasarili: null }; // bagli: null (henüz bilinmiyor) | true | false
const dinleyiciler = new Set();
let dagitimSozu = null;
let zamanlayici = null;

function bildir(yeni) {
  durum = { ...durum, ...yeni };
  dinleyiciler.forEach((d) => d());
}

function rpcAdresi() {
  if (!dagitimSozu) {
    dagitimSozu = fetch("/dagitim.json", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("dagitim.json yok");
        return r.json();
      })
      .then((d) => d.rpcAdresi)
      .catch((hata) => {
        dagitimSozu = null; // bir sonraki turda yeniden dene
        throw hata;
      });
  }
  return dagitimSozu;
}

async function sor() {
  try {
    const adres = await rpcAdresi();
    const yanit = await fetch(adres, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
    }).then((r) => r.json());
    const blok = parseInt(yanit.result, 16);
    if (Number.isNaN(blok)) throw new Error("geçersiz yanıt");
    bildir({ bagli: true, blok, sonBasarili: Date.now() });
  } catch {
    bildir({ bagli: false });
  }
}

function baslat() {
  if (zamanlayici) return;
  sor();
  zamanlayici = setInterval(() => !document.hidden && sor(), ARALIK);
  document.addEventListener("visibilitychange", gorununce);
}
function durdur() {
  clearInterval(zamanlayici);
  zamanlayici = null;
  document.removeEventListener("visibilitychange", gorununce);
}
function gorununce() {
  if (!document.hidden) sor();
}

function abone(dinleyici) {
  dinleyiciler.add(dinleyici);
  baslat();
  return () => {
    dinleyiciler.delete(dinleyici);
    if (dinleyiciler.size === 0) durdur();
  };
}

/** Bir okuma işlemi bağlantı hatası verdiğinde durumu hemen yeniden kontrol ettirir. */
export function baglantiyiYokla() {
  sor();
}

/** { bagli, blok, sonBasarili } — bağlantı değişince bileşen yeniden çizilir. */
export function useBaglantiDurumu() {
  return useSyncExternalStore(abone, () => durum);
}
