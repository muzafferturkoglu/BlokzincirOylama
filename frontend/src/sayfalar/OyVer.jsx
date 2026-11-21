import { useParams } from "react-router";
import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function OyVer() {
  const { secimId } = useParams();
  return (
    <YapimAsamasinda
      baslik={`Oy ver · Seçim #${secimId}`}
      aciklama="Kayıtlı olduğunuz bölgede geçerli pusulalara oy verin."
      rol="Seçmen listesinde olan seçmenler"
      maddeler={[
        "Cüzdan bağlanınca seçmenin bölgesi ve oy verebileceği pusulalar otomatik bulunur",
        "Merkle kanıtı arka planda otomatik üretilir; seçmen bununla uğraşmaz",
        "Her pusulada tek seçim; onaylamadan önce son kontrol ekranı",
        "Oy verildikten sonra “oy makbuzu” (işlem kodu) ve doğrulama bağlantısı",
        "Daha önce oy verilen pusulalar “oy kullanıldı” olarak gösterilir",
      ]}
    />
  );
}
