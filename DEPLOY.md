# Bir Derdim Var — Yayına Alma (DEPLOY.md)

Türkiye için +18 anonim rastgele sohbet uygulaması. Bot yok, simülasyon yok.
Bu dosya, siteyi herkese açık bir link haline getirmek içindir.

> **Site henüz canlı değil.** Aşağıdaki adımlar yapılmadan kimse linke tıklayıp giremez.
> Adımlar bitince Render sana `https://bir-derdim-var.onrender.com` gibi bir link verir, o linki paylaşırsın.

## Önce gerekenler (sadece bunlar)

- Bir **GitHub hesabı** (ücretsiz, github.com)
- Bir **Render hesabı** (ücretsiz, render.com — GitHub hesabınla giriş yapabilirsin)
- Bu klasörün ZIP hali: `bir-derdim-var-real-deploy.zip` (node_modules ve özel dosyalar çıkarılmış, hazır)
- Yasal sayfalardaki işletici bilgileri: `public/legal/*.html` içindeki
  `[İŞLETİCİ ADI — DOLDURULACAK]` ve `[İLETİŞİM E-POSTASI — DOLDURULACAK]`
  yerlerini gerçek adın / e-postanla değiştirmen gerekir. Bunları uydurma,
  boş bırakma. Bu işi yapmadan site "gerçek yasal site" sayılmaz.

## Adım 1 — Kodu GitHub'a yükle (tarayıcıdan, terminal yok)

1. [github.com](https://github.com) adresine gir, hesabınla giriş yap. Hesabın yoksa ücretsiz aç.
2. Sağ üstteki **+** işaretine bas → **New repository** seç.
3. Repository name yaz: `bir-derdim-var`
4. **Public** seçili kalsın, **Create repository** bas.
5. Açılan sayfada **"uploading an existing file"** yazısına tıkla.
6. Bilgisayarındaki `bir-derdim-var-real-deploy.zip` dosyasını aç (ZIP'ten çıkar),
   içindeki **tüm dosyaları** seçip sayfaya sürükle-bırak.
   `node_modules` klasörü ZIP'te yoktur, yükleme; `render.yaml`, `DEPLOY.md`,
   `README.md`, `server.js`, `package.json` ve `public/` mutlaka olsun.
7. Altta **Commit changes** bas. Bitti — kod artık GitHub'da.

> Terminal biliyorsan kısayol:
> ```bash
> git init
> git add .
> git commit -m "Bir Derdim Var — ilk sürüm"
> git branch -M main
> git remote add origin https://github.com/KULLANICI-ADIN/bir-derdim-var.git
> git push -u origin main
> ```
> `.gitignore` zaten hazır: `node_modules/`, `.env`, yüklenen fotoğraflar ve
> şikayet kayıtları GitHub'a gitmez.

## Adım 2 — Render'da yayına al (tek tık, Blueprint)

1. [render.com](https://render.com) adresine gir, **GitHub ile giriş yap** (Sign up with GitHub).
2. Üstteki **New +** butonuna bas → **Blueprint** seç.
3. Listeden `bir-derdim-var` reposunu seç. Bulamazsan **Configure account** ile
   GitHub iznini ver, sonra tekrar dene.
4. Render, `render.yaml` dosyasını okuyup servisi otomatik doldurur:
   - Name: `bir-derdim-var`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free
   Bunlar yanlış görünüyorsa düzelt: Build Command kutusuna `npm install`,
   Start Command kutusuna `npm start` yaz.
5. **Apply** / **Create** bas. Render kurulumu başlatır, 2-5 dakika sürer.
   Loglarda `Bir Derdim Var çalışıyor` yazısını görünce hazırdır.
6. Sayfanın üstünde çıkan linke tıkla, örneğin:
   `https://bir-derdim-var.onrender.com`
   İşte bu linki insanlarla paylaşacaksın.
7. **Yönetici şifreni al:** `render.yaml` sayesinde Render, `ADMIN_PASSWORD`
   için rastgele güçlü bir değer üretir. Render panosunda servisini aç →
   **Environment** sekmesinde `ADMIN_PASSWORD` değerini görürsün. İstersen
   orada kendi şifrenle değiştir. Yönetici paneli: sitenin adresinin sonuna
   `/admin.html` ekle (ör. `https://bir-derdim-var.onrender.com/admin.html`),
   şifrenle giriş yap; odaları, mesaj ve fotoğraf geçmişini orada görürsün.
   Bu şifreyi kimseyle paylaşma.

> Blueprint çalışmazsa elle yap: **New + → Web Service →** repo'yu seç →
> Build Command: `npm install` → Start Command: `npm start` → **Create Web Service**.

## Adım 3 — Canlı linki test et (2 tarayıcı)

Tek başına test edersen eşleşme olmaz — bu hata değil, bot olmadığının kanıtıdır.

1. Linki normal tarayıcıda aç, bir de gizli pencerede (Chrome: Ctrl+Shift+N) aç.
2. Her ikisinde de doğum tarihi gir (18+ olmalı), 3 onay kutusunu işaretle.
3. Farklı rumuz yaz, aynı modu (ör. Dertleşmek) ve en az 1 ortak ilgiyi (ör. Müzik) seç.
4. Her ikisinde de **Eşleşmeye Başla** bas. Birkaç saniyede eşleşmelisiniz.
5. Birinden yaz, diğerinde görünmeli; fotoğraf göndermeyi de dene.
6. **Yeni Kişi** ve **Şikayet** butonlarının çalıştığını kontrol et.

## Bilmen gereken sınırlar

- **Ücretsiz planda sunucu uyur:** Kimse girmezse Render servisi durur, ilk
  açan kişi 30-60 saniye bekler. Bu normaldir, site bozuk değildir.
- **Fotoğraflar kalıcı değil:** Ücretsiz planda sunucu yeniden başlayınca
  `public/uploads/` silinebilir. Kalıcı foto için S3/R2 gerekir (sonraki adım).
- **Tek sunucu:** Eşleşme bellekte tutulur. Çok kullanıcı olursa Redis gerekir.
- **Sohbet geçmişi saklanır:** Mesaj ve fotoğraflar moderasyon / şikâyet incelemesi için `data/messages.jsonl` ve `public/uploads/` dosyasında tutulur; yalnızca işletici `/admin.html` panelinden görebilir. Otomatik silme yoktur. Şikayetler ayrıca zaman + sebep + oda kimliği olarak kaydedilir.
- **HTTPS:** Render linki otomatik `https://` olur, ek bir şey yapmana gerek yok.

## Alternatif — VPS (daha kontrollü, daha teknik)

Kendi sunucun varsa (Ubuntu):

```bash
sudo apt update && sudo apt install -y nodejs npm git
git clone https://github.com/KULLANICI-ADIN/bir-derdim-var.git
cd bir-derdim-var
npm install --production
cp .env.example .env
sudo npm install -g pm2
pm2 start server.js --name bir-derdim-var
pm2 save
pm2 startup
```

Alan adı + HTTPS için Nginx ters proxy kur (80/443 → 3000) ve Let's Encrypt
sertifikası al. WebSocket için Nginx'te `proxy_http_version 1.1` ve `Upgrade`
başlıkları gerekir — ayrıntı `README.md` dosyasında var. Yeni başlayanlar
için Render (yukarıdaki Adım 2) çok daha kolaydır.
