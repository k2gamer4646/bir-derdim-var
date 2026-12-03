# Bir Derdim Var — Gerçek Uygulama (Yasal MVP)

Türkiye için gerçek, anonim, rastgele yazılı sohbet uygulaması. **18+, kayıtsız, pembe-siyah.**

> **Bot yok.** Bu sürümde simüle kullanıcı, sahte mesaj ve demo sohbet yoktur.
> Kimse çevrimiçi değilse kullanıcı beklemede kalır; sunucu asla bot uydurmaz.
> Gerçek bir sohbet için aynı anda en az **2 gerçek kişinin** sitede olması gerekir.

> **Yasal durum:** Bu proje **yasal-hazır bir MVP**'dir — lisanslı veya resmî olarak
> onaylanmış bir hizmet değildir. Yasal sayfalar hazırdır ama işletici bilgileri
> yer tutucudur; yayına girmeden önce aşağıdaki kontrol listesini tamamlayın ve
> bir hukukçuya gösterin.

## Ne yapıyor?

- **18+ kapısı (gerçek):** Doğum tarihi sorulmaz ve toplanmaz. 3 onay kutusu istenir: "18 yaşından büyüğüm", "Kullanım Koşulları ve Gizlilik Politikası'nı okudum ve kabul ediyorum", "KVKK metnini okudum". Yaş yalnızca beyanla onaylanır; onay yalnızca oturum depolamasında tutulur. Onay olmadan sunucu sohbete almaz (`join` reddedilir).
- **Otomatik hayvan rumuzu:** Kayıt yok. Rumuz yazılmaz ve değiştirilemez — sisteme girene otomatik rastgele bir hayvan rumuzu verilir: Sıfat/Rol + Hayvan (ör. "Zottirik Kurt", "Korkak Aslan", "Sikik Yılan", "Türkücü Sivrisinek", "Solist Karga"). 100+ sıfat/rol ve 150+ hayvan arasından seçilir. Her YENİ sohbete geçince rumuz yenilenir (aynı oturumda üst üste aynı rumuz çıkmaz); ama 3 dakikalık geri dönüşte AYNI sohbete dönülüyorsa rumuz aynı kalır. Gerçek ad, TC, adres, telefon istenmez.
- **Mod:** Dertleşmek / Eğlenmek / Flört — mod yalnızca sohbette gösterilen bir bilgidir, eşleşmeyi kısıtlamaz.
- **İlgi alanı seçimi yoktur:** Eşleşme ilgi alanına göre yapılmaz.
- **Gerçek eşleşme:** Çevrimiçi olan herhangi biriyle rastgele eşleşme — kuyruktaki ilk uygun kişiyle eşleşilir, kimse yoksa beklenir. Mod ve ilgi farkı eşleşmeyi engellemez. Yine de sadece gerçekten çevrimiçi kişiler eşleşir.
- **Sohbet:** Tam ekran, minimalist arayüz. Yazılı mesaj, emoji paneli, yazıyor göstergesi, fotoğraf gönderme (yalnızca resim, en fazla 5 MB) ve sesli mesaj (mikrofon butonu: dokun-başlat / dokun-bitir, en fazla 60 sn, 5 MB; oynat/durdur + ses çubuğu + süre). Büyük yazma alanı ve büyük Gönder butonu, Enter ile gönderme, klavye açılınca giriş alanı görünür kalır, yeni mesajda otomatik en alta kaydırma. Arkaplanda düşük opasiteli, ince çizgi hayvan illüstrasyonları (saf SVG, siyah-pembe konsept). Sohbet başlığında kendi rumuzun ("Sen: …") ve her iki tarafın modu ("Sen: Dertleşmek • Karşı taraf: Flört") görünür; Yeni Kişi / Şikayet / Engelle / Ayrıl, ⋯ menüsündedir.
- **Güvenlik:** Şikayet et (sebep seçilir, `data/reports.jsonl` dosyasına zaman + sebep + oda kimliği kaydedilir; işletici, o odanın mesaj ve fotoğraf geçmişini `/admin.html` yönetici panelinden inceleyebilir, sohbet biter), Engelle (bu oturumda bir daha eşleşmez), Yeni Kişi, Ayrıl.
- **Sohbete devam (yenileyince sohbet bitmez):** Eşleşince oda bilgisi tarayıcında saklanır. Sayfayı yeniler ya da bağlantın kısa süre koparsa sohbet hemen bitmez; oda 3 dakika bekletilir. Bu sürede geri dönersen aynı odaya, aynı kişiye, mesajlarınla birlikte dönersin. Karşı taraf “bağlantısı koptu, geri dönmesi bekleniyor” görür, sohbet bitti sanmaz.
- **Yönetici paneli:** `/admin.html` — `ADMIN_PASSWORD` ile giriş yapılır (bkz. `.env.example`). Odalar listelenir; her odanın mesaj geçmişi, gönderilen fotoğraflar ve sesli mesajlar (oynatıcıyla) görüntülenir. Mesajlar `data/messages.jsonl` dosyasına (oda kimliği, zaman, gönderen rumuz, yazı / fotoğraf / ses bağlantısı — gerçek kimlik bilgisi yok) kaydedilir. Otomatik silme yoktur; işletici dosyayı silerek temizler. Bu işleme Gizlilik Politikası ve KVKK Aydınlatma Metni'nde resmî dille açıklanmıştır.
- **Filtresiz:** Kullanıcının isteğiyle küfür filtresi yoktur. Bunun yerine şikayet / engelle, 18+ kapısı ve Topluluk Kuralları vardır.
- **Canlı sayı:** Çevrimiçi, sırada bekleyen ve sohbette olan kişi sayısı herkese açık gösterilir — üst barda, lobide ve sohbet ekranında. Sayı 0 ise bile gizlenmez.
- **Yasal sayfalar:** Her sayfanın altında ve 18+ kapısında bağlantısı var: Kullanım Koşulları, Gizlilik Politikası, KVKK Aydınlatma Metni, Çerez Politikası, Topluluk Kuralları.

