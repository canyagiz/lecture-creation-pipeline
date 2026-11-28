// Anlatım metnini sahne sahne seslendirir ve kelime zamanlarını yazar (uretim/sahneler.json).
//   node motor/ses.mjs <proje>              Microsoft sesi (ücretsiz) ya da ayarlar.txt ne diyorsa
//   node motor/ses.mjs <proje> --say        yalnız harf sayısını göster, hiçbir şey gönderme
//   node motor/ses.mjs <proje> --onayla     ElevenLabs (ücretli) için gerekli: kullanıcı onay verdi
//   node motor/ses.mjs <proje> --ses microsoft|elevenlabs    yalnız bu çalıştırma için sağlayıcı
// Metni ve sesi değişmeyen sahne yeniden seslendirilmez (uretim/ses_onbellek).
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as eleven from "./elevenlabs.mjs";
import * as microsoft from "./microsoft.mjs";
import { ayarlar, calistir, Hata, metinOku, projeBul, secenekler, sureMs } from "./ortak.mjs";

const SAGLAYICILAR = { microsoft, elevenlabs: eleven };

calistir(async (args) => {
  const { bos, s } = secenekler(args);
  const proje = projeBul(bos[0]);
  const ayar = ayarlar();
  const ad = String(s.ses || ayar.ses || "microsoft").toLowerCase();
  const saglayici = SAGLAYICILAR[ad];
  if (!saglayici) throw new Hata(`ayarlar.txt içinde "ses" ya microsoft ya elevenlabs olmalı (şu an: ${ad}).`);

  const sahneler = metinOku(proje, ad);
  const onbellek = join(proje.uretim, "ses_onbellek");
  mkdirSync(onbellek, { recursive: true });
  mkdirSync(join(proje.uretim, "ses"), { recursive: true });
  const kimlik = saglayici.kimlik(ayar);
  for (const sahne of sahneler) {
    const anahtar = createHash("sha256").update(JSON.stringify([ad, kimlik, sahne.okunacak])).digest("hex").slice(0, 24);
    sahne.mp3 = join(onbellek, `${anahtar}.mp3`);
    sahne.zaman = join(onbellek, `${anahtar}.json`);
    sahne.hazir = existsSync(sahne.mp3) && existsSync(sahne.zaman);
  }
  const yeni = sahneler.filter((x) => !x.hazir);
  const toplam = sahneler.reduce((n, x) => n + x.okunacak.length, 0);
  const gidecek = yeni.reduce((n, x) => n + x.okunacak.length, 0);
  console.log(`Ses: ${ad}. ${sahneler.length} sahne, ${toplam} harf; yeni seslendirilecek: ${yeni.length} sahne, ${gidecek} harf.`);
  if (ad === "elevenlabs" && gidecek) {
    const kalan = await eleven.kalanKredi(ayar);
    console.log(kalan === null ? "Kalan kredi okunamadı." : `ElevenLabs hesabında kalan kredi: ${kalan}.`);
  }
  if (s.say) return;
  if (ad === "elevenlabs" && gidecek && !s.onayla) {
    throw new Hata("ElevenLabs ücretlidir. Kullanıcıya harf sayısını söyle, onay alınca komutu --onayla ile çalıştır.");
  }

  const sonuc = [];
  for (const sahne of sahneler) {
    if (!sahne.hazir) {
      // zamanlar: okunacak metindeki her kelimenin başladığı milisaniye
      const zamanlar = await saglayici.seslendir(sahne.okunacak, sahne.mp3, ayar);
      writeFileSync(sahne.zaman, JSON.stringify({ metin: sahne.okunacak, zamanlar }));
      console.log(`  seslendirildi: ${sahne.id}`);
    }
    const { zamanlar } = JSON.parse(readFileSync(sahne.zaman, "utf8"));
    const dosya = `ses/${sahne.id}.mp3`;
    copyFileSync(sahne.mp3, join(proje.uretim, dosya));
    const ms = sureMs(sahne.mp3);
    let k = 0;
    const duz = [];
    const cumleler = sahne.cumleler.map((c) =>
      c.map((p) => {
        const g = { d: p.d, term: p.term, startMs: zamanlar[k], endMs: ms };
        k += p.okunan.length;
        duz.push(g);
        return g;
      }),
    );
    duz.forEach((g, i) => { if (duz[i + 1]) g.endMs = duz[i + 1].startMs; });
    sonuc.push({
      id: sahne.id, baslik: sahne.baslik, file: dosya, audioMs: ms,
      sentences: cumleler.map((gs) => ({ groups: gs, startMs: gs[0].startMs, endMs: gs.at(-1).endMs })),
    });
  }
  writeFileSync(join(proje.uretim, "sahneler.json"), JSON.stringify(sonuc, null, 1));
  const sn = Math.round(sonuc.reduce((n, x) => n + x.audioMs, 0) / 1000);
  console.log(`Tamam. Toplam ses ${Math.floor(sn / 60)} dakika ${sn % 60} saniye.`);
});
