// TERİM AÇIKLAMASI: teknik bir kelimenin altı noktalı çizilir; üzerine gelince
// (ya da dokununca / klavyeyle odaklanınca) kısa, sade bir açıklama kutusu çıkar.
//
// Kullanım: <Terim ad="akilliSozlesme">akıllı sözleşme</Terim>
//
// Kutu kelimenin tam üstünde ortalanır; ama kelime ekranın kenarına yakınsa (özellikle telefonda) kutu
// ekrandan taşmasın diye açılırken yana kaydırılır. Kutunun oku yine kelimeyi gösterir.

import { useRef, useState } from "react";

const KENAR_PAYI = 8; // kutunun ekran kenarına en fazla yaklaşabileceği mesafe (px)

const SOZLUK = {
  blokzincir:
    "Kayıtların birbirine zincirlenmiş bloklar hâlinde, birçok bilgisayarda aynı anda tutulduğu bir kayıt defteri. Yazılan bir kayıt sonradan değiştirilemez.",
  blok: "Blokzincirdeki bir sayfa gibi düşünün: birkaç saniyede bir yeni blok eklenir ve o anda yapılan işlemler içine yazılır.",
  islemKodu:
    "Oyunuzun blokzincirdeki kaydının benzersiz numarası (makbuz numarası). Bu kodla oyunuzun değiştirilmeden durduğunu herkes kontrol edebilir.",
  parmakIzi:
    "Bir verinin tamamından hesaplanan kısa kod. Veride tek bir harf değişse bile kod tamamen değişir; böylece gizli değişiklik fark edilir.",
  cuzdan: "MetaMask gibi bir uygulama. Blokzincirdeki kimliğinizdir; oy verirken işlemi onaylamak için kullanılır.",
  akilliSozlesme:
    "Blokzincire yüklenmiş, kuralları kimsenin değiştiremediği küçük bir program. Seçimin kurallarını (kim oy verebilir, kaç kez) o uygular.",
  onay: "Kaydınızın üstüne eklenen blok sayısı. Ne kadar çok blok eklenirse kaydı değiştirmek o kadar imkânsız hâle gelir.",
};

export default function Terim({ ad, children }) {
  const kutuRef = useRef(null);
  const [kaydir, setKaydir] = useState(0);
  const aciklama = SOZLUK[ad];
  if (!aciklama) return children;

  // Kutu açılırken: kaydırmasız hâliyle ekrandan taşıyor mu? Taşıyorsa o kadar yana kaydır.
  // Kutunun ekrandaki GERÇEK yeri ölçülür (o anki kaydırma çıkarılarak): kelime telefonda iki satıra
  // bölündüğünde tarayıcı kutuyu kelimenin ortasına koymaz, bu yüzden ortadan hesap yanlış çıkar.
  const hizala = () => {
    const kutu = kutuRef.current;
    if (!kutu) return;
    const r = kutu.getBoundingClientRect();
    const sol = r.left - kaydir;
    const sag = r.right - kaydir;
    const ekran = document.documentElement.clientWidth;
    let fark = 0;
    if (sol < KENAR_PAYI) fark = KENAR_PAYI - sol;
    else if (sag > ekran - KENAR_PAYI) fark = ekran - KENAR_PAYI - sag;
    setKaydir(Math.round(fark));
  };

  return (
    <span className="terim" tabIndex={0} onMouseEnter={hizala} onFocus={hizala} style={{ "--kaydir": `${kaydir}px` }}>
      {children}
      <span ref={kutuRef} className="terim-kutu" role="tooltip">
        {aciklama}
      </span>
    </span>
  );
}
