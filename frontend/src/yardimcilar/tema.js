// Gece / gündüz teması
// "otomatik": bilgisayarın ayarına uyar · "gunduz": hep açık · "gece": hep koyu
// Seçim tarayıcıda hatırlanır (localStorage). Değişince "tema-degisti" olayı yayınlanır;
// grafikler bunu dinleyip yeni renklerle yeniden çizilir.

const ANAHTAR = "aciksandik-tema";
export const TEMALAR = ["otomatik", "gunduz", "gece"];

export function kayitliTema() {
  try {
    const t = localStorage.getItem(ANAHTAR);
    return TEMALAR.includes(t) ? t : "otomatik";
  } catch {
    return "otomatik";
  }
}

export function temayiUygula(tema) {
  const kok = document.documentElement;
  if (tema === "otomatik") kok.removeAttribute("data-tema");
  else kok.setAttribute("data-tema", tema);
  try {
    localStorage.setItem(ANAHTAR, tema);
  } catch {
    /* gizli sekme vb.: hatırlanmaz ama çalışır */
  }
  window.dispatchEvent(new Event("tema-degisti"));
}
