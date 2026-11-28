// TAKVİME EKLE: seçimin başlangıç, bitiş ve (gizli oyda) zarf açma son anını
// Google Takvim'e ya da .ics dosyasıyla Apple/Outlook takvimine ekler.
// Tarayıcı bildirimi: site açıkken, ilgili andan 1 saat önce hatırlatır (sunucu gerekmez).

import { Bell, BellRing, CalendarPlus, ChevronDown, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { simdikiZaman } from "../veri/kaynak.js";
import { tarihSaat } from "../yardimcilar/bicim.js";

const BIR_SAAT = 3600;

/** Takvime eklenecek anlar: yalnızca henüz gelmemiş olanlar (ör. oylama başladıysa "başlıyor" eklenmez). */
function anlar(secim, simdi = simdikiZaman()) {
  const liste = [
    { ad: "Oylama başlıyor", zaman: secim.baslangic },
    { ad: "Oylama bitiyor", zaman: secim.bitis },
  ];
  if (secim.gizli) liste.push({ ad: "Zarf açma süresi bitiyor", zaman: secim.acmaBitis });
  return liste.filter((a) => a.zaman > simdi);
}

const icsZamani = (s) => new Date(s * 1000).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const kacis = (m) => m.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

function icsDosyasi(secim, adres) {
  const satirlar = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AcikSandik//TR", "CALSCALE:GREGORIAN"];
  for (const [i, a] of anlar(secim).entries()) {
    satirlar.push(
      "BEGIN:VEVENT",
      `UID:aciksandik-${secim.id}-${i}@aciksandik`,
      `DTSTAMP:${icsZamani(Math.floor(Date.now() / 1000))}`,
      `DTSTART:${icsZamani(a.zaman)}`,
      `DTEND:${icsZamani(a.zaman + 15 * 60)}`,
      `SUMMARY:${kacis(`${secim.ad}: ${a.ad}`)}`,
      `DESCRIPTION:${kacis(`AçıkSandık seçim sayfası: ${adres}`)}`,
      `URL:${adres}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT1H",
      "ACTION:DISPLAY",
      `DESCRIPTION:${kacis(a.ad)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  satirlar.push("END:VCALENDAR");
  return satirlar.join("\r\n");
}

function googleBaglantisi(secim, adres) {
  // Google tek etkinlik alır: henüz bitmemiş dönem (oylama ya da gizli seçimde zarf açma süresi)
  const zarfDonemi = secim.gizli && simdikiZaman() >= secim.bitis;
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${secim.ad} · ${zarfDonemi ? "zarf açma" : "oylama"}`,
    dates: zarfDonemi
      ? `${icsZamani(secim.bitis)}/${icsZamani(secim.acmaBitis)}`
      : `${icsZamani(secim.baslangic)}/${icsZamani(secim.bitis)}`,
    details: `AçıkSandık seçim sayfası: ${adres}`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export default function TakvimeEkle({ secim }) {
  const [acik, setAcik] = useState(false);
  const [bildirim, setBildirim] = useState(() => typeof Notification !== "undefined" && Notification.permission === "granted");
  const kap = useRef(null);
  const adres = `${window.location.origin}/secim/${secim.id}`;

  // Dışarı tıklayınca menüyü kapat
  useEffect(() => {
    if (!acik) return;
    const kapat = (e) => !kap.current?.contains(e.target) && setAcik(false);
    document.addEventListener("pointerdown", kapat);
    return () => document.removeEventListener("pointerdown", kapat);
  }, [acik]);

  // Bildirimler: site açıkken, her andan 1 saat önce (24 saat içindekiler için)
  useEffect(() => {
    if (!bildirim) return;
    const simdi = simdikiZaman();
    const zamanlayicilar = anlar(secim)
      .map((a) => ({ ...a, kalan: a.zaman - BIR_SAAT - simdi }))
      .filter((a) => a.kalan > 0 && a.kalan < 24 * BIR_SAAT)
      .map((a) =>
        setTimeout(() => new Notification(`${secim.ad}`, { body: `${a.ad}: 1 saat kaldı (${tarihSaat(a.zaman)})` }), a.kalan * 1000),
      );
    return () => zamanlayicilar.forEach(clearTimeout);
  }, [bildirim, secim]);

  const icsIndir = () => {
    const blob = new Blob([icsDosyasi(secim, adres)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aciksandik-secim-${secim.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setAcik(false);
  };

  const bildirimAc = async () => {
    if (typeof Notification === "undefined") return;
    const izin = await Notification.requestPermission();
    setBildirim(izin === "granted");
    setAcik(false);
  };

  if (secim.asama === "bitti" || secim.asama === "iptal" || anlar(secim).length === 0) return null;
  return (
    <div className="takvim" ref={kap}>
      <button type="button" className="afis-dugmesi" onClick={() => setAcik((a) => !a)} aria-expanded={acik}>
        <CalendarPlus className="ikon" aria-hidden="true" /> Takvime ekle <ChevronDown className="ikon" aria-hidden="true" />
      </button>
      {acik && (
        <div className="takvim-menu" role="menu">
          <a role="menuitem" href={googleBaglantisi(secim, adres)} target="_blank" rel="noreferrer" onClick={() => setAcik(false)}>
            Google Takvim
          </a>
          <button type="button" role="menuitem" onClick={icsIndir}>
            <Download className="ikon" aria-hidden="true" /> Apple / Outlook (.ics)
          </button>
          {typeof Notification !== "undefined" && (
            <button type="button" role="menuitem" className="takvim-bildirim" onClick={bildirimAc} disabled={bildirim}>
              {bildirim ? <BellRing className="ikon" aria-hidden="true" /> : <Bell className="ikon" aria-hidden="true" />}
              {bildirim ? "Bildirim açık (1 saat önce)" : "Tarayıcı bildirimi aç"}
            </button>
          )}
          <ul className="takvim-anlar">
            {anlar(secim).map((a) => (
              <li key={a.ad}>
                <strong>{a.ad}</strong>
                <span>{tarihSaat(a.zaman)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
