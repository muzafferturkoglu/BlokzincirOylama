// CÜZDANIM: bağlı cüzdanın oy hakkı olduğu tüm seçimler tek sayfada.
// Verilen oylar, bekleyen pusulalar, açılmayı bekleyen zarflar ve makbuzlar.
// Her şey zincirden okunur; hiçbir şey kaydedilmez.

import { ArrowRight, Lock, Receipt, Wallet } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { secimleriGetir, secimOylariniOku, secimZarflariniOku, secmenDurumuGetir } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { AsamaRozeti, GizliRozet, Yukleniyor, MetaMaskKur } from "../bilesenler/Ortak.jsx";
import { kisaAdres, sayi, tarihSaat } from "../yardimcilar/bicim.js";

/** Cüzdanın her seçimdeki durumu. Listede olmadığı seçimler atlanır. */
async function cuzdanOzeti(adres) {
  const secimler = await secimleriGetir();
  const satirlar = [];
  for (const s of secimler) {
    const d = await secmenDurumuGetir(s.id, adres);
    if (!d?.bolgeId) continue;
    const kucuk = adres.toLowerCase();
    const [oylar, zarflar] = await Promise.all([
      secimOylariniOku(s.id),
      s.gizli ? secimZarflariniOku(s.id) : Promise.resolve([]),
    ]);
    const benimOylar = oylar.filter((o) => o.secmen.toLowerCase() === kucuk);
    const benimZarflar = zarflar.filter((z) => z.secmen.toLowerCase() === kucuk);
    const kullanilan = s.gizli ? benimZarflar.length : benimOylar.length;
    satirlar.push({
      secim: s,
      bolge: s.bolgeler.find((b) => b.id === d.bolgeId)?.ad,
      gecerli: d.gecerliPusulalar.length,
      kullanilan,
      bekleyenPusula: s.asama === "oylama" ? Math.max(0, d.gecerliPusulalar.length - kullanilan) : 0,
      // Açılmamış zarflar: açma süresi dolduysa artık "bekleyen" değil, sayılmayan zarftır
      acilmamisZarf: s.gizli ? Math.max(0, benimZarflar.length - d.zarfiAcilanPusulalar.length) : 0,
      bekleyenZarf: s.gizli && s.asama !== "bitti" ? Math.max(0, benimZarflar.length - d.zarfiAcilanPusulalar.length) : 0,
      // Makbuz = sayılmış oyun işlem kodu (gizli oyda zarf açılınca oluşur); "Oyumu doğrula" bunu tanır
      makbuzlar: benimOylar.map((o) => o.islemKodu),
    });
  }
  return satirlar;
}

