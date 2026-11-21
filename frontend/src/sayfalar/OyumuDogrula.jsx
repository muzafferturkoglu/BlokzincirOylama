import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function OyumuDogrula() {
  return (
    <YapimAsamasinda
      baslik="Oyumu doğrula"
      aciklama="Oyunuzun blokzincire doğru kaydedildiğini kendiniz kontrol edin."
      rol="Herkes (cüzdan gerekmez)"
      maddeler={[
        "Oy makbuzundaki işlem kodunu (tx hash) girin",
        "Oyun hangi seçimde, hangi pusulada, hangi bölgeden ve hangi seçeneğe verildiği gösterilir",
        "Bilgiler doğrudan blokzincirden okunur; sahte bir sitenin gösterdiğinden bağımsızdır",
      ]}
    />
  );
}
