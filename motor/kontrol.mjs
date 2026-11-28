// Kurulum denetimi: Node sürümü, paketler, ayarlar dosyası, ders malzemeleri.
import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { AYAR_DOSYASI, AYAR_ORNEGI, calistir, KOK } from "./ortak.mjs";

calistir(async () => {
  const [buyuk, kucuk] = process.versions.node.split(".").map(Number);
  const nodeTamam = buyuk > 20 || (buyuk === 20 && kucuk >= 19);
  console.log(`Node.js ${process.versions.node}: ${nodeTamam ? "uygun" : "ESKİ, nodejs.org'dan LTS sürümünü kurun"}`);
  console.log(`Paketler: ${existsSync(join(KOK, "node_modules", "remotion")) ? "kurulu" : "YOK, 'npm install' çalıştırın"}`);
  if (!existsSync(AYAR_DOSYASI)) copyFileSync(AYAR_ORNEGI, AYAR_DOSYASI);
  console.log("Ayarlar: ayarlar.txt hazır");
  const dosyalar = readdirSync(join(KOK, "ders-malzemeleri"), { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && !d.name.startsWith(".") && d.name !== "BURAYA-DOSYALARI-AT.txt");
  console.log(`Ders malzemeleri: ${dosyalar.length} dosya`);
});
