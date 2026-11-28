// Sayfalarda veri yüklemek için küçük yardımcı ("hook").
// Kullanım:  const { veri, yukleniyor, hata } = useVeri(() => secimGetir(id), [id], 8000);
//
// Üçüncü değer (isteğe bağlı) verilirse veri o kadar milisaniyede bir ARKA PLANDA
// yeniden okunur: başkası oy verdiğinde veya saat ilerlediğinde sayfa kendini günceller.
// Arka plandaki okumalar "yükleniyor" göstermez ve geçici bir bağlantı hatası
// ekrandaki veriyi silmez; bunun yerine veri "eski" olarak işaretlenir ve sitenin
// bağlantı durumu hemen yeniden yoklanır (menünün altında "bağlantı koptu" uyarısı çıkar).

import { useEffect, useRef, useState } from "react";
import { baglantiyiYokla } from "./baglantiDurumu.js";

// Dördüncü değer (isteğe bağlı): elde önceden okunmuş bir veri varsa ilk anda o gösterilir,
// taze veri arka planda okunur (sekme geçişlerinde sayfa boş "yükleniyor" ekranına düşmez).
// Beşinci değer (isteğe bağlı) { sahip }: verinin KİME ait olduğu (ör. cüzdan adresi). Sahip değişince
// eski veri BİR AN BİLE gösterilmez, yenisi gelene kadar "yükleniyor" döner. Aksi hâlde cüzdanda hesap
// değiştirdikten sonra kısa süre önceki hesabın pusulası/durumu görünürdü. Sahip verilmezse, yenileme
// sırasında eski veri ekranda kalır (grafikler ve sayılar her oyda "yükleniyor"a düşmesin).
export function useVeri(getir, bagimliliklar = [], yenilemeAraligi = 0, ilkVeri = null, { sahip } = {}) {
  const anahtar = sahip === undefined ? null : String(sahip ?? "").toLowerCase();
  const [durum, setDurum] = useState({ veri: ilkVeri, yukleniyor: true, hata: null, eski: false, anahtar });
  const getirRef = useRef(getir);
  getirRef.current = getir;

  useEffect(() => {
    let iptal = false;
    setDurum((d) => (d.anahtar === anahtar ? { ...d, yukleniyor: true, hata: null } : { veri: ilkVeri, yukleniyor: true, hata: null, eski: false, anahtar }));
    getirRef
      .current()
      .then((veri) => !iptal && setDurum({ veri, yukleniyor: false, hata: null, eski: false, anahtar }))
      .catch((hata) => !iptal && setDurum({ veri: null, yukleniyor: false, hata, eski: false, anahtar }));

    let zamanlayici;
    if (yenilemeAraligi > 0) {
      zamanlayici = setInterval(() => {
        if (document.hidden) return; // sekme görünmüyorsa boşuna okuma
        getirRef
          .current()
          .then((veri) => !iptal && setDurum({ veri, yukleniyor: false, hata: null, eski: false, anahtar }))
          .catch(() => {
            // arka plan hatasında mevcut veriyi koru ama "eski" diye işaretle
            if (!iptal) setDurum((d) => ({ ...d, eski: true }));
            baglantiyiYokla();
          });
      }, yenilemeAraligi);
    }
    return () => {
      iptal = true;
      clearInterval(zamanlayici);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...bagimliliklar, yenilemeAraligi]);

  // Elimizdeki veri başka bağımlılıklara aitse (efekt henüz çalışmadıysa) onu gösterme
  if (durum.anahtar !== anahtar) return { veri: ilkVeri, yukleniyor: true, hata: null, eski: false };
  return durum;
}
