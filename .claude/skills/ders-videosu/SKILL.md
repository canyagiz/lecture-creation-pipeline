---
name: ders-videosu
description: ders-malzemeleri klasöründeki dosyalardan sesli, animasyonlu Türkçe ders anlatım videosu üretir. Kullanıcı video istediğinde, "ders videosu yap", "bunu anlat", /ders-videosu dediğinde ya da bir videoda düzeltme istediğinde kullan.
---

# Ders videosu üretme

Kullanıcı bir öğretim görevlisidir ve **teknik bilgisi yoktur**. Onunla sade Türkçe konuş. Komut, dosya biçimi,
kod ya da hata metni gösterme; ne yaptığını ve ondan ne istediğini bir iki cümleyle söyle. Komutları sen çalıştır.
Tüm komutlar projenin kök klasöründen çalışır. Bilgisayar büyük olasılıkla macOS.

## Değişmez kurallar

- `ayarlar.txt` dosyasını **açma, okuma, yazdırma**: içinde gizli anahtar olabilir. Ayarlar için yalnız
  `node motor/ayar.mjs` kullan. Anahtarı sohbete yapıştırırsa kullanma; dosyaya kendisinin yazmasını iste ve
  yapıştırdığı anahtarı ElevenLabs'ten silip yenisini oluşturmasını öner.
- ElevenLabs ücretlidir. Her seslendirmeden önce `--say` ile harf sayısını al, kullanıcıya harf sayısını ve kalan
  krediyi söyle, **açık "evet" alınca** `--onayla` ile çalıştır. `dinle.mjs` için de ayrıca onay al.
- Kullanıcının dosyalarını (`ders-malzemeleri/`) silme, taşıma, değiştirme.
- Metni kullanıcı onaylamadan seslendirme.
- Malzemede olmayan bilgiyi uydurma. Eklemen gerekiyorsa ya da malzemede yanlış/çelişkili bir şey görürsen söyle.
- `motor/` klasörünü yalnız gerçek bir hata varsa değiştir; her videonun kendisine özgü her şey `projeler/<ad>/` içindedir.

## 0. Hazırlık

1. `node --version`. Komut yoksa: kullanıcıyı README'deki "Node.js kur" adımına yönlendir ve kurunca Claude
   uygulamasını tamamen kapatıp (⌘Q) yeniden açmasını söyle.
2. `node_modules` yoksa `npm install` (birkaç dakika; bunu söyle).
3. `node motor/kontrol.mjs`. Ayarları görmek için `node motor/ayar.mjs`.

## 1. Malzemeyi oku

1. Konuya uygun kısa bir proje adı seç (küçük İngilizce harf, rakam, `-`): `node motor/oku.mjs <ad>`
   (yalnız bir alt klasör isteniyorsa `--klasor <alt>`).
2. Listedeki **her** dosyayı oku: çıkarılan `.txt` dosyaları, PDF ve resimler (Read aracıyla; uzun PDF'leri sayfa
   sayfa). Word/PowerPoint içinden çıkan resimlere de bak. Okuyamadığın dosyayı kullanıcıya adıyla söyle.
3. `oku` listesinde "dönüştür" yazan eski biçimler için macOS'ta `textutil -convert txt -output <hedef> <dosya>`
   (Word benzeri) ya da `sips -s format png <heic> --out <hedef>` (iPhone fotoğrafı) kullan; hedef `projeler/<ad>/kaynak/`.

## 2. Plan (kullanıcıya sor)

Malzemeden ne anladığını 5-8 maddede özetle ve tek mesajda sor: hangi konu(lar), hedef süre (öneri: 4-8 dakika;
uzun malzeme varsa birkaç ayrı video öner), dinleyici düzeyi, terimler hangi dilde kalsın. Cevap vermediği
noktalarda makul varsayımını söyle.

## 3. Anlatım metni: `projeler/<ad>/metin.txt`

Biçim (örnek: `ornekler/mitokondri/metin.txt`):

```
== giris | Sahne başlığı
Her satır bir altyazı cümlesidir.
{Glycolysis|glaykolisis|glycolysis} sonunda iki {ATP|a te pe} çıkar.
```

- Sahne kimliği küçük İngilizce harf/rakam/`_`. Sahne başına 25-70 saniye (60-150 kelime), tek fikir.
- Alttaki satır 175 harfi geçmesin; uzun cümleyi böl.
- İşaretleme: `{ekranda}`, `{ekranda|Microsoft okunuşu}`, `{ekranda|Microsoft okunuşu|ElevenLabs okunuşu}`.
  ElevenLabs okunuşu yazılmazsa ekrandaki yazım okunur.
  - Microsoft (Türkçe ses) yabancı sözcüğü yanlış okur: Türkçe harflerle yaz (`{chloroplast|kloroplast}`).
  - ElevenLabs çok dillidir: İngilizce terimi kendi yazımıyla bırak; kısaltma, formül ve rakamı Türkçe okunuşla
    yaz (`{ATP|a te pe|a te pe}`, `{32|otuz iki|otuz iki}`).
  - `CO2` her iki seste `ce o iki` yazılır (`se o iki` "SO2" diye duyulur).
