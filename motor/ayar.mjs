// Ayarları gizli anahtarı göstermeden okur ve değiştirir.
//   node motor/ayar.mjs                      tüm ayarlar (anahtar gizli)
//   node motor/ayar.mjs ses elevenlabs       tek ayarı değiştir
import { ayarlar, ayarYaz, calistir, GIZLI_AYARLAR, Hata } from "./ortak.mjs";

calistir(async ([ad, deger]) => {
  if (!ad) {
    for (const [k, v] of Object.entries(ayarlar())) {
      console.log(`${k} = ${GIZLI_AYARLAR.includes(k) ? (v ? "(girilmiş)" : "(boş)") : v}`);
    }
    return;
  }
  if (GIZLI_AYARLAR.includes(ad)) throw new Hata("Gizli anahtarı kullanıcı kendisi ayarlar.txt dosyasına yazar.");
  if (deger === undefined || !(ad in ayarlar())) throw new Hata(`Bilinmeyen ayar ya da değer yok: ${ad}`);
  if (ad === "ses" && !["microsoft", "elevenlabs"].includes(deger)) throw new Hata("ses: microsoft ya da elevenlabs");
  ayarYaz(ad, deger);
  console.log(`${ad} = ${deger}`);
});
