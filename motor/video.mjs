// Videoyu üretir ya da kontrol kareleri çıkarır.
//   node motor/video.mjs <proje>                videolar/<proje>.mp4
//   node motor/video.mjs <proje> --kareler      <proje>/uretim/kareler/*.png (düzen kontrolü)
//   node motor/video.mjs <proje> --kareler --sahne kimlik
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { calistir, Hata, KOK, projeBul, remotion, secenekler, sureMs } from "./ortak.mjs";
import { DELAY, FPS, sahneKareSayisi } from "./sure.mjs";

calistir(async (args) => {
  const { bos, s } = secenekler(args);
  const proje = projeBul(bos[0]);
  const veri = join(proje.uretim, "sahneler.json");
  if (!existsSync(veri)) throw new Hata(`Önce seslendirin: node motor/ses.mjs ${bos[0]}`);
  if (!existsSync(join(proje.yol, "sahneler.tsx"))) throw new Hata("Proje klasöründe sahneler.tsx yok.");
  const sahneler = JSON.parse(readFileSync(veri, "utf8"));
  if (s.sahne && !sahneler.some((x) => x.id === s.sahne)) throw new Hata(`Sahne yok: ${s.sahne}`);

  // Remotion giriş dosyası: motor + bu projenin sahneleri
  const gecici = join(KOK, ".build", proje.ad);
  rmSync(gecici, { recursive: true, force: true });
  mkdirSync(gecici, { recursive: true });
  const yol = (p) => {
    const r = relative(gecici, p).replaceAll("\\", "/");
    return r.startsWith(".") ? r : `./${r}`;
  };
  const giris = join(gecici, "giris.tsx");
  writeFileSync(giris, `import { registerRoot } from "remotion";
import { kok } from "${yol(join(KOK, "motor", "Root"))}";
import * as proje from "${yol(join(proje.yol, "sahneler"))}";
import veri from "${yol(veri)}";
registerRoot(kok(veri, proje));
`);
  const paket = join(gecici, "paket");
  console.log("Hazırlanıyor...");
  remotion(["bundle", giris, `--out-dir=${paket}`, `--public-dir=${proje.uretim}`, "--log=error"], { stdio: "inherit" });

  if (s.kareler) {
    const dizin = join(proje.uretim, "kareler");
    mkdirSync(dizin, { recursive: true });
    let bas = 0;
    for (const sahne of sahneler) {
      const n = sahneKareSayisi(sahne);
      if (!s.sahne || s.sahne === sahne.id) {
        for (const [ek, oran] of [["a", 0.4], ["b", 0.7], ["c", 0.98]]) {
          const kare = bas + Math.max(DELAY, Math.floor((n - 10) * oran));
          const png = join(dizin, `${sahne.id}_${ek}.png`);
          remotion(["still", paket, "Video", png, `--frame=${kare}`, "--scale=0.5", "--log=error"], { stdio: "inherit" });
          console.log(relative(KOK, png).replaceAll("\\", "/"));
        }
      }
      bas += n;
    }
    return;
  }

  mkdirSync(join(KOK, "videolar"), { recursive: true });
  const cikti = join(KOK, "videolar", `${proje.ad}.mp4`);
  const beklenen = sahneler.reduce((n, x) => n + sahneKareSayisi(x), 0) / FPS;
  console.log(`Video üretiliyor (${Math.round(beklenen)} saniyelik video; bilgisayara göre birkaç dakika sürer)...`);
  remotion(["render", paket, "Video", cikti, "--crf=20", "--log=error"], { stdio: "inherit" });
  const gercek = sureMs(cikti) / 1000;
  if (Math.abs(gercek - beklenen) > 1) throw new Hata(`Video süresi beklenenden farklı: ${gercek} sn, beklenen ${beklenen} sn`);
  console.log(`Tamam: videolar/${proje.ad}.mp4 (${Math.floor(gercek / 60)} dk ${Math.floor(gercek % 60)} sn, ${(statSync(cikti).size / 1e6).toFixed(0)} MB)`);
});
