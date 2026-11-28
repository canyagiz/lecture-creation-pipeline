# Ders Videosu

Ders malzemelerinizi bir klasöre atın, Claude'a yazın, **sesli, altyazılı ve hareketli çizimli ders videosunu** alın.
Kod yazmanız ya da komut bilmeniz gerekmez.

![Üç adım: dosyaları atın, Claude'a yazın, videoyu alın](docs/gorseller/akis.png)

Bu sistemle üretilmiş örnek bir videodan kareler:

| | | |
|---|---|---|
| ![Mitokondri sahnesi](docs/gorseller/ornek_mitokondri.png) | ![Calvin döngüsü sahnesi](docs/gorseller/ornek_calvin.png) | ![Elektron taşıma zinciri sahnesi](docs/gorseller/ornek_etc.png) |

> Aşağıdaki kurulum resimleri **temsili çizimlerdir**. Programlar güncellendikçe gerçek ekran biraz farklı görünebilir.

---

## İçindekiler

- [Gerekenler](#gerekenler)
- [Kurulum (bir kez yapılır)](#kurulum-bir-kez-yapılır)
- [Video yapmak](#video-yapmak)
- [Kendi sesinizle okutmak (ElevenLabs)](#kendi-sesinizle-okutmak-elevenlabs)
- [Sorun çıkarsa](#sorun-çıkarsa)
- [Bilmeniz gerekenler](#bilmeniz-gerekenler)

---

## Gerekenler

| Ne | Ücret | Zorunlu mu? |
|---|---|---|
| Mac (macOS 13 ya da daha yeni) ve internet | — | Evet |
| Claude hesabı, **ücretli plan** (Pro veya üstü). Güncel fiyat: [claude.com/pricing](https://claude.com/pricing) | Aylık | Evet |
| Claude masaüstü uygulaması | Ücretsiz | Evet |
| Node.js (videoyu üreten ücretsiz program) | Ücretsiz | Evet |
| Microsoft Türkçe sesi | Ücretsiz, hesap istemez | Varsayılan ses |
| ElevenLabs hesabı (kendi sesiniz) | Aylık | Hayır |

Mac'inizin sürümünü sol üstteki elma simgesi → **Bu Mac Hakkında** ile görebilirsiniz. Boş disk alanı olarak en az 2 GB ayırın.

---

## Kurulum (bir kez yapılır)

### 1. Bu klasörü indirin

Bu sayfanın üstünde yeşil **Code** düğmesine tıklayın, açılan menüden **Download ZIP** seçin.

![Code düğmesi ve Download ZIP](docs/gorseller/indir.png)

İndirilen dosya **İndirilenler** klasörüne gelir. Safari çoğunlukla kendisi açar; açmadıysa çift tıklayın.
Oluşan klasörü (adı `...-main` ile biter) **Belgeler** klasörüne sürükleyin.

![ZIP'i açıp Belgeler'e taşıma](docs/gorseller/klasor_tasi.png)

### 2. Claude uygulamasını kurun

1. [claude.com/download](https://claude.com/download) adresine gidin, **Download for macOS** düğmesine tıklayın.
2. İnen dosyaya çift tıklayın, açılan pencerede Claude simgesini **Uygulamalar** klasörüne sürükleyin.
3. Uygulamalar'dan **Claude**'u açın.

![Claude'u indirip kurma](docs/gorseller/claude_indir.png)

### 3. Hesap açın ve plan alın

Uygulamada giriş yapın (hesabınız yoksa aynı ekrandan oluşturulur). Sonra ücretli bir plan seçin:
videoyu hazırlayan **Code** bölümü ücretsiz planda açılmaz.

![Giriş ve plan](docs/gorseller/hesap.png)

### 4. Node.js kurun

1. [nodejs.org/en/download](https://nodejs.org/en/download) adresine gidin.
2. **macOS Installer (.pkg)** dosyasını indirin (**LTS** yazan sürüm).
3. Dosyaya çift tıklayıp **Sürdür** düğmeleriyle kurun (Mac şifrenizi sorar).
4. Claude uygulaması açıksa **⌘ + Q** ile tamamen kapatın ve yeniden açın.

![Node.js kurulumu](docs/gorseller/node.png)

### 5. Klasörü Claude'a bağlayın

1. Claude'da üstteki **Code** sekmesine tıklayın.
2. Yazı kutusunun altında **Local** seçili olsun.
3. Yanındaki klasör düğmesine tıklayın, **Open folder…** seçin.
4. **Belgeler** içindeki `...-main` klasörünü seçip **Open** deyin. Klasöre güvenip güvenmediğiniz sorulursa onaylayın.

![Code sekmesi ve klasör seçimi](docs/gorseller/klasor_sec.png)

### 6. Model ve izin ayarı

Yazı kutusunun altından **model** olarak listedeki en güçlü modeli (Opus gibi) seçin: çizimlerin kalitesi buna bağlıdır.
İzin kipi olarak **Accept edits** seçin; böylece Claude dosya yazarken her seferinde sormaz.

![Model ve izin kipi](docs/gorseller/ayarlar_claude.png)

### 7. İlk hazırlık

Yazı kutusuna şunu yazıp gönderin:

```
Merhaba, kurulumu kontrol et ve gerekenleri hazırla.
```

Claude eksik parçaları indirir (ilk seferde birkaç dakika). Bir komut çalıştırmak için izin isterse **izin verin**
(**Allow once**; aynı soru çok tekrarlanırsa "her zaman izin ver" seçeneği de kullanılabilir).

![İzin penceresi](docs/gorseller/ilk_mesaj.png)

Kurulum bitti. Bundan sonrası her video için aynıdır.

---

## Video yapmak

### 1. Dosyalarınızı atın

Klasörün içindeki **`ders-malzemeleri`** klasörüne konuyla ilgili her şeyi sürükleyin. Düzenlemenize gerek yok.

![Dosyaları ders-malzemeleri klasörüne sürükleme](docs/gorseller/dosya_at.png)

| Doğrudan okunur | PDF olarak kaydetmeniz gerekebilir | Kullanılmaz |
|---|---|---|
| Word (.docx), PowerPoint (.pptx), PDF, resim (.jpg, .png), düz metin | .doc, .ppt, Pages, Keynote | Ses ve video kayıtları |

Yeni bir konuya geçerken eski dosyaları klasörden çıkarın ya da her konuyu ayrı bir alt klasöre koyup Claude'a hangisi olduğunu söyleyin.

### 2. Ne istediğinizi yazın

Örnek:

```
ders-malzemeleri klasöründeki dosyalardan osmoz konusunu anlatan yaklaşık 5 dakikalık
bir ders videosu yap. Terimler İngilizce kalsın, dinleyiciler birinci sınıf öğrencisi.
```

Kısa yol olarak yalnızca `/ders-videosu` da yazabilirsiniz.

![Video isteme ve metni onaylama](docs/gorseller/video_iste.png)

### 3. Metni onaylayın

Claude önce **anlatım metnini** gösterir. Okuyun; yanlış ya da eksik gördüğünüz yeri söyleyin.
Siz onaylamadan seslendirmeye geçmez.

### 4. Bekleyin

Seslendirme, çizimler, kontrol ve video üretimi uzun sürer: birkaç dakikalık bir video için **yarım saat ya da daha fazlasını** ayırın.
Bu sırada Mac'i uyku moduna sokmayın, Claude uygulamasını kapatmayın.

### 5. Videonuz hazır

Video, **`videolar`** klasörüne `.mp4` dosyası olarak kaydedilir. Baştan sona izleyin.

### 6. Düzeltme isteyin

Dakika vererek sade cümlelerle yazın:

```
2:15'te ok ters yöne gidiyor.
"Mitochondria" yanlış okunuyor.
Son bölümü biraz kısalt.
```

Yalnız ilgili bölüm yeniden hazırlanır.

---

## Kendi sesinizle okutmak (ElevenLabs)

Varsayılan ses Microsoft'un ücretsiz Türkçe sesidir. İsterseniz videoları **kendi sesinizin kopyasıyla** okutabilirsiniz.

### A. Plan seçin

[elevenlabs.io](https://elevenlabs.io) adresinde hesap açın.

![ElevenLabs planları](docs/gorseller/el_plan.png)

Güncel fiyatlar: [elevenlabs.io/pricing](https://elevenlabs.io/pricing). Seslendirme harf başına kredi harcar:
**yaklaşık 8 dakikalık bir video, yaklaşık 6.000 kredi** (örnek videomuz 6.252 harf).

### B. Ses kaydı hazırlayın

- Sessiz bir odada, yankı olmadan, **tek başınıza** konuşun.
- Ders anlatır gibi, tonunuzu ve mikrofona uzaklığınızı sabit tutarak konuşun.
- Mac'teki **Sesli Notlar** uygulaması yeterlidir.
- Yalnızca **kendi sesinizi** yükleyin.

| | Hızlı kopya (Instant) | Profesyonel kopya (Professional) |
|---|---|---|
| Gereken kayıt | 1–2 dakika (3 dakikayı geçmesin) | En az 30 dakika, önerilen 1–3 saat |
| Hazır olma | Hemen | Birkaç saat, bir güne kadar |
| Benzerlik | İyi | Çok daha iyi |
| Plan | Starter ve üstü | Creator ve üstü |

### C-1. Hızlı kopya

1. Sol menüden **Voices** bölümüne girin, **+** düğmesine tıklayın.
2. **Instant Voice Clone** seçin.
3. Kaydınızı yükleyin (ya da orada kaydedin).
4. Ad verin, sesi kopyalama hakkınız olduğunu onaylayın, **Save voice** deyin.

![Hızlı ses kopyası](docs/gorseller/el_klon_hizli.png)

### C-2. Profesyonel kopya

1. **Voices** yanındaki **+** → **Professional Voice Clone** → **Create new**.
2. **Upload samples** ile kayıtlarınızı yükleyin.
3. Doğrulama için ekranda çıkan cümleyi, kayıtlardaki ses tonuyla okuyun.
4. Eğitim bitene kadar bekleyin; hazır olunca **My Voices** listesinde görünür.

![Profesyonel ses kopyası](docs/gorseller/el_klon_pro.png)

### D. API anahtarı alın

"API anahtarı", bu klasördeki programın sizin hesabınız adına ses üretebilmesi için gereken **gizli bir şifredir**.

1. [elevenlabs.io/app/settings/api-keys](https://elevenlabs.io/app/settings/api-keys) adresine gidin.
2. **Create API Key** düğmesine tıklayın, ad verin (örneğin `ders-videosu`).
3. İzinleri kısıtlama seçeneği açıksa **Text to Speech**, **Voices** (okuma) ve **User** (okuma) açık olsun.
   Okunuş denetimi de isterseniz **Speech to Text**.
4. Çıkan anahtarı kopyalayın; yalnızca bir kez gösterilir.

![API anahtarı oluşturma](docs/gorseller/el_anahtar.png)

### E. Anahtarı yazın ve sesi değiştirin

1. Klasördeki **`ayarlar.txt`** dosyasını çift tıklayarak açın (ilk kurulumdan sonra oluşur).
2. `ses = microsoft` satırını `ses = elevenlabs` yapın.
3. `elevenlabs_api_anahtari =` satırının sonuna anahtarı yapıştırın.
4. **⌘ + S** ile kaydedin.

![ayarlar.txt](docs/gorseller/ses_secimi.png)

> ⚠️ Anahtarı **Claude sohbetine yazmayın**, kimseye göndermeyin. Yalnızca `ayarlar.txt` dosyasında dursun.

5. Claude'a yazın: `ElevenLabs'teki seslerimi göster ve benim sesimi seç.`

### Sesler arasında geçiş

Claude'a yazmanız yeterli:

```
ElevenLabs sesine geç.
Microsoft sesine geri dön.
```

ElevenLabs seçiliyken Claude her seslendirmeden önce **kaç harf harcanacağını söyler ve onayınızı ister**.
Metni değişmeyen bölümler için tekrar ücret ödenmez.

---

## Sorun çıkarsa

| Belirti | Yapılacak |
|---|---|
| **Code** sekmesi açılmıyor, yükseltme istiyor | Claude planınız ücretsiz. Ücretli plan gerekir. |
| Claude "node bulunamadı" diyor | Node.js'i kurun (adım 4), Claude'u **⌘ + Q** ile kapatıp yeniden açın. |
| Microsoft sesi alınamıyor | İnternetinizi kontrol edip yeniden deneyin. Sürerse ücretsiz hizmet değişmiş olabilir; ElevenLabs'e geçebilirsiniz. |
| ElevenLabs "401" hatası | Anahtar yanlış ya da silinmiş. Yenisini oluşturup `ayarlar.txt` içine yazın. |
| "Kullanım sınırı" uyarısı | Claude planınızın sınırı doldu. Belirtilen saatte "kaldığın yerden devam et" yazın. |
| Başka bir hata | Claude'a "bu hatayı çöz" yazın. |

---

## Bilmeniz gerekenler

- **Kontrol sizde.** Claude yanlış bilgi yazabilir ya da yanlış çizebilir. Videoyu öğrencilerle paylaşmadan önce baştan sona izleyin.
- **Dosyalarınız nereye gider?** Claude'un okuduğu içerik Anthropic'e, seslendirilen anlatım metni ise Microsoft'a ya da ElevenLabs'e gönderilir.
  Öğrenci adı, not listesi gibi kişisel bilgi içeren dosyaları koymayın.
- **Telif.** Başkasına ait kitap sayfası ve şekilleri videoda kullanmadan önce kullanım hakkınızı kontrol edin.
- **Microsoft sesi** Edge tarayıcısının "sesli oku" hizmetidir; resmi bir geliştirici ürünü değildir, bir gün haber vermeden değişebilir.
- **Video üretim aracı** [Remotion](https://remotion.dev) bireyler ve küçük ekipler için ücretsizdir; bir kurum adına kullanılacaksa
  [lisans koşullarına](https://remotion.pro/license) bakın.
- Her yeni konuda çizimler sıfırdan hazırlandığı için uzun videolar Claude kullanım hakkınızı hızlı tüketir. 4–8 dakikalık videolar idealdir.

---

<details>
<summary>Teknik bilgi (bilgisayarla ilgilenenler için)</summary>

| Yol | İçerik |
|---|---|
| `.claude/skills/ders-videosu/` | Claude'un izlediği adımlar |
| `motor/` | Dosya okuma, seslendirme, video üretimi (Node.js + Remotion) |
| `ornekler/mitokondri/` | Örnek proje: anlatım metni ve çizim kodu |
| `projeler/` | Her videonun metni ve çizimleri (git'e girmez) |
| `ayarlar.txt` | Kişisel ayarlar ve anahtar (git'e girmez) |

Örnek videoyu üretmek için:

```bash
npm install
node motor/kontrol.mjs
node motor/ses.mjs ornekler/mitokondri
node motor/video.mjs ornekler/mitokondri
```

</details>
