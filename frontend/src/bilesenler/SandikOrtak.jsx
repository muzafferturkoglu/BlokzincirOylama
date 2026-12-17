// SANDIK YÖNTEMİ · ORTAK PARÇALAR
// Sandık bölümünün sayfalarında kullanılan küçük parçalar. Görünüş, sitenin geri kalanıyla aynı
// sınıfları kullanır (durum satırı, tablo, kazanan kartı), böylece bölüm ayrı ama tanıdık durur.

import { Check, X } from "lucide-react";
import { ASAMA_ADLARI } from "../veri/sandik.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { MetaMaskKur } from "./Ortak.jsx";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

/** Aşamaya göre tek satırlık durum: renkli nokta + kısa açıklama (+ isteğe bağlı düğme). */
export function SandikAsamaSatiri({ secim, eylem }) {
  const metin = {
    hazirlik: `Oylama ${tarihSaat(secim.baslangic)} başlayacak. Sandıklar ve kurullar hazırlanıyor.`,
    oylama: `Seçmenler sandığa kâğıtla oy atıyor. Oylama ${tarihSaat(secim.bitis)} bitince kurullar tutanakları girer.`,
    sayim: `Kurullar tutanakları giriyor. Sayım ${tarihSaat(secim.sayimBitis)} tarihinde kapanır.`,
    bitti: "Sayım süresi doldu; kesinleşen tutanaklar sonuçtur.",
    iptal: "Bu seçim oylama başlamadan önce iptal edildi.",
  }[secim.asama];
  const ton = { oylama: "canli", sayim: "uyari", hazirlik: "uyari" }[secim.asama] ?? "";
  return (
    <div className={`genel-durum ${ton}`} role="status">
      <span className="genel-durum-nokta" aria-hidden="true" />
      <span className="genel-durum-metin">
        <strong>{ASAMA_ADLARI[secim.asama]}.</strong> {metin}
      </span>
      {eylem}
    </div>
  );
}

/** Bir sandığın bir pusuladaki tutanak durumu: kesin / uyuşmazlık / x/eşik onay / bekliyor. */
export function TutanakDurumu({ tutanak, esik }) {
  if (!tutanak) return <span className="soluk">—</span>;
  if (tutanak.kesin)
    return (
      <span className="sayim-durum ayni">
        <Check className="ikon" aria-hidden="true" strokeWidth={3} /> Kesinleşti
      </span>
    );
  if (tutanak.uyusmazlik)
    return (
      <span className="sayim-durum farkli">
        <X className="ikon" aria-hidden="true" strokeWidth={3} /> Uyuşmazlık
      </span>
    );
  if (tutanak.girenUye > 0)
    return (
      <span className="sandik-bekliyor">
        {tutanak.enCokOnay}/{esik} onay
      </span>
    );
  return <span className="soluk">Bekliyor</span>;
}

/** Seçeneğin solundaki daire: baş harfler; referandumda Evet için ✓, Hayır için ✗. */
function simge(ad, referandum) {
  const t = ad.trim();
  if (referandum && /^evet$/i.test(t)) return <Check className="ikon" aria-hidden="true" />;
  if (referandum && /^hay[ıi]r$/i.test(t)) return <X className="ikon" aria-hidden="true" />;
  return t
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join("")
    .toLocaleUpperCase("tr-TR");
}

const yuzde = (pay, payda) => (payda ? ((pay / payda) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) : "0");

