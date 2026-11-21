import { useParams } from "react-router";
import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function GorevliPaneli() {
  const { secimId } = useParams();
  return (
    <YapimAsamasinda
      baslik={`Görevli paneli · Seçim #${secimId}`}
      aciklama="Yetkili olduğunuz bölgelerin seçmen listelerini yükleyin."
      rol="Seçimin yöneticisi ve bölge görevlileri"
      maddeler={[
        "Yalnızca yetkili olunan bölgeler gösterilir",
        "CSV dosyasından toplu seçmen yükleme (yalnızca cüzdan adresleri)",
        "Hatalı veya tekrarlanan adreslerin yüklemeden önce gösterilmesi",
        "Parmak izinin otomatik hesaplanması ve listenin parça parça yayınlanması",
        "Yayın ilerlemesi ve “liste tamam” göstergesi",
      ]}
    />
  );
}
