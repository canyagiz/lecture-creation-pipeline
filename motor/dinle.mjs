// Seslendirmeyi ElevenLabs ile yazıya geri çevirir (okunuş denetimi). ElevenLabs kredisi harcar.
//   node motor/dinle.mjs <proje> --onayla [--sahne kimlik]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { yaziyaCevir } from "./elevenlabs.mjs";
import { ayarlar, calistir, Hata, projeBul, secenekler } from "./ortak.mjs";

calistir(async (args) => {
  const { bos, s } = secenekler(args);
  const proje = projeBul(bos[0]);
  if (!s.onayla) throw new Hata("Bu denetim ElevenLabs kredisi harcar. Kullanıcı onay verince --onayla ekleyin.");
  const sahneler = JSON.parse(readFileSync(join(proje.uretim, "sahneler.json"), "utf8"));
  for (const sahne of sahneler.filter((x) => !s.sahne || x.id === s.sahne)) {
    console.log(`\n[${sahne.id}] ekranda: ${sahne.sentences.flatMap((c) => c.groups.map((g) => g.d)).join(" ")}`);
    console.log(`[${sahne.id}] duyulan: ${await yaziyaCevir(join(proje.uretim, sahne.file), ayarlar())}`);
  }
});