## Sohbete devam — nasıl çalışır?

- Sayfayı yenilediğinde veya internetin kısa süre koptuğunda sohbet **hemen bitmez**.
- Sunucu odayı **3 dakika** bekletir. Bu sürede aynı tarayıcıdan geri dönersen (18+ onayı bu tarayıcıda zaten verildiyse kapı tekrar sorulmaz) aynı odaya bağlanırsın; son 50 mesaj ve fotoğraf ekrana geri yüklenir. Karşı taraf “tekrar bağlandı” görür.
- 3 dakika dolarsa oda kapanır ve karşı tarafa “bağlantısı koptu” bildirilir.
- **Bilinçli bitirme hep anında biter:** Yeni Kişi, Ayrıl, Şikayet ve Engelle'de oda hemen kapanır, geri dönüş olmaz.
- Sınır: Odalar tek sunucuda bellekte tutulur. Sunucu yeniden başlarsa açık odalar ve bekleme süreleri sıfırlanır. Kalıcı çözüm için Redis + veritabanı gerekir (sonraki adım).

## Klasörler

```
bir-derdim-var-real/
├── server.js            # Express + Socket.io sunucusu, eşleşme mantığı, oda kimliği, şikâyet kaydı
├── package.json
├── .env.example         # Ayar örneği
├── README.md            # Bu dosya
├── public/
│   ├── index.html       # Ana sayfa (Türkçe, pembe-siyah, mobil uyumlu)
│   ├── style.css
│   ├── app.js           # Socket.io istemcisi + 18+ kapısı mantığı
│   ├── legal/           # Yasal sayfalar (5 adet)
│   │   ├── kullanim-kosullari.html
│   │   ├── gizlilik-politikasi.html
│   │   ├── kvkk.html
│   │   ├── cerez-politikasi.html
│   │   └── topluluk-kurallari.html
│   └── uploads/         # Gönderilen fotoğraflar (MVP: yerel dosya)
└── data/
    └── reports.jsonl    # Şikayet kayıtları: zaman + sebep + oda kimliği (mesaj içeriği yok)
```

## Yerelde çalıştırma (5 dakika)

Gereken: Node.js 18 veya üzeri.

```bash
cd bir-derdim-var-real
npm install
cp .env.example .env
npm start
```

Sonra tarayıcıda aç: **http://localhost:3000**

