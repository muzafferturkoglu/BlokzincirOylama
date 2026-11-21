import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function SecimOlustur() {
  return (
    <YapimAsamasinda
      baslik="Seçim oluştur"
      aciklama="Yeni bir seçim kurun. Seçimi kuran kişi o seçimin yöneticisi olur."
      rol="Cüzdanı bağlı herkes"
      maddeler={[
        "Seçimin adı, başlangıç ve bitiş saati",
        "Bölgeler (apartman için tek bölge, ülke seçimi için birden çok bölge)",
        "İsteğe bağlı bölge görevlisi atama",
        "Pusulalar: aday seçimi veya referandum şablonu (Evet / Hayır / isteğe bağlı Çekimser)",
        "Her pusulanın hangi bölgelerde geçerli olduğu",
        "Oylama başlayınca tüm ayarların kilitleneceğine dair uyarı",
      ]}
    />
  );
}
