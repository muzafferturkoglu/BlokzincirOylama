// Demo betiklerinin ortak yardımcıları
// -----------------------------------------------------------------------------
// - dagitim.json: kurulum betiğinin, sözleşme adresini ve demo bilgilerini yazdığı dosya.
//   Diğer demo betikleri (ve ileride web sitesi) bu dosyayı okur.
// - Merkle yardımcıları: listeden parmak izi ve kanıt üretmek için.
// - Zincirden liste okuma: seçmen listesini zincirdeki NOTLARDAN yeniden kurar
//   (web sitesinin yapacağı işin aynısı).
// -----------------------------------------------------------------------------

import { StandardMerkleTree } from "@openzeppelin/merkle-tree";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const buKlasor = dirname(fileURLToPath(import.meta.url));
export const DAGITIM_DOSYASI = resolve(buKlasor, "../../demo-cikti/dagitim.json");
/** Web sitesinin okuduğu bağlantı bilgisi (sözleşme adresi + ABI). */
export const SITE_DAGITIM_DOSYASI = resolve(buKlasor, "../../../frontend/public/dagitim.json");

/** Web sitesi için bağlantı bilgisini yazar. Site bu dosyayı açılışta okur. */
export function siteIcinYaz(veri) {
  mkdirSync(dirname(SITE_DAGITIM_DOSYASI), { recursive: true });
  writeFileSync(SITE_DAGITIM_DOSYASI, JSON.stringify(veri, null, 2), "utf8");
}

/** Gizli seçimde örnek zarfların açma kodları (yalnızca bu bilgisayarda; demo:zarflari-ac kullanır). */
export const ZARF_DOSYASI = resolve(buKlasor, "../../demo-cikti/zarflar.json");

/** Tek işlemde yayınlanacak en fazla adres sayısı. */
export const PARCA = 500;

export function dagitimiYaz(veri) {
  mkdirSync(dirname(DAGITIM_DOSYASI), { recursive: true });
  writeFileSync(DAGITIM_DOSYASI, JSON.stringify(veri, null, 2), "utf8");
}

export function dagitimiOku() {
  if (!existsSync(DAGITIM_DOSYASI)) {
    throw new Error("Önce demo kurulmalı:  npm run demo:kur");
  }
  return JSON.parse(readFileSync(DAGITIM_DOSYASI, "utf8"));
}

/** Kayıtlı sözleşmeye bağlanır ve dağıtım bilgisini döndürür. */
export async function platformaBaglan(ethers) {
  const dagitim = dagitimiOku();
  const kod = await ethers.provider.getCode(dagitim.sozlesmeAdresi);
  if (kod === "0x") {
    throw new Error(
      "Sözleşme bu ağda bulunamadı. Demo ağı yeniden başlatılmış olabilir; önce  npm run demo:kur  çalıştırın.",
    );
  }
  const platform = await ethers.getContractAt("OylamaPlatformu", dagitim.sozlesmeAdresi);
  return { platform, dagitim };
}

// ---- Merkle ----

export function agacKur(adresler) {
  return StandardMerkleTree.of(adresler.map((a) => [a]), ["address"]);
}

/** Adresin kanıtını verir; listede yoksa null. */
export function kanit(agac, adres) {
  for (const [i, [a]] of agac.entries()) {
    if (a.toLowerCase() === adres.toLowerCase()) return agac.getProof(i);
  }
  return null;
}

// ---- Seçmen listesi ----

/** Listeyi başlatır ve adresleri parça parça yayınlar (yetkili hesabıyla). */
export async function listeyiYukle(platform, yetkili, bolgeId, adresler) {
  const agac = agacKur(adresler);
  await (await platform.connect(yetkili).secmenListesiBaslat(bolgeId, agac.root, adresler.length)).wait();
  for (let i = 0; i < adresler.length; i += PARCA) {
    await (await platform.connect(yetkili).secmenleriYayinla(bolgeId, adresler.slice(i, i + PARCA))).wait();
  }
  return agac;
}

/**
 * Bir bölgenin GÜNCEL seçmen listesini zincirdeki notlardan yeniden kurar.
 * Web sitesi de aynısını yapacak: sözleşmeden liste sürümünü okur, o sürümün
 * "SecmenlerYayinlandi" notlarını toplar ve Merkle ağacını yeniden hesaplar.
 */
export async function listeyiZincirdenOku(platform, bolgeId, baslangicBlogu = 0) {
  const bolge = await platform.bolgeler(bolgeId);
  const filtre = platform.filters.SecmenlerYayinlandi(bolgeId, bolge.listeSurumu);
  const notlar = await platform.queryFilter(filtre, baslangicBlogu);
  const adresler = notlar.flatMap((n) => [...n.args.adresler]);
  const agac = agacKur(adresler);
  return {
    adresler,
    agac,
    tutarli: agac.root === bolge.merkleKoku && BigInt(adresler.length) === bolge.secmenSayisi,
  };
}

export const tarih = (saniye) =>
  new Date(Number(saniye) * 1000).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "medium" });
