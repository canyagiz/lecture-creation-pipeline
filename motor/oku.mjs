// ders-malzemeleri klasöründeki her şeyi tarar. Word ve PowerPoint dosyalarının yazısını ve resimlerini çıkarır.
//   node motor/oku.mjs <proje-adi> [--klasor alt-klasor]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { unzipSync } from "fflate";
import { calistir, Hata, KOK, secenekler } from "./ortak.mjs";

const METIN = [".txt", ".md", ".csv", ".html", ".tex"];
const DOGRUDAN = [".pdf", ".png", ".jpg", ".jpeg", ".gif", ".webp"];
const ESKI = [".doc", ".rtf", ".odt", ".ppt", ".pages", ".key", ".odp", ".heic"];
const RESIM = /\.(png|jpe?g|gif|webp)$/i;

const varliklar = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, "&");

/** Office XML: paragraf başına bir satır. */
const paragraflar = (xml) => xml.split(/<\/(?:w|a):p>/).map((p) =>
  varliklar([...p.matchAll(/<(?:w|a):t(?:\s[^>]*)?>([^<]*)<\/(?:w|a):t>/g)].map((m) => m[1]).join(""))).filter((s) => s.trim());

const sira = (a, b) => a.localeCompare(b, "tr", { numeric: true });

function office(dosya, cikti) {
  const zip = unzipSync(readFileSync(dosya));
  // slaytlar sırayla, konuşmacı notları sonda
  const adlar = Object.keys(zip).sort((a, b) => a.includes("notesSlides") - b.includes("notesSlides") || sira(a, b));
  const oku = (a) => new TextDecoder().decode(zip[a]);
  const bolumler = [];
  for (const a of adlar) {
    if (a === "word/document.xml" || a === "word/footnotes.xml") bolumler.push(...paragraflar(oku(a)));
    const slayt = a.match(/^ppt\/(slides\/slide|notesSlides\/notesSlide)(\d+)\.xml$/);
    if (slayt) bolumler.push(`\n--- ${slayt[1].startsWith("notes") ? "konuşmacı notu" : "slayt"} ${slayt[2]} ---`, ...paragraflar(oku(a)));
  }
  const resimler = adlar.filter((a) => /^(word|ppt)\/media\//.test(a) && RESIM.test(a));
  if (resimler.length) mkdirSync(cikti, { recursive: true });
  for (const a of resimler) writeFileSync(join(cikti, basename(a)), zip[a]);
  return { yazi: bolumler.join("\n"), resim: resimler.length };
}

calistir(async (args) => {
  const { bos, s } = secenekler(args);
  const ad = bos[0];
  if (!ad || !/^[a-z0-9-]+$/.test(ad)) throw new Hata("Proje adı küçük İngilizce harf, rakam ve - ile yazılmalı. Örnek: hucre-zari");
  const kaynak = join(KOK, "ders-malzemeleri", typeof s.klasor === "string" ? s.klasor : "");
  if (!existsSync(kaynak)) throw new Hata(`Klasör yok: ${kaynak}`);
  const hedef = join(KOK, "projeler", ad, "kaynak");
  const rapor = [];
  let n = 0;
  const girdiler = readdirSync(kaynak, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && !d.name.startsWith(".") && !d.name.startsWith("~$") && d.name !== "BURAYA-DOSYALARI-AT.txt")
    .map((d) => join(d.parentPath ?? d.path, d.name))
    .sort(sira);
  if (!girdiler.length) throw new Hata("ders-malzemeleri klasörü boş. Dosyaları oraya sürükleyin.");
  mkdirSync(hedef, { recursive: true });
  for (const dosya of girdiler) {
    const yer = relative(KOK, dosya).replaceAll("\\", "/");
    const tur = extname(dosya).toLowerCase();
    const no = String(++n).padStart(2, "0");
    if (tur === ".docx" || tur === ".pptx") {
      try {
        const { yazi, resim } = office(dosya, join(hedef, `${no}-resimler`));
        writeFileSync(join(hedef, `${no}.txt`), `Kaynak: ${yer}\n\n${yazi}\n`);
        rapor.push(`${yer} -> projeler/${ad}/kaynak/${no}.txt (${yazi.length} harf${resim ? `, ${resim} resim: kaynak/${no}-resimler` : ""})`);
      } catch (e) {
        rapor.push(`${yer} -> AÇILAMADI (${e.message}); kullanıcıdan PDF olarak kaydetmesini iste`);
      }
    } else if (METIN.includes(tur)) rapor.push(`${yer} -> doğrudan oku`);
    else if (DOGRUDAN.includes(tur)) rapor.push(`${yer} -> Read aracıyla doğrudan oku (${(statSync(dosya).size / 1e6).toFixed(1)} MB)`);
    else if (ESKI.includes(tur)) rapor.push(`${yer} -> bu biçim doğrudan okunamıyor; macOS'ta dönüştür (textutil -convert txt, resim için sips) ya da kullanıcıdan PDF iste`);
    else rapor.push(`${yer} -> kullanılmıyor (${basename(dosya)}); kullanıcıya söyle`);
  }
  writeFileSync(join(hedef, "liste.txt"), rapor.join("\n") + "\n");
  console.log(rapor.join("\n"));
});
