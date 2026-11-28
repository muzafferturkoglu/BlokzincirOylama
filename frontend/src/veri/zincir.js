// BLOKZİNCİR BAĞLANTISI (yalnızca okuma)
// -----------------------------------------------------------------------------
// Site, sözleşmenin adresini ve arayüz tanımını (ABI) /dagitim.json dosyasından okur.
// Bu dosyayı "npm run demo:kur" komutu üretir.
//
// Okuma işlemleri cüzdan GEREKTİRMEZ: site, blokzincir düğümüne doğrudan bağlanır.
// Böylece gözlemciler sonuçları ve kayıtları cüzdansız denetleyebilir.
// -----------------------------------------------------------------------------

import { Contract, JsonRpcProvider } from "ethers";

let baglantiSozu = null;

/** Bağlantıyı bir kez kurar ve sonraki çağrılarda aynısını döndürür. */
export function baglan() {
  if (!baglantiSozu) {
    baglantiSozu = baglantiKur().catch((hata) => {
      baglantiSozu = null; // bir sonraki denemede yeniden dene
      throw hata;
    });
  }
  return baglantiSozu;
}

async function baglantiKur() {
  let dagitim;
  try {
    const yanit = await fetch("/dagitim.json", { cache: "no-store" });
    if (!yanit.ok) throw new Error();
    dagitim = await yanit.json();
  } catch (hata) {
    throw new Error(
      "Sözleşme bilgisi bulunamadı. Demo kurulmamış olabilir: blockchain klasöründe önce \"npm run demo:dugum\", sonra \"npm run demo:kur\" çalıştırın.",
      { cause: hata },
    );
  }

  const saglayici = new JsonRpcProvider(dagitim.rpcAdresi, undefined, { staticNetwork: true });
  try {
    const kod = await saglayici.getCode(dagitim.sozlesmeAdresi);
    if (kod === "0x") throw new Error("kod yok");
  } catch (hata) {
    throw new Error(
      hata.message === "kod yok"
        ? "Sözleşme bu ağda bulunamadı. Demo ağı yeniden başlatılmış olabilir: \"npm run demo:kur\" çalıştırın."
        : "Demo blokzincirine bağlanılamadı. blockchain klasöründe \"npm run demo:dugum\" komutunun çalıştığından emin olun.",
      { cause: hata },
    );
  }

  const sozlesme = new Contract(dagitim.sozlesmeAdresi, dagitim.abi, saglayici);
  return { dagitim, saglayici, sozlesme };
}
