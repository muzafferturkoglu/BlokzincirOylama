// CÜZDAN BAĞLAMI
// -----------------------------------------------------------------------------
// Bağlı cüzdanın adresini ve ağını tüm sayfalarla paylaşır.
// Kullanıcı MetaMask'te hesap veya ağ değiştirirse sayfalar otomatik güncellenir.
//
// Kullanım (herhangi bir sayfada):
//   const { adres, cuzdanVar, agDogru, bagla, baglantiyiKes, agiDegistir } = useCuzdan();
// -----------------------------------------------------------------------------

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { cuzdanKurulu, demoAginaGec } from "./cuzdan.js";
import { baglan } from "./zincir.js";
import { hataMesaji } from "../yardimcilar/hataMesajlari.js";
import { standartAdres } from "../yardimcilar/bicim.js";

const Baglam = createContext(null);

/** Kullanıcı cüzdan penceresinde "Reddet/İptal"e mi bastı? */
const reddettiMi = (e) => e?.code === 4001 || e?.code === "ACTION_REJECTED" || e?.info?.error?.code === 4001;

// "Bağlantıyı kes" sonrası site, cüzdan izin verse bile adresi kendiliğinden kullanmaz;
// kullanıcı yeniden "Cüzdan bağla"ya basana kadar bu tarayıcıda hatırlanır.
const KESIK_ANAHTARI = "aciksandik-cuzdan-kesik";
const kesikMi = () => {
  try {
    return localStorage.getItem(KESIK_ANAHTARI) === "1";
  } catch {
    return false;
  }
};
const kesikYaz = (deger) => {
  try {
    if (deger) localStorage.setItem(KESIK_ANAHTARI, "1");
    else localStorage.removeItem(KESIK_ANAHTARI);
  } catch {
    /* gizli sekme: yalnızca bu oturum için geçerli */
  }
};

export function CuzdanSaglayici({ children }) {
  const [adres, setAdres] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [hedefChainId, setHedefChainId] = useState(null);
  const [bekleniyor, setBekleniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const cuzdanVar = cuzdanKurulu();

  // Demo ağının kimliğini öğren
  useEffect(() => {
    baglan()
      .then(({ dagitim }) => setHedefChainId(dagitim.chainId))
      .catch(() => {});
  }, []);

  // Sayfa açılınca: daha önce izin verilmişse cüzdanı sessizce tanı + değişiklikleri dinle
  useEffect(() => {
    if (!cuzdanVar) return;
    const eth = window.ethereum;
    const hesapDegisti = (hesaplar) => setAdres(kesikMi() ? null : standartAdres(hesaplar[0]));
    const agDegisti = (id) => setChainId(Number(id));

    eth.request({ method: "eth_accounts" }).then(hesapDegisti).catch(() => {});
    eth.request({ method: "eth_chainId" }).then(agDegisti).catch(() => {});
    eth.on?.("accountsChanged", hesapDegisti);
    eth.on?.("chainChanged", agDegisti);
    return () => {
      eth.removeListener?.("accountsChanged", hesapDegisti);
      eth.removeListener?.("chainChanged", agDegisti);
    };
  }, [cuzdanVar]);

  const agiDegistir = useCallback(async () => {
    setHata(null);
    try {
      await demoAginaGec();
    } catch (e) {
      setHata(
        reddettiMi(e)
          ? "Demo ağına geçmeyi reddettiniz. Cüzdanınız başka bir ağda kaldığı için oy verme ve diğer işlemler yapılamaz."
          : hataMesaji(e),
      );
    }
  }, []);

  const bagla = useCallback(async () => {
    setHata(null);
    setBekleniyor(true);
    try {
      // ÖNCE demo ağına geç, SONRA izin iste: yeni MetaMask sürümleri izni ağ ağ verdiği
      // için böylece izin baştan demo ağı için verilir.
      await demoAginaGec();
      const hesaplar = await window.ethereum.request({ method: "eth_requestAccounts" });
      kesikYaz(false);
      setAdres(standartAdres(hesaplar[0]));
    } catch (e) {
      setHata(
        reddettiMi(e)
          ? "Cüzdan bağlantısını reddettiniz. Site cüzdanınıza erişmedi; istediğiniz zaman yeniden bağlanabilirsiniz."
          : hataMesaji(e),
      );
    }
    setBekleniyor(false);
  }, []);

  // Siteyi cüzdandan ayırır: site adresi unutur; MetaMask destekliyorsa bu sitenin hesap izni de kaldırılır.
  const baglantiyiKes = useCallback(async () => {
    kesikYaz(true);
    setAdres(null);
    setHata(null);
    try {
      await window.ethereum?.request({ method: "wallet_revokePermissions", params: [{ eth_accounts: {} }] });
    } catch {
      /* eski cüzdan sürümleri izni kaldırmayı desteklemez; site yine de adresi kullanmaz */
    }
  }, []);

  const deger = {
    cuzdanVar,
    adres,
    chainId,
    agDogru: hedefChainId !== null && chainId === hedefChainId,
    bekleniyor,
    hata,
    bagla,
    baglantiyiKes,
    agiDegistir,
  };
  return <Baglam.Provider value={deger}>{children}</Baglam.Provider>;
}

export function useCuzdan() {
  return useContext(Baglam);
}
