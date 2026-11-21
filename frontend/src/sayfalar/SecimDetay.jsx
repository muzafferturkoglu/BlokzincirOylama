import { useParams } from "react-router";
import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function SecimDetay() {
  const { secimId } = useParams();
  return (
    <YapimAsamasinda
      baslik={`Seçim #${secimId}`}
      aciklama="Seçimin tüm bilgileri ve bu seçimle ilgili sayfalara geçiş."
      rol="Herkes (cüzdan gerekmez)"
      maddeler={[
        "Seçimin adı, yöneticisi, aşaması ve geri sayım",
        "Bölgeler, görevliler ve seçmen listelerinin durumu",
        "Pusulalar ve adayları",
        "Oy ver / Sonuçlar / Şeffaflık paneli / Görevli paneli bağlantıları",
        "Hazırlık aşamasında yönetici için düzenleme ve iptal seçenekleri",
      ]}
    />
  );
}
