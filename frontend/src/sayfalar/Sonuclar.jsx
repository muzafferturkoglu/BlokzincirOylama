import { useParams } from "react-router";
import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function Sonuclar() {
  const { secimId } = useParams();
  return (
    <YapimAsamasinda
      baslik={`Sonuçlar · Seçim #${secimId}`}
      aciklama="Seçim bittiğinde kesinleşen sonuçlar."
      rol="Herkes (cüzdan gerekmez)"
      maddeler={[
        "Oylama sürerken yalnızca katılım; sonuçlar seçim bitince gösterilir",
        "Her pusula için toplam sonuç ve grafik",
        "Bölge bölge sonuçlar",
        "Seçim geneli toplam (ör. tüm milletvekili pusulalarında partilerin toplam oyu)",
      ]}
    />
  );
}