Gerçek eşleşmeyi denemek için **iki ayrı tarayıcı / iki ayrı sekme** aç (biri gizli pencere olabilir):
1. Her ikisinde de 3 onay kutusunu işaretle ("18 yaşından büyüğüm" + koşullar + KVKK). Doğum tarihi sorulmaz.
2. Her birine otomatik bir hayvan rumuzu verilir (değiştirilemez); mod seç (mod farklı da olsa eşleşir, ilgi seçimi yoktur).
3. Her ikisinde de "Eşleşmeye Başla"ya bas.
4. İki kişi sohbet eder; birinde yazılan diğerinde görünür, fotoğraf gönderilebilir.

Tek kişiyle denersen eşleşme olmaz — bu bir hata değil, bot olmadığının kanıtıdır. Bekleme ekranında çevrimiçi sayısını görürsün.

Yasal sayfaları kontrol et: `http://localhost:3000/legal/kullanim-kosullari.html` gibi
adresler 200 dönmeli; ana sayfadaki alt bilgi (footer) bağlantıları da aynı sayfalara gider.

## Yayına almadan önce — yasal kontrol listesi

Yayına girmeden önce **işletici** şunları yapmak zorundadır. Bunlar yapılmadan
site "gerçek yasal site" sayılmaz:

- [ ] **İşletici bilgilerini doldur:** `public/legal/*.html` ve ana sayfadaki alt
  bilgideki `[İŞLETİCİ ADI / UNVANI — DOLDURULACAK]`, `[İLETİŞİM E-POSTASI — DOLDURULACAK]`
  ve gerekiyorsa `[ADRES — DOLDURULACAK]` yer tutucularını gerçek bilgilerle değiştir.
  Uydurma şirket, e-posta veya adres yazma.
- [ ] **Bir hukukçuya göster:** Kullanım Koşulları, Gizlilik Politikası ve KVKK
  metnini, işletmenin gerçek yapısına (şahıs / şirket) göre gözden geçir.
- [ ] **KVKK:** Veri sorumlusu bilgilerini tamamla, başvuru e-postasını aktif tut,
  şikâyet kayıtlarının saklama süresini belirle. Gerekirse VERBİS yükümlülüğünü kontrol et.
- [ ] **5651 sayılı Kanun:** Yer sağlayıcı olarak içerik kaldırma / erişim engelleme
  taleplerine yanıt verecek iletişim kanalını (e-posta) aktif tut; şikâyetlere
  makul sürede dönüş yap.
- [ ] **18+:** Yaş kapısının beyan esasına dayandığını unutma; kimlik doğrulaması
  yapılmaz. 18 yaş altı bildirimi gelirse ilgili erişimi engelle.
- [ ] **Alan adı + HTTPS:** HTTP ile yayınlama; Let's Encrypt sertifikası kullan.
  Fotoğraflar ve sohbet, şifresiz bağlantıda korunmaz.
- [ ] **Kriz / destek notu:** Dertleşme odağı nedeniyle, Topluluk Kuralları'ndaki
  "bu site profesyonel destek değildir" notunu koru.
- [ ] **Fotoğraf saklama:** MVP'de fotoğraflar yerel dosyadadır; yayında kalıcı
  silme politikasını belirle ve kullanıcıya açıkla.

## Yayına alma

### Seçenek A — Render (en kolayı, ücretsiz başlangıç)

1. Bu klasörü bir Git deposuna koy ve GitHub'a yükle. **Önemli:** `node_modules/`,
   `public/uploads/` içindeki yüklenen fotoğraflar ve `data/reports.jsonl`
   depoya girmesin — `.gitignore` dosyana şunları ekle:
   ```
   node_modules/
   .env
   public/uploads/*
   !public/uploads/.gitkeep
   data/*
   !data/.gitkeep
   ```
2. Render'da **New → Web Service → GitHub reposundan seç**.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment: `PORT` değerini Render kendisi verir (kod bunu okur). İstersen
   `MAX_PHOTO_MB=5` ekleyebilirsin. Başka ayar gerekmez.
6. Deploy et, verilen `https://...onrender.com` adresini paylaş.
7. **Dikkat:** Ücretsiz planda sunucu uyursa ilk açılış yavaş olur. Fotoğraflar
   sunucu yeniden başlayınca silinebilir — bu MVP sınırıdır, kalıcı foto için S3'e geç.

### Seçenek B — Railway

1. GitHub'a yükle, Railway'de **New Project → Deploy from GitHub**.
2. Start Command: `npm start`
3. Railway `PORT` verir, kod okur. Başka ayar gerekmez.