/** Pusulanın (kesinleşen tutanaklardan toplanan) sonucu: kazanan kartı + sıralama. */
export function SandikSonucu({ pusula, ara }) {
  if (pusula.gecerli === 0) return <p className="soluk" style={{ margin: 0 }}>Henüz kesinleşen tutanak yok.</p>;
  const referandum = pusula.tur === "referandum";
  const sirali = pusula.secenekler.map((ad, i) => ({ ad, oy: pusula.sonuclar[i] })).sort((a, b) => b.oy - a.oy);
  const enYuksek = sirali[0].oy;
  const esitlik = sirali.filter((s) => s.oy === enYuksek).length > 1;
  const fark = esitlik ? 0 : enYuksek - (sirali[1]?.oy ?? 0);
  return (
    <div className="sonuc-kazanan-kabi">
      <div className={`sonuc-kazanan${esitlik ? " esitlik" : ""}`}>
        <span className="sonuc-avatar" aria-hidden="true">{esitlik ? "=" : simge(sirali[0].ad, referandum)}</span>
        <div className="sonuc-kazanan-metin">
          <small>{esitlik ? "Eşitlik" : ara ? "Şu an önde" : referandum ? "Sonuç" : "Kazanan"}</small>
          <b>{esitlik ? sirali.filter((s) => s.oy === enYuksek).map((s) => s.ad).join(" = ") : sirali[0].ad}</b>
          <span>
            {sayi(enYuksek)} oy{!esitlik && sirali.length > 1 && <> · ikinciden {sayi(fark)} oy önde</>}
          </span>
        </div>
        {!esitlik && (
          <div className="sonuc-kazanan-yuzde">
            <small>%</small>
            {yuzde(enYuksek, pusula.gecerli)}
          </div>
        )}
      </div>
      <ol className="sonuc-sira">
        {sirali.map((s, i) => (
          <li key={s.ad} className={!esitlik && i === 0 ? "birinci" : ""} style={{ "--sira": i }}>
            <span className="sonuc-avatar" aria-hidden="true">{simge(s.ad, referandum)}</span>
            <div className="sonuc-sira-govde">
              <div className="sonuc-sira-ust">
                <span className="sonuc-sira-ad">{s.ad}</span>
                <span className="sonuc-sira-oy">
                  {sayi(s.oy)} oy · <b>%{yuzde(s.oy, pusula.gecerli)}</b>
                </span>
              </div>
              <span className="sonuc-sira-cubuk" aria-hidden="true">
                <i style={{ width: `${(s.oy / pusula.gecerli) * 100}%` }} />
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Renkli nokta + kalın başlık + açıklama (+ isteğe bağlı düğme): sitenin ortak durum satırı. */
export function DurumSatiri({ ton = "", baslik, children, eylem }) {
  return (
    <div className={`genel-durum ${ton}`} role="status">
      <span className="genel-durum-nokta" aria-hidden="true" />
      <span className="genel-durum-metin">
        <strong>{baslik}</strong> {children}
      </span>
      {eylem}
    </div>
  );
}

/** Cüzdan kurulu / bağlı / doğru ağda değilse ne yapılacağını söyleyen satır; her şey tamamsa hiçbir şey göstermez. */
export function CuzdanGerekli({ amac = "Bu işlem" }) {
  const { cuzdanVar, adres, agDogru, bekleniyor, bagla, agiDegistir } = useCuzdan();
  if (!cuzdanVar)
    return (
      <DurumSatiri ton="uyari" baslik="Cüzdan bulunamadı." eylem={<MetaMaskKur />}>
        {amac} için tarayıcınızda MetaMask kurulu olmalı.
      </DurumSatiri>
    );
  if (!adres)
    return (
      <DurumSatiri
        ton="uyari"
        baslik="Cüzdan bağlı değil."
        eylem={
          <button className="dugme dugme-kucuk" onClick={bagla} disabled={bekleniyor}>
            Cüzdan bağla
          </button>
        }
      >
        Bağlanan hesap işlemleri imzalar.
      </DurumSatiri>
    );
  if (!agDogru)
    return (
      <DurumSatiri
        ton="uyari"
        baslik="Cüzdanınız başka bir ağda."
        eylem={
          <button className="dugme dugme-kucuk" onClick={agiDegistir}>
            Demo ağına geç
          </button>
        }
      >
        {amac} için demo ağına geçin.
      </DurumSatiri>
    );
  return null;
}