function SecimSatiri({ satir }) {
  const [makbuzAcik, setMakbuzAcik] = useState(false);
  const { secim: s } = satir;
  let eylem;
  if (satir.bekleyenPusula > 0)
    eylem = (
      <Link to={`/secim/${s.id}/oy-ver`} className="dugme dugme-kucuk">
        {satir.kullanilan > 0 ? "Kalan oyu ver" : "Oy ver"} <ArrowRight className="ikon" aria-hidden="true" />
      </Link>
    );
  else if (satir.acilmamisZarf > 0)
    eylem =
      s.asama === "acilis" ? (
        <Link to={`/secim/${s.id}/oy-ver`} className="dugme dugme-kucuk">
          Zarfımı aç <ArrowRight className="ikon" aria-hidden="true" />
        </Link>
      ) : s.asama === "bitti" ? (
        <span className="cuzdanim-zarf">
          <Lock className="ikon" aria-hidden="true" /> Açılmadı · süre doldu
        </span>
      ) : (
        <span className="cuzdanim-zarf">
          <Lock className="ikon" aria-hidden="true" /> Açma: {tarihSaat(s.bitis)}
        </span>
      );
  else if (satir.makbuzlar.length > 0)
    eylem = (
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setMakbuzAcik((a) => !a)} aria-expanded={makbuzAcik}>
        Makbuzlar ({satir.makbuzlar.length}) <Receipt className="ikon" aria-hidden="true" />
      </button>
    );

  return (
    <li className="cuzdanim-satir">
      <div className="cuzdanim-satir-ana">
        <div>
          <Link to={`/secim/${s.id}`} className="cuzdanim-ad">{s.ad}</Link>
          <div className="cuzdanim-meta">
            <AsamaRozeti asama={s.asama} />
            {s.gizli && <GizliRozet />}
            <span>
              {satir.bolge} · {satir.kullanilan}/{satir.gecerli} pusula
            </span>
          </div>
        </div>
        {eylem}
      </div>
      {makbuzAcik && (
        <ul className="cuzdanim-makbuzlar">
          {satir.makbuzlar.map((kod) => (
            <li key={kod}>
              <code>{kisaAdres(kod)}</code>
              <Link to={`/dogrula?kod=${kod}`}>Doğrula <ArrowRight className="ikon" aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Cuzdanim() {
  const { adres, cuzdanVar, bagla, baglantiyiKes, bekleniyor } = useCuzdan();
  const { veri: satirlar, yukleniyor, hata } = useVeri(() => (adres ? cuzdanOzeti(adres) : Promise.resolve(null)), [adres]);

  if (!adres)
    return (
      <>
        <div className="sayfa-basligi">
          <h1>Cüzdanım</h1>
          <p>Oy hakkınız olan seçimleri, verdiğiniz oyları ve makbuzlarınızı görmek için cüzdanınızı bağlayın.</p>
        </div>
        <div className="kart cuzdanim-bos">
          <Wallet className="ikon" aria-hidden="true" />
          {cuzdanVar ? (
            <button type="button" className="dugme" onClick={bagla} disabled={bekleniyor}>
              {bekleniyor ? "Bağlanıyor…" : "Cüzdan bağla"}
            </button>
          ) : (
            <MetaMaskKur />
          )}
        </div>
      </>
    );

  const toplam = (anahtar) => (satirlar ?? []).reduce((t, x) => t + x[anahtar], 0);
  return (
    <>
      <div className="sayfa-basligi cuzdanim-baslik">
        <span
          className="cuzdan-avatar cuzdanim-avatar"
          aria-hidden="true"
          style={{ "--a1": `hsl(${parseInt(adres.slice(2, 6), 16) % 360} 75% 55%)`, "--a2": `hsl(${parseInt(adres.slice(-4), 16) % 360} 70% 50%)` }}
        />
        <div>
          <h1>Cüzdanım</h1>
          <p className="cuzdanim-adres">{adres}</p>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={baglantiyiKes}>
            Bağlantıyı kes
          </button>
          <span className="kucuk soluk"> Site bu cüzdanı unutur; yeniden bağlanmak için “Cüzdan bağla”ya basmanız yeterli.</span>
        </div>
      </div>

      {hata ? (
        <div className="bilgi-kutusu hata">Bilgiler blokzincirden okunamadı: {hata.message}</div>
      ) : !satirlar ? (
        <Yukleniyor satir={4} />
      ) : satirlar.length === 0 ? (
        <div className="bilgi-kutusu">Bu cüzdan hiçbir seçimin seçmen listesinde yok.</div>
      ) : (
        <>
          <div className="cuzdanim-sayilar">
            <div><strong>{sayi(toplam("kullanilan"))}</strong><span>Verilen oy</span></div>
            <div className={toplam("bekleyenZarf") > 0 ? "vurgulu" : ""}><strong>{sayi(toplam("bekleyenZarf"))}</strong><span>Açılmayı bekleyen zarf</span></div>
            <div className={toplam("bekleyenPusula") > 0 ? "vurgulu" : ""}><strong>{sayi(toplam("bekleyenPusula"))}</strong><span>Bekleyen pusula</span></div>
          </div>
          <section className="bolum">
            <div className="bolum-basligi bolum-cizgili">
              <h2>Oy hakkım olan seçimler</h2>
              <span className="soluk kucuk">{satirlar.length} seçim</span>
            </div>
            <ul className="cuzdanim-liste kart">
              {satirlar.map((s) => (
                <SecimSatiri key={s.secim.id} satir={s} />
              ))}
            </ul>
            <p className="soluk kucuk">Bilgiler doğrudan blokzincirden okunur; bu sayfa hiçbir şey kaydetmez.</p>
          </section>
        </>
      )}
    </>
  );
}
