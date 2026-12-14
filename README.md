# ETİC – Kurumsal Tanıtım Sitesi

Next.js 15 + Supabase. **Cloudflare kullanılmaz.** Netlify, Vercel ya da kendi sunucunuzda çalışır.

## Ne değişti?

* **Dönen görseller:** Yönetim panelinden yüklenen slider görselleri ana sayfada kendiliğinden
  (5 sn) yumuşak geçişle döner; fareyle üstüne gelince durur, telefonda kaydırılabilir.
* **Bilgiler artık kaydolur:** Tüm kayıt işlemleri sunucu üzerinden yapılır. Bir şey yanlışsa
  (ayar eksik, tablo yok…) panelin üstünde **kırmızı bir uyarı** açıkça yazar; eskiden sessizce başarısız oluyordu.
* **Yönetici şifresi güvenli:** Eskiden `270027` şifresi sitenin herkese açık kodunun içindeydi
  (tarayıcıdan okunabilirdi). Artık şifre sunucuda (`ADMIN_PASSWORD`) durur; yanlış denemeler sınırlıdır.
  **Eski şifreyi başka yerde kullanıyorsanız değiştirin.**
* **Veritabanı kilitli:** Tarayıcıya veritabanı anahtarı gönderilmez; ziyaretçiler veriyi okuyup değiştiremez.
* **Fotoğraflar küçültülür:** Telefon fotoğrafları yüklenmeden önce otomatik küçültülür (hızlı açılış, yükleme sınırı sorunu yok).
* Silinen slayt/proje/görselin dosyası depodan da silinir.

## Kurulum (bir kerelik, ~10 dakika)

### 1) Supabase
1. [supabase.com](https://supabase.com) → projenizi açın (yoksa ücretsiz oluşturun).
2. **SQL Editor → New query** → `supabase/schema.sql` içeriğini yapıştırın → **Run**.
   (Tabloları, görsel deposunu oluşturur ve eski "herkes yazabilir" izinlerini kapatır. Mevcut verilerinizi silmez.)
3. **Project URL** değerini ve **Project Settings → API Keys** sayfasından **secret** anahtarını (`sb_secret_...`) kopyalayın.

### 2) Ortam değişkenleri
Barındırma panelinde şu üçünü ekleyin (`.env.example` dosyasına bakın):

| Ad | Değer |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | secret anahtarı (**gizli**, kimseyle paylaşmayın) |
| `ADMIN_PASSWORD` | `/admin` için belirleyeceğiniz uzun şifre |

### 3) Yayınlama
* **Netlify:** GitHub'a yükleyin → *Add new site → Import from Git*. Ayarlar `netlify.toml`'dan gelir.
  Ortam değişkenlerini ekledikten sonra **Deploy**.
* **Vercel:** *Add New → Project* → depoyu seçin → ortam değişkenlerini ekleyip **Deploy**.
* **Kendi sunucunuz:** `npm install && npm run build && npm start` (ortam değişkenleriyle).

Yayından sonra `https://siteniz/admin` adresinden giriş yapın.

## Yerelde deneme
```bash
cp .env.example .env.local   # doldurun
npm install
npm run dev                  # http://localhost:3000
```

## Sorun giderme
* Panelde kırmızı uyarı → mesajı okuyun; genelde `supabase/schema.sql` çalıştırılmamıştır ya da ortam
  değişkeni eksiktir. Ortam değişkenini ekledikten/değiştirdikten sonra siteyi **yeniden yayınlayın**.
* "ADMIN_PASSWORD ayarlanmamış" → 2. adımdaki üçüncü değişkeni ekleyin.
* Görsel yüklenmiyor → yalnızca JPG, PNG, GIF, WebP kabul edilir (en fazla 4 MB; büyük fotoğraflar otomatik küçültülür).
