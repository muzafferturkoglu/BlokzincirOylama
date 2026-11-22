// Sayfalarda veri yüklemek için küçük yardımcı ("hook").
// Kullanım:  const { veri, yukleniyor, hata } = useVeri(() => secimGetir(id), [id], 8000);
//
// Üçüncü değer (isteğe bağlı) verilirse veri o kadar milisaniyede bir ARKA PLANDA
// yeniden okunur: başkası oy verdiğinde veya saat ilerlediğinde sayfa kendini günceller.
// Arka plandaki okumalar "yükleniyor" göstermez ve geçici bir bağlantı hatası
// ekrandaki veriyi silmez.

import { useEffect, useRef, useState } from "react";

export function useVeri(getir, bagimliliklar = [], yenilemeAraligi = 0) {
  const [durum, setDurum] = useState({ veri: null, yukleniyor: true, hata: null });
  const getirRef = useRef(getir);
  getirRef.current = getir;

  useEffect(() => {
    let iptal = false;
    setDurum((d) => ({ ...d, yukleniyor: true, hata: null }));
    getirRef
      .current()
      .then((veri) => !iptal && setDurum({ veri, yukleniyor: false, hata: null }))
      .catch((hata) => !iptal && setDurum({ veri: null, yukleniyor: false, hata }));

    let zamanlayici;
    if (yenilemeAraligi > 0) {
      zamanlayici = setInterval(() => {
        if (document.hidden) return; // sekme görünmüyorsa boşuna okuma
        getirRef
          .current()
          .then((veri) => !iptal && setDurum({ veri, yukleniyor: false, hata: null }))
          .catch(() => {}); // arka plan hatasında mevcut veriyi koru
      }, yenilemeAraligi);
    }
    return () => {
      iptal = true;
      clearInterval(zamanlayici);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...bagimliliklar, yenilemeAraligi]);

  return durum;
}
