// ÜST MENÜDEKİ ZİNCİR DURUMU: "● Blok 346"
// Bilgi, sitenin tek bağlantı durumu kaynağından gelir (veri/baglantiDurumu.js):
// blokzincir kütüphanesi yüklenmeden, düz bir istekle son blok numarası sorulur.
//
// BaglantiUyarisi: bağlantı koptuğunda menünün altında çıkar; ekrandaki bilgilerin
// en son ne zaman okunduğunu söyler (eski veri uyarısız gösterilmesin diye).

import { useBaglantiDurumu } from "../veri/baglantiDurumu.js";

export default function ZincirDurumu() {
  const { bagli, blok } = useBaglantiDurumu();
  if (bagli === null) return null;
  return (
    <span className={`zincir-durumu ${bagli ? "bagli" : "kopuk"}`} role="status" title={bagli ? "Demo blokzincirine bağlı" : "Demo blokzincirine ulaşılamıyor"}>
      <span className="zincir-nokta" aria-hidden="true" />
      {bagli ? (
        <>
          <span className="zincir-yazi">Blok</span> <span key={blok} className="zincir-blok">{blok.toLocaleString("tr-TR")}</span>
        </>
      ) : (
        <span className="zincir-yazi">Zincir kapalı</span>
      )}
    </span>
  );
}

export function BaglantiUyarisi() {
  const { bagli, sonBasarili } = useBaglantiDurumu();
  if (bagli !== false) return null;
  const saat = sonBasarili ? new Date(sonBasarili).toLocaleTimeString("tr-TR") : null;
  return (
    <div className="kapsayici" style={{ paddingTop: 16 }}>
      <div className="bilgi-kutusu hata" role="alert">
        <strong>Blokzincire bağlantı koptu.</strong>{" "}
        {saat
          ? `Ekrandaki bilgiler en son ${saat} itibarıyla okundu ve güncel olmayabilir.`
          : "Bilgiler blokzincirden okunamıyor."}{" "}
        Bu sırada oy verme ve diğer işlemler yapılamaz. Bağlantı geri gelince sayfa kendiliğinden güncellenir. (Demo
        zinciri kapandıysa <code>Demoyu-Baslat.cmd</code> dosyasını yeniden çalıştırın.)
      </div>
    </div>
  );
}
