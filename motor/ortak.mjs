// Motorun ortak parçaları: ayarlar, proje klasörü, anlatım metni (metin.txt).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const AYAR_DOSYASI = join(KOK, "ayarlar.txt");
export const AYAR_ORNEGI = join(KOK, "ayarlar.ornek.txt");
export const GIZLI_AYARLAR = ["elevenlabs_api_anahtari"];

export class Hata extends Error {}

export function calistir(ana) {
  ana(process.argv.slice(2)).catch((e) => {
    console.error(e instanceof Hata ? `HATA: ${e.message}` : e);
    process.exit(1);
  });
}

/** "--ad deger" ve "--bayrak" seçeneklerini ayırır. */
export function secenekler(args) {
  const bos = [];
  const s = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith("--")) bos.push(args[i]);
    else if (args[i + 1] && !args[i + 1].startsWith("--")) s[args[i].slice(2)] = args[++i];
    else s[args[i].slice(2)] = true;
  }
  return { bos, s };
}

const satirlar = (dosya) => readFileSync(dosya, "utf8").replace(/^﻿/, "").split(/\r?\n/);

function ayarOku(dosya) {
  const a = {};
  if (!existsSync(dosya)) return a;
  for (const satir of satirlar(dosya)) {
    const m = satir.match(/^\s*([a-z0-9_]+)\s*=\s*(.*?)\s*$/i);
    if (m) a[m[1]] = m[2].replace(/^["'“”‘’]+|["'“”‘’]+$/g, "").trim();
  }
  return a;
}

export function ayarlar() {
  return { ...ayarOku(AYAR_ORNEGI), ...ayarOku(AYAR_DOSYASI) };
}

/** Tek bir ayarı değiştirir; diğer satırlara (anahtar dahil) dokunmaz. */
export function ayarYaz(ad, deger) {
  const metin = readFileSync(AYAR_DOSYASI, "utf8");
  const re = new RegExp(`^(\\s*${ad}\\s*=).*$`, "m");
  writeFileSync(AYAR_DOSYASI, re.test(metin) ? metin.replace(re, `$1 ${deger}`) : `${metin.trimEnd()}\n${ad} = ${deger}\n`);
}

/** "ornek" -> projeler/ornek; klasör yolu da verilebilir (ornekler/mitokondri). */
export function projeBul(ad) {
  if (!ad) throw new Hata("Proje adı verilmedi. Örnek: node motor/ses.mjs ornekler/mitokondri");
  const yol = [resolve(KOK, ad), join(KOK, "projeler", ad)].find((p) => existsSync(join(p, "metin.txt")));
  if (!yol) throw new Hata(`"${ad}" projesinde metin.txt bulunamadı (projeler/${ad}/metin.txt olmalı).`);
  return { yol, ad: basename(yol), uretim: join(yol, "uretim") };
}

/**
 * Bir satır -> parçalar. {ekranda}, {ekranda|microsoft okunuşu} veya {ekranda|microsoft okunuşu|elevenlabs okunuşu}.
 * İşaretlenen parça altyazıda renkli terim olarak görünür.
 */
function satirCoz(satir, saglayici) {
  const parcalar = [];
  let i = 0;
  while (i < satir.length) {
    if (/\s/.test(satir[i])) { i++; continue; }
    let ekran, okunus, terim = false;
    if (satir[i] === "{") {
      const son = satir.indexOf("}", i);
      if (son < 0) throw new Hata(`Kapanmayan { işareti: ${satir}`);
      const [e, ms, el] = satir.slice(i + 1, son).split("|");
      ekran = e;
      okunus = (saglayici === "elevenlabs" ? el : ms) || e;
      terim = true;
      i = son + 1;
    } else {
      ekran = okunus = satir.slice(i).match(/^[^\s{]+/)[0];
      i += ekran.length;
    }
    const ek = satir.slice(i).match(/^[^\s{]*/)[0];
    i += ek.length;
    let okunan = okunus + ek;
    if (saglayici === "elevenlabs") okunan = okunan.replaceAll(":", "."); // iki nokta bu seste tuhaf okunuyor
    parcalar.push({ d: ekran + ek, term: terim, okunan: okunan.split(/\s+/).filter(Boolean) });
  }
  return parcalar;
}

/** metin.txt: "== kimlik | Başlık" ile sahne açılır, her satır bir altyazı cümlesidir, "#" yorumdur. */
export function metinOku(proje, saglayici) {
  const sahneler = [];
  for (const ham of satirlar(join(proje.yol, "metin.txt"))) {
    const satir = ham.trim();
    if (!satir || satir.startsWith("#")) continue;
    if (satir.startsWith("==")) {
      const [id, ...baslik] = satir.slice(2).split("|");
      const kimlik = id.trim();
      if (!/^[a-z0-9_]+$/.test(kimlik)) throw new Hata(`Sahne kimliği yalnız küçük İngilizce harf, rakam ve _ içerebilir: "${kimlik}"`);
      if (sahneler.some((s) => s.id === kimlik)) throw new Hata(`Aynı sahne kimliği iki kez: ${kimlik}`);
      sahneler.push({ id: kimlik, baslik: baslik.join("|").trim(), cumleler: [] });
    } else {
      if (!sahneler.length) throw new Hata("metin.txt ilk sahne satırıyla (== kimlik | Başlık) başlamalı.");
      sahneler.at(-1).cumleler.push(satirCoz(satir, saglayici));
    }
  }
  for (const s of sahneler) {
    if (!s.cumleler.length) throw new Hata(`Boş sahne: ${s.id}`);
    s.okunacak = s.cumleler.flatMap((c) => c.flatMap((p) => p.okunan)).join(" ");
  }
  if (!sahneler.length) throw new Hata("metin.txt içinde sahne yok.");
  return sahneler;
}

/** Remotion komut satırı aracı (ffmpeg ve ffprobe onun içinde gelir; ayrıca kurulum gerekmez). */
export function remotion(args, secenek = {}) {
  const cli = join(KOK, "node_modules", "@remotion", "cli", "remotion-cli.js");
  return execFileSync(process.execPath, [cli, ...args], { cwd: KOK, encoding: "utf8", maxBuffer: 1 << 26, ...secenek });
}

export function sureMs(mp3) {
  const cikti = remotion(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]);
  const s = parseFloat(cikti.trim().split(/\r?\n/).at(-1));
  if (!Number.isFinite(s)) throw new Hata(`Ses süresi okunamadı: ${mp3}`);
  return Math.round(s * 1000);
}
