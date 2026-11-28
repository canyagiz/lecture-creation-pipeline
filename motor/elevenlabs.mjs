// Ücretli ses: ElevenLabs (kullanıcının kendi ses kopyası). Anahtar ayarlar.txt içinden okunur, ekrana yazılmaz.
import { readFileSync, writeFileSync } from "node:fs";
import { Hata } from "./ortak.mjs";

const API = "https://api.elevenlabs.io/v1";

export const kimlik = (a) => [a.elevenlabs_ses_kimligi, a.elevenlabs_model, a.dil];

function anahtar(ayar) {
  if (!ayar.elevenlabs_api_anahtari) {
    throw new Hata("ayarlar.txt içinde elevenlabs_api_anahtari boş. README'deki ElevenLabs bölümüne bakın.");
  }
  return ayar.elevenlabs_api_anahtari;
}

async function istek(ayar, yol, secenek = {}) {
  const r = await fetch(`${API}${yol}`, {
    ...secenek,
    headers: { "xi-api-key": anahtar(ayar), ...secenek.headers },
    signal: AbortSignal.timeout(600_000),
  });
  if (!r.ok) throw new Hata(`ElevenLabs isteği başarısız (HTTP ${r.status}): ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

export async function sesleriListele(ayar) {
  const { voices } = await istek(ayar, "/voices");
  return voices.map((v) => ({ ad: v.name, kimlik: v.voice_id, tur: v.category }));
}

export async function kalanKredi(ayar) {
  try {
    const u = await istek(ayar, "/user/subscription");
    return u.character_limit - u.character_count;
  } catch (e) {
    anahtar(ayar);
    return null; // anahtarın "User" okuma izni olmayabilir
  }
}

export async function seslendir(metin, mp3, ayar) {
  if (!ayar.elevenlabs_ses_kimligi) {
    throw new Hata("ayarlar.txt içinde elevenlabs_ses_kimligi boş. Sesleri görmek için: node motor/sesler.mjs");
  }
  const govde = { text: metin, model_id: ayar.elevenlabs_model };
  if (!ayar.elevenlabs_model.includes("multilingual_v2")) govde.language_code = ayar.dil || "tr";
  const veri = await istek(ayar, `/text-to-speech/${ayar.elevenlabs_ses_kimligi}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(govde),
  });
  // Ücreti ödenen sesi önce kaydet, sonra denetle.
  writeFileSync(mp3, Buffer.from(veri.audio_base64, "base64"));
  const baslar = veri.alignment?.character_start_times_seconds;
  if (!baslar || baslar.length !== [...metin].length) {
    throw new Hata(`${ayar.elevenlabs_model} kelime zamanlarını metinle uyumlu döndürmedi; ayarlar.txt içinde başka model deneyin.`);
  }
  let i = 0;
  return metin.split(" ").map((kelime) => {
    const ms = Math.round(baslar[i] * 1000);
    i += [...kelime].length + 1;
    return ms;
  });
}

export async function yaziyaCevir(mp3, ayar) {
  const form = new FormData();
  form.append("file", new Blob([readFileSync(mp3)], { type: "audio/mpeg" }), "ses.mp3");
  form.append("model_id", "scribe_v1");
  form.append("language_code", ayar.dil || "tr");
  return (await istek(ayar, "/speech-to-text", { method: "POST", body: form })).text;
}
