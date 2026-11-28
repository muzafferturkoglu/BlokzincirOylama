// BLOK GEZGİNİ: canlı blok şeridinde bir bloğa tıklayınca sağdan açılan panel.
// Bloğun saatini, kendi kodunu, bağlandığı önceki bloğun kodunu ve içindeki işlemleri gösterir.
// "← önceki blok" ile zincirde geriye doğru gezilebilir: blokların birbirine nasıl bağlandığı görülür.

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { blokAyrintisi, sonBlokNumarasi } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { kisaAdres, tarihSaat } from "../yardimcilar/bicim.js";
import { KopyalaDugmesi, Yukleniyor } from "./Ortak.jsx";
import Terim from "./Terim.jsx";

// Sözleşme işlevlerinin sade adları
const ISLEV_ADLARI = {
  secimOlustur: "Seçim oluşturuldu",
  secimSaatleriniGuncelle: "Seçim saatleri değişti",
  secimiIptalEt: "Seçim iptal edildi",
  bolgeEkle: "Bölge eklendi",
  bolgeGorevlisiAta: "Görevli atandı",
  secmenListesiBaslat: "Seçmen listesi başlatıldı",
  secmenleriYayinla: "Seçmen adresleri kaydedildi",
  pusulaEkle: "Pusula eklendi",
  pusulayiGuncelle: "Pusula güncellendi",
  oyVer: "Oy",
  gizliSecimOlustur: "Kapalı zarflı seçim oluşturuldu",
  zarfAt: "Kapalı zarf atıldı",
  zarfAc: "Zarf açıldı · oy sayıldı",
};

const kisaKod = (k) => `${k.slice(0, 10)}…${k.slice(-6)}`;

export default function BlokPaneli({ blokNo, kapat, degistir }) {
  const { veri: blok, hata } = useVeri(() => blokAyrintisi(blokNo), [blokNo]);
  // Zincirin ucu: "Sonraki blok" yalnızca var olan bir bloğa götürür
  const { veri: sonBlok } = useVeri(sonBlokNumarasi, [], 3000);

  useEffect(() => {
    const tus = (e) => e.key === "Escape" && kapat();
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [kapat]);

  // Panel sayfanın en üst katmanına (body) çizilir; animasyonlu bölümlerin içinde kalıp kaymasın
  return createPortal(
    <div className="blok-paneli-arka" onClick={kapat}>
      <aside
        className="blok-paneli"
        role="dialog"
        aria-modal="true"
        aria-label={`Blok ${blokNo}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="blok-paneli-ust">
          <div>
            <div className="etiket-mono soluk">
              <Terim ad="blok">Blok</Terim>
            </div>
            <div className="blok-paneli-no">#{blokNo}</div>
          </div>
          <button type="button" className="blok-paneli-kapat" onClick={kapat} aria-label="Paneli kapat">
            <X className="ikon" aria-hidden="true" />
          </button>
        </div>

        {hata && (
          <div className="bilgi-kutusu hata">
            Blok okunamadı: {hata.message}
            {sonBlok != null && blokNo > sonBlok && (
              <div className="bosluk-ust">
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => degistir(sonBlok)}>
                  Son bloğa git (#{sonBlok})
                </button>
              </div>
            )}
          </div>
        )}
        {!blok && !hata && <Yukleniyor satir={4} />}
        {blok && blok.no === blokNo && (
          <div key={blok.no} className="blok-paneli-govde">
            <dl className="blok-bilgi">
              <div>
                <dt>Zaman</dt>
                <dd>{tarihSaat(blok.zaman)}</dd>
              </div>
              <div>
                <dt>Bu bloğun kodu</dt>
                <dd className="kod-satiri">
                  <code>{kisaKod(blok.kod)}</code>
                  <KopyalaDugmesi metin={blok.kod} etiket="Blok kodunu kopyala" />
                </dd>
              </div>
            </dl>

            {/* Zincir bağı: bu blok, önceki bloğun kodunu içinde taşır */}
            {blok.no > 0 && (
              <div className="zincir-bagi">
                <button type="button" className="zincir-bagi-dugme" onClick={() => degistir(blok.no - 1)}>
                  <ArrowLeft className="ikon" aria-hidden="true" /> #{blok.no - 1}
                </button>
                <div className="zincir-bagi-metin">
                  <span className="etiket-mono soluk">Önceki bloğa bağlı</span>
                  <code>{kisaKod(blok.oncekiKod)}</code>
                  <span className="soluk kucuk">
                    Bu blok, önceki bloğun kodunu içinde taşır. Eski bir blok değişirse kodu da değişir ve zincir kopar;
                    bu yüzden kayıtlar sonradan değiştirilemez.
                  </span>
                </div>
              </div>
            )}

            <div className="etiket-mono soluk blok-islem-baslik">
              {blok.islemler.length === 0 ? "Bu blok boş: içinde işlem yok" : `${blok.islemler.length} işlem`}
            </div>
            <ul className="blok-islemleri">
              {blok.islemler.map((t, i) => (
                <li key={t.kod} className={`blok-islemi tur-${t.tur}`} style={{ "--sira": i }}>
                  <span className="blok-islemi-tur">
                    {t.tur === "oy" ? "Oy" : t.tur === "sozlesme" ? ISLEV_ADLARI[t.islev] ?? "Sözleşme işlemi" : "Diğer işlem"}
                  </span>
                  <span className="soluk kucuk">
                    Gönderen <code>{kisaAdres(t.kimden)}</code>
                    {t.oy && <> · Seçim {String(t.oy.secimId).padStart(3, "0")}</>}
                  </span>
                  {t.oy && (
                    <Link to={`/dogrula?kod=${t.kod}`} className="blok-islemi-baglanti" onClick={kapat}>
                      Oyu doğrula <ArrowRight className="ikon" aria-hidden="true" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {sonBlok != null && blok.no >= sonBlok ? (
              <p className="soluk kucuk" role="status">
                Bu, zincirin en son bloğu. Yeni blok eklenince “Sonraki blok” düğmesi açılır.
              </p>
            ) : (
              <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => degistir(blok.no + 1)}>
                Sonraki blok #{blok.no + 1} <ArrowRight className="ikon" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}