### Seçenek C — VPS (Ubuntu, en kontrollü)

```bash
# Sunucuda:
sudo apt update && sudo apt install -y nodejs npm git
git clone <senin-repo-adresin>
cd bir-derdim-var-real
npm install --production
cp .env.example .env
# .env içinde PORT=3000 bırak
# Kalıcı çalıştırma için pm2:
sudo npm install -g pm2
pm2 start server.js --name bir-derdim-var
pm2 save
pm2 startup
```

Alan adı + HTTPS için Nginx ters proxy kur (80/443 → 3000) ve Let's Encrypt sertifikası al. WebSocket'in Nginx'te çalışması için `proxy_http_version 1.1` ve `Upgrade` başlıkları gerekir — Nginx örneği aşağıda:

```nginx
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
}
```

## MVP sınırları — dürüstçe

Bu sürüm **gerçek** ama **MVP**'dir. Bunları bilerek yayına al:

| Konu | MVP durumu | Sonraki adım |
|---|---|---|
| Eşleşme | Bellekte (in-memory) kuyruk, tek sunucu | Redis kuyruk + çok sunucu (`.env.example` içinde `REDIS_URL` hazır) |
| Fotoğraf | `public/uploads/` yerel dosya, sunucu silinirse gider; otomatik silme yok | S3 uyumlu depolama (Cloudflare R2 / AWS S3) + süreli silme |
| Şikayet | `data/reports.jsonl` dosyası | PostgreSQL tablosu + yönetici paneli |
| Sohbet geçmişi | Saklanır: mesaj ve fotoğraflar `data/messages.jsonl` + `public/uploads/` dosyasında, yalnızca işletici `/admin.html` panelinden moderasyon / şikâyet incelemesi için görebilir; otomatik silme yok | PostgreSQL tablosu + yönetici paneli + otomatik silme süresi |
| Sohbete devam | Sayfa yenilemede 3 dk bekletme, oda tek sunucuda bellekte | Redis + veritabanı ile kalıcı oda ve daha uzun bekletme |
| Kimlik doğrulama | Yok, tamamen anonim; yaş beyan esasına dayanır | Gerekirse anonim oturum jetonu |
| Moderasyon | Şikayet + engelle + 18+ kapısı | Otomatik uygunsuz fotoğraf taraması, hız sınırı, IP bazlı kötüye kullanım koruması |
| Mobil uygulama | Web / PWA olarak çalışır | App Store / Play için Capacitor veya Flutter |
| Yasal | Sayfalar hazır, işletici bilgileri yer tutucu | Yayından önce hukukçuya göster, KVKK / 5651 kontrolü yap |

## Sık sorulanlar

**Kimse yokken neden eşleşmiyor?**
Çünkü bot yok. Eşleşme için aynı anda sitede başka bir gerçek kişi olması lazım. Başlangıçta arkadaşlarınla aynı anda girip dene, sonra kullanıcı sayısı artar.

**Fotoğraflar nereye gidiyor?**
MVP'de sunucudaki `public/uploads/` klasörüne. Sohbetteki kişiye gösterilir ve işletici, `/admin.html` panelinden moderasyon için görebilir. Kalıcı ve güvenli depolama için S3'e geç.

**Mesajlarım saklanıyor mu?**
Evet — moderasyon ve şikâyet incelemesi için. Mesajlar ve gönderilen fotoğraflar sunucuda saklanır ve yalnızca işletici, şifre korumalı `/admin.html` panelinden görebilir. Gerçek kimlik bilgin (ad, TC, adres, telefon) toplanmaz. Ayrıntı, resmî dille Gizlilik Politikası ve KVKK Aydınlatma Metni'nde yazılıdır.

**Küfür filtresi neden yok?**
Sen öyle istedin ("filtresiz olsun"). Rahatsız eden kişiyi şikayet et / engelle. Yasa dışı içerik (ör. çocuk güvenliği, tehdit) için şikayet kaydı ve sunucu logları vardır.

**18 yaşından küçüğüm, girebilir miyim?**
Hayır. Site 18+ içindir; "18 yaşından büyüğüm" kutusunu işaretlemeden giriş olmaz. Yaş beyan esasına göre onaylanır, kimlik belgesi istenmez.
