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

/** Bağlı cüzdanla imzalanan (yazma yapabilen) sözleşme nesnesi. */
export async function yazilabilirSozlesme() {
  if (!cuzdanKurulu()) throw new Error("Bu işlem için MetaMask gerekli.");
  const { dagitim } = await baglan();
  const saglayici = new BrowserProvider(window.ethereum);
  const imzalayici = await saglayici.getSigner();
  return new Contract(dagitim.sozlesmeAdresi, dagitim.abi, imzalayici);
}
