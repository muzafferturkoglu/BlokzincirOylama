// Henüz içi doldurulmamış sayfalar için ortak yer tutucu.
// Sayfanın başlığını, ne işe yarayacağını ve hangi özellikleri içereceğini gösterir.
// Sayfalar Aşama 5'in sonraki adımında gerçek görünümlerine kavuşacak.

export default function YapimAsamasinda({ baslik, aciklama, maddeler, rol }) {
  return (
    <>
      <div className="sayfa-basligi">
        <h1>{baslik}</h1>
        <p>{aciklama}</p>
      </div>

      <div className="kart">
        <h2>Bu sayfada olacaklar</h2>
        <ul className="yapim-listesi">
          {maddeler.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        {rol && (
          <p>
            <strong>Kimler kullanır:</strong> {rol}
          </p>
        )}
      </div>

      <div className="kart bilgi-kutusu uyari">
        Bu sayfa yapım aşamasında. Görünümü bir sonraki adımda, blokzincir bağlantısı Aşama 6'da eklenecek.
      </div>
    </>
  );
}