- Her rakam, formül, kısaltma ve sembol işaretlenir.
- Anlatım: her terimi ilk geçtiği yerde tanımla, mekanizmayı sırayla anlat (ne, nerede, hangi sırayla), benzetme
  yerine gerçek işleyişi göster, sonda kısa özet.

Metni kullanıcıya **işaretlemesiz, düz okunur hâlde** sohbette sahne sahne göster (ayrıca `projeler/<ad>/metin-onay.md`
olarak yaz), tahmini süreyi söyle (dakikada yaklaşık 120 kelime) ve onay iste. Düzeltmeleri uygula.

## 4. Seslendirme

```
node motor/ses.mjs <ad> --say
node motor/ses.mjs <ad>             # ElevenLabs ise onaydan sonra --onayla
```

Değişmeyen sahne yeniden seslendirilmez. Kullanıcı sesi değiştirmek isterse:
`node motor/ayar.mjs ses elevenlabs` (ya da `microsoft`), sonra yeniden seslendir.
ElevenLabs ilk kez kuruluyorsa: anahtarı kendisi `ayarlar.txt` içine yazar (`open -e ayarlar.txt` ile TextEdit'te
aç; içeriğini okuma), sonra `node motor/sesler.mjs` ile sesleri listele, doğru olanı sor ve
`node motor/ayar.mjs elevenlabs_ses_kimligi <kimlik>`.

## 5. Görseller: `projeler/<ad>/sahneler.tsx`

Remotion (React) ile her sahne için bir bileşen yaz. Önce şunları oku: `motor/kit.tsx` (hazır parçalar) ve
`ornekler/mitokondri/` (kalite ölçüsü: sahneler.tsx, parcalar.tsx, Sahneler1.tsx, Sahneler2.tsx).

```tsx
import type { Proje } from "../../motor/Root";
export const renkAnahtari: Proje["renkAnahtari"] = [{ renk: "#ffd23f", ad: "electron" }];
export const gorseller: Proje["gorseller"] = { giris: Giris /* her sahne kimliği */ };
```

Kurallar:
- Her görsel öğe, anlatımda adı geçtiği anda belirir: `const cue = useCue(); const p = useP(); opacity={p(cue("ATP", 2))}`.
  `cue` **ekrandaki** yazımı arar (kelime başı eşleşir); n. geçişi ikinci argümandır. Olmayan söz üretimi durdurur.
- Madde listesi yazan slayt değil, mekanizmayı gösteren hareketli şema çiz: nesneler hareket eder, dönüşür, akar.
- Tuval 1920×1080. Başlık üstte (y < 160), altyazı altta (y > 930): görseller y 170-920 arasında kalır.
- Bir kavramın rengi video boyunca aynı kalır. Yazı en az 22 px.
- Hareketler `useCurrentFrame()` ile hesaplanır; CSS animasyonu, `Math.random()`, zamanlayıcı kullanma
  (rastgelelik için Remotion'ın `random(tohum)` işlevi).
- Ders malzemesindeki şekli kullanmak için dosyayı `projeler/<ad>/uretim/gorsel/` içine kopyala ve `<Pic src="gorsel/x.png" .../>`.
- Uzun dosyayı `parcalar.tsx`, `Sahneler1.tsx` gibi dosyalara böl.

## 6. Kontrol

1. `npx tsc --noEmit`
2. `node motor/video.mjs <ad> --kareler` ve **üretilen her PNG'ye Read ile bak** (sahne başına üç kare: orta, geç, son).
   Üst üste binen, taşan, kesilen, çok küçük yazı; boş kalan sahne; anlatılanla uyuşmayan ya da bilimsel olarak
   yanlış çizim ara. Düzelt, ilgili sahneyi `--sahne <kimlik>` ile yeniden bak. Sorun kalmayana kadar sürdür.
3. ElevenLabs kullanılıyorsa ve kullanıcı isterse: `node motor/dinle.mjs <ad> --onayla` ile okunuşu denetle.

## 7. Üretim ve teslim

`node motor/video.mjs <ad>` (uzun sürer; arka planda çalıştır). Sonunda kullanıcıya söyle:
- videonun yeri: `videolar/<ad>.mp4` (macOS'ta `open -R videolar/<ad>.mp4` ile Finder'da göster),
- süresi ve sahnelerin başlangıç dakikaları,
- sesi kulakla dinleyemediğin: terim okunuşlarını kontrol etmesini iste,
- çizimlerde yaptığın sadeleştirmeler,
- düzeltme isteyebileceği (dakika vererek: "3:20'de ok yanlış yönde").

## Düzeltme istekleri

Dakikayı `uretim/sahneler.json` içindeki sürelerden sahneye çevir (her sahne = 0,4 sn + ses + 0,8 sn). Yalnız ilgili
metni/görseli değiştir, metin değiştiyse yeniden seslendir, kareleri kontrol et, videoyu yeniden üret.
Yanlış okunan sözcükte yalnız okunuş alanını değiştir.
