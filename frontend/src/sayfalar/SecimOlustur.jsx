// SEÇİM OLUŞTUR: yeni seçim formu.
// Aşama 5'te form çalışır ve kurallar kontrol edilir; "Oluştur" düğmesi Aşama 6'da
// blokzincire bağlanacak.

import { useState } from "react";
import { OrnekVeriBandi, HataKutusu } from "../bilesenler/Ortak.jsx";
import { secimFormunuDogrula, secenekleriAyir, adresMi, EN_FAZLA_SECENEK } from "../yardimcilar/dogrulama.js";
import { simdikiZaman } from "../veri/kaynak.js";

// datetime-local kutusunun beklediği "2026-11-22T10:00" biçimi
function kutuBicimi(saniye) {
  const t = new Date(saniye * 1000);
  t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  return t.toISOString().slice(0, 16);
}
const saniyeye = (kutuDegeri) => (kutuDegeri ? Math.floor(new Date(kutuDegeri).getTime() / 1000) : 0);

const yeniPusula = (tur = "aday") => ({
  baslik: "",
  tur,
  seceneklerMetni: tur === "referandum" ? "Evet\nHayır" : "",
  cekimser: false,
  tumBolgeler: true,
  bolgeler: [], // seçilen bölgelerin sırası
});

export default function SecimOlustur() {
  const yarin = simdikiZaman() + 24 * 60 * 60;
  const [ad, setAd] = useState("");
  const [baslangic, setBaslangic] = useState(kutuBicimi(yarin - (yarin % 3600)));
  const [bitis, setBitis] = useState(kutuBicimi(yarin - (yarin % 3600) + 8 * 3600));
  const [bolgeler, setBolgeler] = useState([{ ad: "Genel", gorevli: "" }]);
  const [pusulalar, setPusulalar] = useState([yeniPusula()]);
  const [denendi, setDenendi] = useState(false);

  // ---- Form verisini kurallara göre kontrol et ----
  const pusulaSecenekleri = (p) => {
    const liste = secenekleriAyir(p.seceneklerMetni);
    return p.tur === "referandum" && p.cekimser && !liste.includes("Çekimser") ? [...liste, "Çekimser"] : liste;
  };
  const hatalar = secimFormunuDogrula(
    {
      ad,
      baslangic: saniyeye(baslangic),
      bitis: saniyeye(bitis),
      bolgeler: bolgeler.map((b) => b.ad),
      pusulalar: pusulalar.map((p) => ({ baslik: p.baslik, secenekler: pusulaSecenekleri(p) })),
    },
    simdikiZaman(),
  );
  bolgeler.forEach((b, i) => {
    if (b.gorevli.trim() && !adresMi(b.gorevli)) hatalar.push(`${i + 1}. bölgenin görevli adresi geçerli bir cüzdan adresi değil.`);
  });
  pusulalar.forEach((p, i) => {
    if (!p.tumBolgeler && p.bolgeler.length === 0) hatalar.push(`${i + 1}. pusula için en az bir bölge seçilmeli.`);
  });

  // Seçimi kurmak birkaç ayrı işlem gerektirir (sözleşmede her adım ayrı işlev)
  const islemSayisi = 1 + bolgeler.length + bolgeler.filter((b) => b.gorevli.trim()).length + pusulalar.length;

  // ---- Değişiklik yardımcıları ----
  const bolgeDegistir = (i, alan, deger) => setBolgeler(bolgeler.map((b, j) => (j === i ? { ...b, [alan]: deger } : b)));
  const pusulaDegistir = (i, degisiklik) => setPusulalar(pusulalar.map((p, j) => (j === i ? { ...p, ...degisiklik } : p)));
  const bolgeSil = (i) => {
    setBolgeler(bolgeler.filter((_, j) => j !== i));
    // Silinen bölgeyi pusulalardan da çıkar, sonraki bölgelerin sırasını kaydır
    setPusulalar(pusulalar.map((p) => ({ ...p, bolgeler: p.bolgeler.filter((b) => b !== i).map((b) => (b > i ? b - 1 : b)) })));
  };

  const gonder = (e) => {
    e.preventDefault();
    setDenendi(true);
  };

  return (
    <>
      <OrnekVeriBandi />
      <div className="sayfa-basligi">
        <h1>Seçim oluştur</h1>
        <p>Seçimi kuran kişi o seçimin yöneticisi olur. Oylama başladığında tüm ayarlar kilitlenir.</p>
      </div>

      <form onSubmit={gonder} noValidate>
        {/* ---------- 1. Genel bilgiler ---------- */}
        <section className="kart">
          <h2>1. Genel bilgiler</h2>
          <div className="alan">
            <label htmlFor="ad">Seçimin adı</label>
            <input id="ad" type="text" value={ad} onChange={(e) => setAd(e.target.value)} placeholder="ör. Haziran Genel Kurulu" />
          </div>
          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="baslangic">Oylamanın başlangıcı</label>
              <input id="baslangic" type="datetime-local" value={baslangic} onChange={(e) => setBaslangic(e.target.value)} />
            </div>
            <div className="alan">
              <label htmlFor="bitis">Oylamanın bitişi</label>
              <input id="bitis" type="datetime-local" value={bitis} onChange={(e) => setBitis(e.target.value)} />
            </div>
          </div>
          <p className="aciklama soluk kucuk" style={{ margin: 0 }}>
            Saatler, oylama başlayana kadar değiştirilebilir. Başladıktan sonra yönetici dahil kimse değiştiremez.
          </p>
        </section>

        {/* ---------- 2. Bölgeler ---------- */}
        <section className="kart">
          <h2>2. Bölgeler</h2>
          <p className="soluk kucuk">
            Apartman veya kulüp gibi küçük seçimlerde tek bölge yeterlidir. Ülke seçiminde her seçim çevresi bir bölgedir.
            Görevli isteğe bağlıdır; atanmazsa seçmen listesini yönetici yükler.
          </p>
          {bolgeler.map((b, i) => (
            <div className="alt-kart" key={i}>
              <div className="alt-kart-baslik">
                <strong>Bölge {i + 1}</strong>
                {bolgeler.length > 1 && (
                  <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={() => bolgeSil(i)}>
                    Kaldır
                  </button>
                )}
              </div>
              <div className="iki-sutun">
                <div className="alan">
                  <label htmlFor={`bolge-${i}`}>Bölge adı</label>
                  <input id={`bolge-${i}`} type="text" value={b.ad} onChange={(e) => bolgeDegistir(i, "ad", e.target.value)} placeholder="ör. Ankara 1" />
                </div>
                <div className="alan">
                  <label htmlFor={`gorevli-${i}`}>Görevli adresi (isteğe bağlı)</label>
                  <input id={`gorevli-${i}`} type="text" value={b.gorevli} onChange={(e) => bolgeDegistir(i, "gorevli", e.target.value)} placeholder="0x…" />
                </div>
              </div>
            </div>
          ))}
          <button type="button" className="dugme dugme-ikincil bosluk-ust" onClick={() => setBolgeler([...bolgeler, { ad: "", gorevli: "" }])}>
            + Bölge ekle
          </button>
        </section>

        {/* ---------- 3. Pusulalar ---------- */}
        <section className="kart">
          <h2>3. Pusulalar</h2>
          <p className="soluk kucuk">
            Her pusula ayrı bir oylamadır. Seçmen, bölgesinde geçerli her pusulaya birer oy verir.
          </p>
          {pusulalar.map((p, i) => (
            <div className="alt-kart" key={i}>
              <div className="alt-kart-baslik">
                <strong>Pusula {i + 1}</strong>
                {pusulalar.length > 1 && (
                  <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={() => setPusulalar(pusulalar.filter((_, j) => j !== i))}>
                    Kaldır
                  </button>
                )}
              </div>
              <div className="iki-sutun">
                <div className="alan">
                  <label htmlFor={`baslik-${i}`}>Başlık</label>
                  <input id={`baslik-${i}`} type="text" value={p.baslik} onChange={(e) => pusulaDegistir(i, { baslik: e.target.value })} placeholder={p.tur === "referandum" ? "ör. Asansör yapılsın mı?" : "ör. Yönetici Seçimi"} />
                </div>
                <div className="alan">
                  <label htmlFor={`tur-${i}`}>Tür</label>
                  <select
                    id={`tur-${i}`}
                    value={p.tur}
                    onChange={(e) => pusulaDegistir(i, { tur: e.target.value, seceneklerMetni: e.target.value === "referandum" ? "Evet\nHayır" : "" })}
                  >
                    <option value="aday">Aday seçimi</option>
                    <option value="referandum">Referandum (Evet / Hayır)</option>
                  </select>
                </div>
              </div>

              {p.tur === "aday" ? (
                <div className="alan">
                  <label htmlFor={`secenek-${i}`}>Adaylar</label>
                  <textarea id={`secenek-${i}`} value={p.seceneklerMetni} onChange={(e) => pusulaDegistir(i, { seceneklerMetni: e.target.value })} placeholder={"Her satıra bir aday\nAli Yılmaz\nAyşe Demir"} />
                  <span className="aciklama">
                    Her satıra bir aday. En az 2, en fazla {EN_FAZLA_SECENEK}. Şu an: {secenekleriAyir(p.seceneklerMetni).length}
                  </span>
                </div>
              ) : (
                <div className="alan">
                  <span className="etiket">Seçenekler</span>
                  <div className="onay-kutulari">
                    <span>Evet · Hayır</span>
                    <label>
                      <input type="checkbox" checked={p.cekimser} onChange={(e) => pusulaDegistir(i, { cekimser: e.target.checked })} />
                      "Çekimser" seçeneği de olsun
                    </label>
                  </div>
                </div>
              )}

              <div className="alan" style={{ marginBottom: 0 }}>
                <span className="etiket">Geçerli olduğu bölgeler</span>
                <div className="onay-kutulari">
                  <label>
                    <input type="checkbox" checked={p.tumBolgeler} onChange={(e) => pusulaDegistir(i, { tumBolgeler: e.target.checked, bolgeler: [] })} />
                    Tüm bölgeler
                  </label>
                  {!p.tumBolgeler &&
                    bolgeler.map((b, j) => (
                      <label key={j}>
                        <input
                          type="checkbox"
                          checked={p.bolgeler.includes(j)}
                          onChange={(e) =>
                            pusulaDegistir(i, { bolgeler: e.target.checked ? [...p.bolgeler, j] : p.bolgeler.filter((x) => x !== j) })
                          }
                        />
                        {b.ad || `Bölge ${j + 1}`}
                      </label>
                    ))}
                </div>
              </div>
            </div>
          ))}
          <div className="satir bosluk-ust">
            <button type="button" className="dugme dugme-ikincil" onClick={() => setPusulalar([...pusulalar, yeniPusula("aday")])}>
              + Aday seçimi ekle
            </button>
            <button type="button" className="dugme dugme-ikincil" onClick={() => setPusulalar([...pusulalar, yeniPusula("referandum")])}>
              + Referandum ekle
            </button>
          </div>
        </section>

        {/* ---------- 4. Özet ve gönder ---------- */}
        <section className="kart">
          <h2>4. Oluştur</h2>
          <p>
            Bu seçimi kurmak için cüzdanınızda <strong>{islemSayisi} işlemi</strong> sırayla onaylayacaksınız (seçim, bölgeler,
            görevliler ve pusulalar ayrı ayrı kaydedilir). Seçmen listeleri daha sonra Görevli panelinden yüklenir.
          </p>
          {denendi && hatalar.length > 0 && (
            <HataKutusu>
              <strong>Lütfen şunları düzeltin:</strong>
              <ul className="hata-listesi">
                {hatalar.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </HataKutusu>
          )}
          {denendi && hatalar.length === 0 && (
            <div className="bilgi-kutusu basari">
              Form kurallara uygun. Blokzincire gönderme Aşama 6'da etkinleşecek.
            </div>
          )}
          <button type="submit" className="dugme bosluk-ust">
            Kontrol et ve oluştur
          </button>
        </section>
      </form>
    </>
  );
}
