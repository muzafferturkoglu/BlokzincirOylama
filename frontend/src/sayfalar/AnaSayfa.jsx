import YapimAsamasinda from "../bilesenler/YapimAsamasinda.jsx";

export default function AnaSayfa() {
  return (
    <YapimAsamasinda
      baslik="Seçimler"
      aciklama="Platformdaki tüm seçimler: apartman toplantısından ülke seçimine."
      rol="Herkes (cüzdan gerekmez)"
      maddeler={[
        "Tüm seçimlerin listesi ve her birinin aşaması (Hazırlık / Oylama / Bitti / İptal)",
        "“Oy verebileceğim pusulalar”: cüzdan bağlıysa, seçmenin kayıtlı olduğu seçimler otomatik bulunur",
        "“Yönettiğim seçimler”: yöneticisi veya görevlisi olunan seçimler",
        "Bitmiş seçimler ve sonuçlarına bağlantı",
      ]}
    />
  );
}
