// TERİM AÇIKLAMASI: teknik bir kelimenin altı noktalı çizilir; üzerine gelince
// (ya da dokununca / klavyeyle odaklanınca) kısa, sade bir açıklama kutusu çıkar.
//
// Kullanım: <Terim ad="merkle">Merkle kanıtı</Terim>

const SOZLUK = {
  blokzincir:
    "Kayıtların birbirine zincirlenmiş bloklar hâlinde, birçok bilgisayarda aynı anda tutulduğu bir kayıt defteri. Yazılan bir kayıt sonradan değiştirilemez.",
  blok: "Blokzincirdeki bir sayfa gibi düşünün: birkaç saniyede bir yeni blok eklenir ve o anda yapılan işlemler içine yazılır.",
  islemKodu:
    "Oyunuzun blokzincirdeki kaydının benzersiz numarası (makbuz numarası). Bu kodla oyunuzun değiştirilmeden durduğunu herkes kontrol edebilir.",
  merkle:
    "Binlerce adresi tek bir kısa koda (parmak izi) sığdırmanın matematiksel yolu. Kanıt, listede olduğunuzu tüm listeyi göstermeden ispatlar.",
  parmakIzi:
    "Bir listenin tamamından hesaplanan kısa kod. Listeye tek bir adres eklense ya da çıkarılsa bile kod tamamen değişir; böylece gizli değişiklik fark edilir.",
  cuzdan: "MetaMask gibi bir uygulama. Blokzincirdeki kimliğinizdir; oy verirken işlemi onaylamak için kullanılır.",
  akilliSozlesme:
    "Blokzincire yüklenmiş, kuralları kimsenin değiştiremediği küçük bir program. Seçimin kurallarını (kim oy verebilir, kaç kez) o uygular.",
  onay: "Kaydınızın üstüne eklenen blok sayısı. Ne kadar çok blok eklenirse kaydı değiştirmek o kadar imkânsız hâle gelir.",
};

export default function Terim({ ad, children }) {
  const aciklama = SOZLUK[ad];
  if (!aciklama) return children;
  return (
    <span className="terim" tabIndex={0}>
      {children}
      <span className="terim-kutu" role="tooltip">
        {aciklama}
      </span>
    </span>
  );
}
