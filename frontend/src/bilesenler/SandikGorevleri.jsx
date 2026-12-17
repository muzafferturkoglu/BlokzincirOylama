// CÜZDANIM · SANDIK KURULU GÖREVLERİ
// Bağlı cüzdan bir sandık kurulundaysa: sayfanın üstünde "girmeniz gereken tutanak var" uyarısı,
// altta da görevli olduğu sandıklar ve her pusuladaki durum. Veriyi Cüzdanım bir kez okur
// (veri/sandik.js → kurulGorevleri); cüzdan hiçbir kurulda değilse ya da sandık bölümü kurulmamışsa
// bu parçalar hiçbir şey göstermez.

import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { ASAMA_ADLARI } from "../veri/sandik.js";
import { TutanakDurumu } from "./SandikOrtak.jsx";

/** Bir pusuladaki görevin kısa açıklaması. */
function gorevMetni(g, secim) {
  if (g.tutanak.kesin) return null;
  if (secim.asama === "hazirlik" || secim.asama === "oylama") return "Oylama bitince tutanak girilecek";
  if (secim.asama === "bitti") return "Sayım süresi doldu";
  if (!g.girdi) return "Tutanağı girmeniz gerekiyor";
  if (g.tutanak.uyusmazlik) return "Uyuşmazlık var; sayıları kontrol edin";
  return "Girdiniz; diğer üyeler bekleniyor";
}

/** Bir sandığın tutanak sayfası (birden çok sandık kurulundaysanız o sandık seçili açılır). */
const tutanakYolu = (g) => `/sandik/${g.secim.id}/tutanak?sandik=${g.sandik.id}`;

/** Sayfanın üstündeki uyarı: sayım sürüyor ve bu cüzdanın girmesi gereken tutanak var. */
export function KurulGorevUyarisi({ gorevler }) {
  const bekleyen = (gorevler ?? []).filter((g) => g.bekleyen > 0);
  if (bekleyen.length === 0) return null;
  return (
    <div className="genel-durum uyari sandik-gorev-uyari" role="status">
      <span className="genel-durum-nokta" aria-hidden="true" />
      <span className="genel-durum-metin">
        <strong>Girmeniz gereken tutanak var.</strong>{" "}
        {bekleyen.map((g, i) => (
          <span key={`${g.secim.id}-${g.sandik.id}`}>
            {i > 0 && ", "}
            <Link to={tutanakYolu(g)}>
              {g.sandik.ad} ({g.secim.ad})
            </Link>
          </span>
        ))}{" "}
        sandık kurulundasınız ve sayım sürüyor.
      </span>
      <Link to={tutanakYolu(bekleyen[0])} className="dugme dugme-kucuk">
        Tutanak gir <ArrowRight className="ikon" aria-hidden="true" />
      </Link>
    </div>
  );
}

/** Görevli olunan sandıklar ve her pusuladaki tutanak durumu. */
export default function SandikGorevleri({ gorevler }) {
  if (!gorevler || gorevler.length === 0) return null;
  return (
    <section className="bolum cuzdanim-bolum sandik-gorevleri">
      <div className="bolum-basligi">
        <h2>Sandık kurulu görevlerim</h2>
        <span className="soluk kucuk">{gorevler.length} sandık</span>
      </div>
      <div className="kart sayim-kart">
        <table className="sayim-tablosu" style={{ marginTop: 0 }}>
          <thead>
            <tr>
              <th>Seçim ve sandık</th>
              <th>Pusula</th>
              <th className="sayi">Durum</th>
            </tr>
          </thead>
          {gorevler.map((g) => (
            <tbody key={`${g.secim.id}-${g.sandik.id}`}>
              {g.pusulalar.map((x, i) => (
                <tr key={x.pusula.id}>
                  {i === 0 && (
                    <td rowSpan={g.pusulalar.length} className="sandik-gorev-secim">
                      <Link to={`/sandik/${g.secim.id}`}>{g.secim.ad}</Link>
                      <span>
                        {g.sandik.ad} · {ASAMA_ADLARI[g.secim.asama]}
                      </span>
                      {g.bekleyen > 0 && (
                        <Link to={tutanakYolu(g)} className="sandik-gorev-git">
                          Tutanak gir <ArrowRight className="ikon" aria-hidden="true" />
                        </Link>
                      )}
                    </td>
                  )}
                  <td>
                    {x.pusula.baslik}
                    {gorevMetni(x, g.secim) && (
                      <span className={`sandik-gorev-not${x.bekliyor ? " bekliyor" : ""}`}>{gorevMetni(x, g.secim)}</span>
                    )}
                  </td>
                  <td className="sayi">
                    <TutanakDurumu tutanak={x.tutanak} esik={g.secim.onayEsigi} asama={g.secim.asama} />
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}
