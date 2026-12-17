// SANDIK · ANA SAYFA: sandık tutanağı yönteminin kısa anlatımı ve sandıklı seçimlerin listesi.

import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { sandikliSecimleriGetir, tutanakSayilari, ASAMA_ADLARI } from "../veri/sandik.js";
import { useVeri } from "../veri/useVeri.js";
import { HataKutusu, Yukleniyor } from "../bilesenler/Ortak.jsx";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

function SecimSatiri({ secim, sira }) {
  const t = tutanakSayilari(secim);
  const oran = t.toplam ? t.kesin / t.toplam : 0;
  return (
    <li style={{ "--sira": sira }}>
      <Link to={`/sandik/${secim.id}`} className="kart sandik-secim-karti">
        <div className="sandik-secim-sol">
          <span className={`sandik-asama ${secim.asama}`}>
            <i aria-hidden="true" /> {ASAMA_ADLARI[secim.asama]}
          </span>
          <h3>{secim.ad}</h3>
          <div className="kart-olcu">
            <span>
              <b>{secim.sandiklar.length}</b> sandık
            </span>
            <span>
              <b>{secim.pusulalar.length}</b> pusula
            </span>
            <span>
              <b>{sayi(secim.toplamSecmen)}</b> seçmen
            </span>
          </div>
        </div>
        <div className="sandik-secim-sag">
          {secim.asama === "sayim" || secim.asama === "bitti" ? (
            <>
              <small>Kesinleşen tutanak</small>
              <span className="sandik-secim-sayi">
                <b>{t.kesin}</b> / {t.toplam}
              </span>
              <span className="sonuc-katilim-cubuk" aria-hidden="true">
                <i style={{ width: `${oran * 100}%`, background: "var(--basari)" }} />
              </span>
              {/* Sayım bittiyse uyuşmazlık artık çözülemez: kaç tutanağın hiç kesinleşmediği yazılır */}
              {secim.asama === "bitti"
                ? t.kesinlesmedi > 0 && <small className="sandik-uyari">{t.kesinlesmedi} tutanak kesinleşmedi</small>
                : t.uyusmazlik > 0 && <small className="sandik-uyari">{t.uyusmazlik} uyuşmazlık</small>}
            </>
          ) : secim.asama === "iptal" ? (
            <>
              <small>Oylama yapılmadı</small>
              <span className="sandik-secim-tarih">Başlamadan iptal edildi</span>
            </>
          ) : (
            <>
              <small>{secim.asama === "hazirlik" ? "Oylama başlıyor" : "Oylama bitiyor"}</small>
              <span className="sandik-secim-tarih">
                {tarihSaat(secim.asama === "hazirlik" ? secim.baslangic : secim.bitis)}
              </span>
            </>
          )}
        </div>
        <span className="sandik-secim-ok" aria-hidden="true">
          <ArrowRight className="ikon" />
        </span>
      </Link>
    </li>
  );
}

export default function SandikListesi() {
  const { veri: secimler, hata } = useVeri(sandikliSecimleriGetir, [], 8000);
  return (
    <>
      <div className="sayfa-basligi sandik-baslik">
        <div className="etiket-mono soluk">Sandık tutanağı yöntemi</div>
        <h1>Kâğıtla oy, zincirde tutanak</h1>
        <p>
          Seçmenler sandığa kâğıtla oy atar; cüzdan gerekmez. Oylama bitince her sandığın kurulu oyları sayar ve
          sonucu zincire yazar. Tutanak, kurulun onay eşiği kadar üyesi (ör. üç kişilik kurulda ikisi) birebir aynı
          sayıları girince kesinleşir ve bir daha değiştirilemez.
        </p>
        <div className="satir">
          <Link to="/sandik/yeni" className="dugme">
            Sandıklı seçim kur <ArrowRight className="ikon" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section className="sonuc-pano sandik-farklar" aria-label="Doğrudan oyla farkı">
        <div className="sonuc-kpi">
          <div>
            <small>Seçmen</small>
            <span className="sandik-fark-baslik">Cüzdan gerekmez</span>
            <span className="ozet-baglam">Kâğıt pusula, kapalı oy kabini</span>
          </div>
          <div>
            <small>Gizlilik</small>
            <span className="sandik-fark-baslik">Oy kimseyle eşleşmez</span>
            <span className="ozet-baglam">Zincirde yalnızca sandık toplamı var</span>
          </div>
          <div>
            <small>Güvence</small>
            <span className="sandik-fark-baslik">Çoklu imzalı tutanak</span>
            <span className="ozet-baglam">Kurul aynı sayıda birleşmeli</span>
          </div>
        </div>
      </section>

      <section className="bolum sandik-liste-bolumu">
        <div className="bolum-basligi">
          <h2>Sandıklı seçimler</h2>
          {secimler && <span className="soluk kucuk">{secimler.length} seçim</span>}
        </div>
        {hata ? (
          <HataKutusu>{hata.message}</HataKutusu>
        ) : !secimler ? (
          <Yukleniyor />
        ) : secimler.length === 0 ? (
          <p className="soluk">Henüz sandıklı seçim yok.</p>
        ) : (
          <ul className="sandik-secim-listesi">
            {secimler.map((s, i) => (
              <SecimSatiri key={s.id} secim={s} sira={i} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
