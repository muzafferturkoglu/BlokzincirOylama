// HIZLI BAŞLANGIÇ: şablon seçici ("Seçim oluştur" ve "Sandıklı seçim kur" ortak kullanır).
// Kartlar yerine tek bir liste: her satırda şablonun adı ve kısa açıklaması, sağında da seçince
// ne oluşacağının yapısı: bölge/sandık sayısı kadar küçük kutu, pusula sayısı kadar üst üste duran
// pusula kâğıdı (deste). Seçili satırın solunda siyah bir çizgi ve sağında onay işareti olur.

import { ArrowRight, Check } from "lucide-react";

const EN_COK_KUTU = 6;
const EN_COK_PUSULA = 5;

/**
 * @param {{ sablonlar: Array, secili: string|null, sec: (sb) => void, kilitli?: boolean,
 *           birim: string, yapi: (sb) => { sayi: number, pusula: number } }} p
 *   birim: "bölge" ya da "sandık"; yapi: şablondan bölge/sandık ve pusula sayısını verir.
 */
export default function SablonSecici({ sablonlar, secili, sec, kilitli = false, birim, yapi }) {
  return (
    <section className="sablonlar" aria-label="Hazır şablonlar">
      <div className="sablonlar-baslik">
        <strong>Hızlı başlangıç</strong>
        <span>Bir şablon seçin, sonra istediğiniz gibi düzenleyin.</span>
      </div>
      <ul className="sablon-listesi">
        {sablonlar.map((sb) => {
          const { sayi, pusula } = yapi(sb);
          const seciliMi = secili === sb.anahtar;
          return (
            <li key={sb.anahtar}>
              <button
                type="button"
                className={`sablon-satiri${seciliMi ? " secili" : ""}`}
                onClick={() => sec(sb)}
                disabled={kilitli}
                aria-pressed={seciliMi}
              >
                <span className="sablon-metin">
                  <span className="sablon-ad">{sb.ad}</span>
                  <span className="sablon-aciklama">{sb.aciklama}</span>
                </span>
                <span className="sablon-yapi">
                  <span className="sablon-kutular" aria-hidden="true">
                    {Array.from({ length: Math.min(sayi, EN_COK_KUTU) }, (_, i) => (
                      <i key={i} />
                    ))}
                  </span>
                  <span className="sablon-yapi-metin">
                    {sayi} {birim}
                  </span>
                  <span
                    className="sablon-deste"
                    aria-hidden="true"
                    style={{ "--n": Math.min(pusula, EN_COK_PUSULA) }}
                  >
                    {Array.from({ length: Math.min(pusula, EN_COK_PUSULA) }, (_, i) => (
                      <i key={i} style={{ "--i": i }} />
                    ))}
                  </span>
                  <span className="sablon-yapi-metin">{pusula} pusula</span>
                </span>
                <span className="sablon-isaret" aria-hidden="true">
                  {seciliMi ? (
                    <Check className="ikon" strokeWidth={3} />
                  ) : (
                    <ArrowRight className="ikon sablon-ok" />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
