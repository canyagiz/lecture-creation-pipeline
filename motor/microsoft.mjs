// Ücretsiz ses: Microsoft Edge'in "sesli oku" hizmeti (msedge-tts paketi). Anahtar istemez.
// Resmi, garantili bir ürün değildir; Microsoft değiştirirse çalışmayı durdurabilir.
import { writeFileSync } from "node:fs";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { Hata } from "./ortak.mjs";

export const kimlik = (a) => [a.microsoft_sesi, a.microsoft_hizi];

const kac = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const oz = (w) => w.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]/gu, "");

async function iste(metin, ayar) {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(ayar.microsoft_sesi, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
    const { audioStream, metadataStream } = tts.toStream(kac(metin), { rate: ayar.microsoft_hizi || "+0%" });
    const ses = [];
    const isaretler = [];
    await new Promise((tamam, hata) => {
      audioStream.on("data", (d) => ses.push(d));
      metadataStream?.on("data", (d) => {
        for (const m of JSON.parse(d.toString()).Metadata ?? []) {
          if (m.Type === "WordBoundary") {
            isaretler.push({ kelime: m.Data.text.Text, basla: Math.round(m.Data.Offset / 10000), bitir: Math.round((m.Data.Offset + m.Data.Duration) / 10000) });
          }
        }
      });
      audioStream.on("end", tamam);
      audioStream.on("error", hata);
    });
    if (!ses.length || !isaretler.length) throw new Error("ses ya da kelime zamanı gelmedi");
    return { ses: Buffer.concat(ses), isaretler };
  } finally {
    tts.close();
  }
}

/** Metindeki kelimeleri hizmetin kelime işaretleriyle eşler. */
function hizala(kelimeler, isaretler) {
  let k = 0;
  const zaman = kelimeler.map((kelime) => {
    const hedef = oz(kelime);
    let alinan = "", basla = null, bitir = null;
    while (k < isaretler.length && alinan.length < hedef.length) {
      const parca = oz(isaretler[k].kelime);
      if (alinan && !hedef.startsWith(alinan + parca)) break;
      alinan += parca;
      basla ??= isaretler[k].basla;
      bitir = isaretler[k].bitir;
      k++;
    }
    return { basla, bitir };
  });
  return zaman.map((z, i) => z.basla ?? zaman.slice(0, i).reverse().find((x) => x.bitir !== null)?.bitir ?? 0);
}

export async function seslendir(metin, mp3, ayar) {
  let son;
  for (let deneme = 0; deneme < 5; deneme++) {
    try {
      const { ses, isaretler } = await iste(metin, ayar);
      writeFileSync(mp3, ses);
      return hizala(metin.split(" "), isaretler);
    } catch (e) {
      son = e;
      await new Promise((t) => setTimeout(t, 3000));
    }
  }
  throw new Hata(`Microsoft sesi alınamadı (internet bağlantısını kontrol edin): ${son?.message ?? son}`);
}
