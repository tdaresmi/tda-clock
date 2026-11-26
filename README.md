> # TDA Clock
>
> TDA Clock, dijital ve analog saati dünya saatleri, kronometre ve geri sayım aracıyla bir araya getiren sade bir web uygulamasıdır. Türkçe arayüzü telefon ve masaüstü ekranlarına uyum sağlar; kurulum veya derleme gerekmez.
>
> ## Özellikler
>
> * Büyük dijital saat ve canlı, yuvarlak analog saat
> * 12/24 saat biçimi ve saniyeleri açıp kapatma
> * Londra, New York, Tokyo ve Dubai ile başlayan dünya saatleri; şehir ekleme ve kaldırma
> * Yaz saati uygulamalarını da dikkate alan saat dilimi hesaplaması
> * Tur kaydetme özellikli kronometre
> * Hazır süre seçenekleri ve ilerleme halkalı geri sayım
> * Açık/koyu tema
> * Tercihleri ve şehir listesini aynı tarayıcıda saklama
> * Harici kütüphane, sunucu veya derleme adımı gerektirmeyen statik dosyalar
>
> ## Dosyalar
>
> * `index.html` — arayüzün yapısı
> * `styles.css` — görsel tasarım, temalar ve mobil uyum
> * `app.js` — saatler, şehir yönetimi, kronometre, zamanlayıcı ve tercihler
> * `README.md` — çalıştırma ve yayınlama notları
>
> ## Çalıştırma
>
> En hızlı deneme için `index.html` dosyasını güncel bir tarayıcıda aç. Yerel sunucuyla denemek istersen proje klasöründe şu komutu çalıştır:
>
> ```bash
> python3 -m http.server 8000
> ```
>
> Ardından `http://localhost:8000` adresini aç.
>
> ## Saat ve saklama hakkında
>
> Uygulama saatleri cihazının sistem saatini ve tarayıcının saat dilimi verisini kullanarak hesaplar. Saat yanlış görünürse cihazındaki tarih, saat ve saat dilimi ayarlarını kontrol et.
>
> Tema, 12/24 saat tercihi, saniye görünümü ve dünya saati şehirleri `localStorage` ile yalnızca o tarayıcıda ve cihazda saklanır. Hesap, bulut eşitleme veya cihazlar arası senkronizasyon yoktur. Tarayıcı verilerini temizlemek bu tercihleri silebilir.
>
> Zamanlayıcı tarayıcı sekmesi açıkken çalışır. Tarayıcı veya işletim sistemi arka plandaki sekmeleri uykuya alırsa ekrana dönüşte kalan süre yeniden hesaplanır; sistem bildirimi ya da alarm sesi göndermez.
>
> ## GitHub ve Vercel'de yayınlama
>
> 1. `index.html`, `styles.css`, `app.js` ve `README.md` dosyalarını yeni bir GitHub deposunun kök dizinine yükle.
> 2. Vercel'de yeni proje oluşturup bu depoyu içe aktar.
> 3. Framework olarak **Other** seç veya boş bırak. Build Command gerekmez; kök dizini proje kökü olarak bırak.
> 4. Dağıtımı başlat. Bu uygulama statik dosyalar olarak çalışır.
>
> Yayınlama bu teslim kapsamında yapılmadı.
>
> ## Lisans
>
> Bu proje MIT Lisansı altında yayımlanmıştır. Lisansın tam metni için depo kökündeki `LICENSE` dosyasına bakın.
