import { useParams } from "react-router";
import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function SeffaflikPaneli() {
  const { secimId } = useParams();
  return (
    <YapimAsamasinda
      baslik={`Şeffaflık paneli · Seçim #${secimId}`}
      aciklama="Seçimi kendiniz denetleyin. Tüm bilgiler doğrudan blokzincirden okunur."
      rol="Herkes (cüzdan gerekmez) – gözlemciler için"
      maddeler={[
        "Bölge bölge katılım oranı",
        "Seçmen listesini doğrula: zincirdeki notlardan liste yeniden kurulur ve parmak iziyle karşılaştırılır",
        "Çift kayıt kontrolü: aynı adresin birden fazla bölgeye kaydedilip kaydedilmediği",
        "Seçimin tüm kayıt notlarının (oluşturma, değişiklikler, oylar) zaman sıralı listesi",
      ]}
    />
  );
}
