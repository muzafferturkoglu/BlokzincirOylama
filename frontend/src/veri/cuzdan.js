// CÜZDAN (MetaMask) İŞLEMLERİ
// -----------------------------------------------------------------------------
// Okuma için cüzdan gerekmez (bkz. zincir.js). Cüzdan yalnızca blokzincire YAZAN
// işlemler için kullanılır: oy vermek, seçim kurmak, seçmen listesi yüklemek.
// Bu işlemleri kullanıcı her seferinde cüzdanında onaylar (imzalar).
// -----------------------------------------------------------------------------

import { BrowserProvider, Contract } from "ethers";
import { baglan } from "./zincir.js";

/** Tarayıcıda MetaMask (veya uyumlu bir cüzdan) kurulu mu? */
export const cuzdanKurulu = () => typeof window !== "undefined" && Boolean(window.ethereum);

/** Cüzdanı demo ağına geçirir; ağ cüzdanda yoksa önce ekler. */
export async function demoAginaGec() {
  const { dagitim } = await baglan();
  const chainIdHex = "0x" + dagitim.chainId.toString(16);
  try {
    await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: chainIdHex }] });
  } catch (hata) {
    const kod = hata?.code ?? hata?.data?.originalError?.code;
    if (kod !== 4902) throw hata; // 4902 = cüzdan bu ağı tanımıyor
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: chainIdHex,
          chainName: dagitim.agAdi,
          rpcUrls: [dagitim.rpcAdresi],
          nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
        },
      ],
    });
  }
}

/** Cüzdan "bu site bu ağda yetkili değil" (4100) hatası mı verdi? */
function yetkiHatasiMi(hata) {
  const kodlar = [hata?.code, hata?.info?.error?.code, hata?.error?.code];
  const metin = `${hata?.message ?? ""} ${hata?.info?.error?.message ?? ""}`;
  return kodlar.includes(4100) || metin.includes("has not been authorized");
}

/** Cüzdandan bu siteye (demo ağında) hesap izni ister. MetaMask bir onay penceresi açar. */
export async function izinIste() {
  await window.ethereum.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });
}

/**
 * Bir yazma işlemini bağlı cüzdanla çalıştırır.
 * Yeni MetaMask sürümleri siteye ağ ağ izin verir; site demo ağı için henüz yetkili değilse
 * (4100 hatası) izni yeniden ister ve işlemi bir kez daha dener.
 * @param {(sozlesme: Contract) => Promise<any>} islem
 */
export async function cuzdanlaCalistir(islem) {
  await demoAginaGec();
  try {
    return await islem(await yazilabilirSozlesme());
  } catch (hata) {
    if (!yetkiHatasiMi(hata)) throw hata;
    await izinIste();
    return await islem(await yazilabilirSozlesme());
  }
}

/** Bağlı cüzdanla imzalanan (yazma yapabilen) sözleşme nesnesi. */
export async function yazilabilirSozlesme() {
  if (!cuzdanKurulu()) throw new Error("Bu işlem için MetaMask gerekli.");
  const { dagitim } = await baglan();
  const saglayici = new BrowserProvider(window.ethereum);
  const imzalayici = await saglayici.getSigner();
  return new Contract(dagitim.sozlesmeAdresi, dagitim.abi, imzalayici);
}
