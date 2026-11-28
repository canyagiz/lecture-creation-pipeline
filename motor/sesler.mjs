// ElevenLabs hesabındaki sesleri ve kimliklerini listeler.
import { sesleriListele } from "./elevenlabs.mjs";
import { ayarlar, calistir } from "./ortak.mjs";

calistir(async () => {
  for (const s of await sesleriListele(ayarlar())) console.log(`${s.kimlik}  ${String(s.tur).padEnd(13)} ${s.ad}`);
});
