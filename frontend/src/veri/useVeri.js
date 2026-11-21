// Sayfalarda veri yüklemek için küçük yardımcı ("hook").
// Kullanım:  const { veri, yukleniyor, hata } = useVeri(() => secimGetir(id), [id]);

import { useEffect, useState } from "react";

export function useVeri(getir, bagimliliklar = []) {
  const [durum, setDurum] = useState({ veri: null, yukleniyor: true, hata: null });

  useEffect(() => {
    let iptal = false;
    setDurum((d) => ({ ...d, yukleniyor: true, hata: null }));
    getir()
      .then((veri) => !iptal && setDurum({ veri, yukleniyor: false, hata: null }))
      .catch((hata) => !iptal && setDurum({ veri: null, yukleniyor: false, hata }));
    return () => {
      iptal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, bagimliliklar);

  return durum;
}
