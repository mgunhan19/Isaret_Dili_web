# HandLingo — Neyi Nasıl Yaptık? (Geliştirme ve Sunum Rehberi)

Bu dosya, projede **hangi parçanın nerede olduğunu**, **verilerin nereden ve nasıl çekildiğini** ve **hangi ders notu kavramının nerede kullanıldığını** takip etmek için tutulur.

---

## 1. Klasör Mimarisi (Frontend / Backend / App Router)

- **`backend/`** — Veri tipleri, başlangıç verileri ve oyunlaştırma iş mantığı (ileride Prisma/PostgreSQL ve API Route'lar buraya bağlanacak):
  - `backend/tipler.ts`: Tüm veri modellerinin TypeScript `interface` tanımları (`Ders`, `Oyuncu`, `Rozet`, `Gorev`, `PuanKaydi`, `SeviyeBilgisi`). *(Hafta 2 Ders Notu)*
  - `backend/veriler.ts`: TİD dersleri, rozetler, görevler ve örnek oyuncular. *(Hafta 5 notundaki gibi veritabanı bağlanana kadar sabit dizi olarak tutulur.)*
  - `backend/oyunlastirma.ts`: `seviyeHesapla()`, `rozetKazanildiMi()`, `liderlikTablosuOlustur()` fonksiyonları (`filter`, `sort`, `map`). *(Hafta 2 Ders Notu)*
- **`frontend/`** — Arayüz bileşenleri, Context'ler ve özel hook'lar:
  - `frontend/components/TemaSaglayici.tsx` & `TemaButonu.tsx`: `createContext` + `useEffect` ile `<html>` etiketine `dark` sınıfı ekleyip çıkaran koyu tema sistemi. *(Hafta 4 & Hafta 6 Ders Notu)*
  - `frontend/components/OturumSaglayici.tsx`: Giriş yapan oyuncunun durumunu tutan Context; başlangıç verisini `app/layout.tsx` veritabanından okuyup verir (giriş yoksa `null`). *(Hafta 4 Ders Notu)*
  - `frontend/hooks/useFetch.ts`: API uçlarından `fetch` + `yanit.ok` + `try/catch` ile veri çekmek için özel hook. *(Hafta 2 & Hafta 4 Ders Notu)*
  - `frontend/components/DersKarti.tsx`, `RozetKarti.tsx`, `GorevKarti.tsx`, `DersPratikAlani.tsx`: Props alan, `map` + `key` ve koşullu render (`&&`, `?:`) kullanan yeniden kullanılabilir bileşenler. *(Hafta 3 & Hafta 6 Ders Notu)*
- **`app/`** — Next.js App Router sayfaları ve birbirinden bağımsız layout'lar:
  - `app/layout.tsx`: Kök HTML çerçevesi (yalnızca `TemaSaglayici` ve `OturumSaglayici` sarar).
  - `app/(oyuncu)/layout.tsx`: Oyuncu uygulamasının menüsü (`Navigasyon.tsx`) ve altbilgisi. Yönetici linki içermez.
  - `app/(oyuncu)/page.tsx`, `dersler/`, `dersler/[id]/`, `liderlik/`, `gorevler/`, `profil/`: Varsayılan olarak **Sunucu Bileşeni** olan sayfalar (`Metadata` tanımlı); yalnızca etkileşimli parçalar `"use client"` bileşenindedir. *(Hafta 5 Ders Notu)*
  - `app/admin/layout.tsx` & `app/admin/page.tsx`: Oyuncu uygulamasından tamamen **ayrı Yönetici Paneli** (kendi üst menüsü ve giriş formu vardır).

---

## 2. Harf/Kelime Verileri ve Görseller Nereden Geliyor? Kodda Nasıl Çekiliyor?

### Neden `tidsozluk.aile.gov.tr` sitesinden otomatik veri çekmedik?
- **T.C. Aile ve Sosyal Hizmetler Bakanlığı Güncel Türk İşaret Dili Sözlüğü (`https://tidsozluk.aile.gov.tr/`)** herkese açık bir REST API sunmamaktadır.
- Resmi siteden izinsiz veri kazıma (scraping) veya video bağlantısı çekme (hotlinking) hem telif/kullanım koşullarına aykırıdır hem de CORS/URL değişikliği sebebiyle canlıda bozulur.

### Bunun yerine ne yaptık?
1. **Veri Kaynağı (`backend/veriler.ts`):**
   - Her ders nesnesi `DERSLER` dizisinde tanımlıdır.
   - Her derste gerçek Türk İşaret Dili (TİD) kuralına göre `elSayisi: "tek" | "cift"` (tek el / iki el), adım adım yapılış (`adimlar`), ipucu (`ipucu`), geçici emoji (`emoji`) ve resmi doğrulama bağlantısı (`kaynakUrl: "https://tidsozluk.aile.gov.tr/"`) bulunur.
2. **Kodda Nasıl Okunuyor?**
   - **Ders listesi (`app/(oyuncu)/dersler/page.tsx`):** `import { DERSLER } from "@/backend/veriler"` ile diziyi sunucuda okuyup `DersListesiIstemci` bileşenine `props` olarak geçirir.
   - **Ders detayı (`app/(oyuncu)/dersler/[id]/page.tsx`):** Dinamik rota parametresi `params.id` ile `DERSLER.find((d) => d.id === params.id)` çağrılır; bulunamazsa `notFound()` çalışır.
   - Sayfada **"Resmi TİD Sözlüğünde Doğrula ↗"** bağlantısı `ders.kaynakUrl` üzerinden yeni sekmede açılır.
3. **Kendi Gerçek Görsel/Videonu Nasıl Eklersin?**
   - Görselleri `public/medya/tid/` klasörüne (`a.png`, `b.png` vb.) ekle.
   - `backend/veriler.ts` içinde ilgili derse `gorselUrl: "/medya/tid/a.png"` satırını ekle.

---

## 3. Hafta 7 & Hafta 11 Ders Notları — Veri Çekme, API ve Back-end Mimarisi

**Kaynaklar:** *Hafta 7 Ders Notu — Veri Çekme ve API Route'ları* · *Hafta 11 Ders Notu — Next.js ile Back-end Geliştirme*

### Hafta 7 Temel Kavramları (Uygulanan Kurallar)
- **Route Handlers (`route.ts`):** HTTP metotlarıyla aynı adlı fonksiyonlar (`GET`, `POST`, `PATCH`, `DELETE`), `Response.json()`, durum kodları (`200`, `201`, `400`, `404`), dinamik segment (`await params`), sorgu parametreleri (`NextRequest` + `nextUrl.searchParams`).
- **Server Actions (`"use server"`):** Formların doğrudan `action={...}` ile sunucuya veri göndermesi, `formData.get(...)` ile veri okuma, `revalidatePath(...)` ile güncel liste yenileme.
- **Sunucuda Veri Çekme & Caching:** Sunucu bileşenlerinde `async/await` ile doğrudan veri katmanını çağırma; tazeleme stratejileri (`force-cache`, `revalidate`, `revalidatePath`, `force-dynamic`).

### İsteğin Sunucudaki Katmanları (Hafta 11)
`İstemci İsteği → proxy.ts (ön kontrol / 401) → route.ts (isteği okur) → Zod 4 şema doğrulama (400) → Veri katmanı (server-only) → Yanıt (200 / 201 / 204)`

### Temel Kurallar ve Kullanılacak Yapılar
1. **REST Kaynak & CRUD Tasarımı:**
   - Adreslerde çoğul isim kullanılır, fiil kullanılmaz (`/api/gorevler`, `/api/gorevler/[id]`).
   - `GET /api/gorevler` (filtreli liste → `200`), `POST /api/gorevler` (oluştur → `201` + `Location` başlığı).
   - `GET /api/gorevler/[id]` (`200` / `404`), `PATCH /api/gorevler/[id]` (kısmi güncelleme → `200`), `DELETE /api/gorevler/[id]` (silme → `204` gövdesiz).
   - CRUD dışı eylemler alt kaynak olur: `POST /api/gorevler/[id]/tamamla` (oyuncu oturumdan alınır; giriş yoksa `401`, görev yoksa `404`, pasifse veya zaten tamamlandıysa `409`, başarılıysa `{ oyuncu, kazanilanXp }` — XP miktarına sunucu karar verir).
2. **Girdi Doğrulama (Zod 4):**
   - `zod` (v4) ile ortak şemalar tek dosyada (`semalar.ts`) tanımlanır; hem Route Handler hem Server Action aynı şemayı kullanır.
   - `.safeParse()` ve `z.flattenError(err).fieldErrors` kullanılır; sayılar için `z.coerce.number()`, metinlerde `.trim()`, güncelleme şemasında `.partial()` (varsayılan değer olmadan) kullanılır.
3. **Tutarlı Hata Yönetimi (`api.ts`):**
   - Tüm hatalar `{ hata: { mesaj, ayrinti? } }` biçiminde döner.
   - Yardımcı fonksiyonlar: `hata()`, `dogrulamaHatasi()`, `govdeOku()`, `idOku()`.
   - Standart HTTP kodları: `400` (geçersiz girdi), `401` (kimlik/anahtar yok), `403` (yetki yok), `404` (bulunamadı), `409` (çakışma — örn. pasif görev), `500` (beklenmeyen hata — ayrıntı yalnızca sunucu logunda kalır).
4. **Server Actions ve `useActionState`:**
   - Form doğrulama hataları ve kullanıcının girdiği değerler (`{ hatalar, degerler }`) `useActionState` ile forma geri döndürülür (`defaultValue` ile silinmez).
   - Başarı sonrası `revalidatePath()` ve `try/catch` dışında `redirect()` çağrılır.
5. **Sunucu Güvenliği, `.env.local` ve `proxy.ts`:**
   - Yalnızca sunucuda çalışacak veri katmanı dosyalarının başına `import "server-only";` eklenir.
   - Gizli bilgiler `.env.local` dosyasında tutulur (`OTURUM_ANAHTARI=...`), asla `NEXT_PUBLIC_` öneki verilmez.
   - Proje kökündeki `proxy.ts` (Next.js 16'da `middleware.ts`'nin güncel adı) Hafta 11'de `x-api-anahtari` kontrolü yapıyordu; Hafta 12'de yerini oturum ve rol kontrolü aldı (bkz. bölüm 4).
   - Bellek içi geçici veri katmanında `globalThis` kullanılır; veritabanı (Prisma/PostgreSQL) bağlandığında yalnızca veri katmanı fonksiyonlarının içi güncellenir.
   - **Sürüm Notu:** `proxy.ts` ve `useActionState` için Next.js 16 + React 19 + Zod 4 uyumu dikkate alınacaktır.

---

## 4. Hafta 12 — Kimlik Doğrulama ve Yetkilendirme

**Kaynak:** *Hafta 12 Ders Notu — Kimlik Doğrulama ve Yetkilendirme* (hazır kütüphane yok; yalnızca `jose` paketi eklendi)

**Akış:** `Form → Server Action → Zod → DAL (scrypt karşılaştırma) → imzalı JWT → httpOnly çerez`. Sonraki isteklerde `proxy.ts` yalnızca çerezin imzasına bakar, asıl kararı `backend/dal.ts` rolü veritabanından okuyarak verir.

| Dosya | Görevi |
| :--- | :--- |
| `backend/parola.ts` | `scrypt` + rastgele tuz ile hash, `timingSafeEqual` ile karşılaştırma |
| `backend/oturum.ts` | JWT imzalama/doğrulama ve `oturum` çerezi (7 gün, `httpOnly`, `sameSite: lax`, canlıda `secure`) |
| `backend/kullanicilar.ts` | Prisma ile kullanıcı bulma ve oluşturma; `YONETICI_EPOSTA` ile kayıt olan yönetici olur |
| `backend/dal.ts` | `mevcutKullanici()`, `girisGerekli()`, `yoneticiGerekli()`, `kimlikDogrula()` |
| `backend/oyuncular.ts` | Profil ve liderlik verisini veritabanından okur |
| `backend/api.ts` → `yetkiKontrol()` | Route Handler'larda `401` (giriş yok) / `403` (yetki yok) |
| `app/hesap/actions.ts` | `kayitOl`, `girisYap`, `cikisYap` Server Action'ları |
| `app/api/oturum/route.ts` | Oyun/mobil istemci için JSON ile giriş, "ben kimim" ve çıkış |
| `proxy.ts` | Girişsiz kullanıcıyı `/profil` ve `/gorevler`'den `/giris`'e, yetkisizi `/admin/...`'den `/admin`'e yönlendirir |

**E-posta doğrulama (ders notunda yok, ek özellik):** `kayitOl` hesabı hemen açmaz. Bilgiler `bekleyen_kayitlar` tablosuna yazılır, `backend/eposta.ts` 6 haneli kodu gönderir, kullanıcı kodu `/kayit/dogrula` sayfasında girince hesap `kullanicilar` tablosunda oluşur (`backend/bekleyenKayitlar.ts`). Kod 10 dakika geçerlidir, 5 hatalı denemede kilitlenir, yeni kod dakikada bir istenebilir; veritabanında kodun da yalnızca hash'i durur. Kaydı başlatan tarayıcı `bekleyen_kayit` çereziyle tanınır.

**Neden kontrol iki yerde?** Proxy atlanabilir ve çerezdeki rol eski olabilir. Bu yüzden her korumalı sayfa, Server Action ve yazma ucu kontrolü kendi içinde tekrar yapar.

**Görev tamamlama:** `gorevTamamla()` görev kaydını, puan kaydını ve toplam XP'yi tek `$transaction` içinde yazar; `(kullanici_id, gorev_id)` bileşik anahtarı aynı görevin iki kez ödül vermesini engeller.

**Henüz sunucuya taşınmayanlar:** Ders/pratik XP'si, günlük seri ve rozet yönetimi hâlâ tarayıcıdaki Context'te; sayfa yenilenince kaybolur. Görevin hedefinin gerçekten yapılıp yapılmadığı da henüz kontrol edilmiyor.

---

## 5. Yapılan Değişiklik Günlüğü

- **Başlangıç Kurulumu:** Next.js (App Router), TypeScript, Tailwind CSS (`darkMode: "class"`) kuruldu.
- **Klasör Ayrımı:** Proje `frontend/`, `backend/` ve `app/` olarak ayrıldı; Yönetici Paneli `/admin` altında bağımsız layout ve giriş ekranıyla ayrıldı.
- **TİD Sözlük Medya İçe Aktarımı & Doğrulama Temizliği:**
  - Uygulama içindeki tüm *"TİD sözlüğünde doğrula"* butonları, bağlantıları ve metinleri kaldırıldı.
  - `scripts/import-tid.ts` (`npm run import:tid`) yazıldı: `robots.txt` kontrolü ve istekler arası 1 sn bekleme ile `tidsozluk.aile.gov.tr` üzerinden gerçek video (`.mp4`) ve el şekli görsellerini (`.png`) `public/media/` altına indirip `data/tid-content.json` dosyasını üretir (hotlink ve yapay zekâ üretimi yok; bulunamayanlar `icerik_yok` işaretlenir).
  - `backend/tidIcerik.ts` (`server-only`) merkezi JSON dosyasını okur; `frontend/components/TidMedyaOynatici.tsx` lazy-load, `preload="metadata"`, sessiz döngü, `0.5x` yavaş oynatma, skeleton ve fallback desteği sunar.
  - `frontend/components/DersPratikAlani.tsx` yalnızca `data/tid-content.json` kayıtlarını kullanan medya tabanlı quiz ve eşleştirme alıştırmasına geçirildi.
  - `/admin/icerik` sayfası eklenerek hangi harf ve kelimenin video/görselinin mevcut, hangisinin eksik olduğu tabloyla görünür hale getirildi.
- **Hafta 11 Notları Eklendi:** REST CRUD, Zod 4, tutarlı hata yanıtları, `useActionState`, `server-only`, `.env.local` ve `proxy.ts` kuralları proje notlarına işlendi.
- **Ortam Değişkenleri:** Gizli bilgiler için `.env.local` (GitHub'a gitmez) ve ekip paylaşımı için `.env.example` şablonu oluşturuldu.
- **Hafta 11 Back-end Uygulandı:**
  - `Next.js 16`, `React 19`, `zod` (v4) ve `server-only` kuruldu.
  - `backend/semalar.ts` (Zod 4 şemaları), `backend/api.ts` (tutarlı hata yardımcıları) ve `backend/gorevDeposu.ts` (`server-only` + `globalThis` veri katmanı) eklendi.
  - `proxy.ts` ile `/api/:path*` yazma isteklerine (`POST`, `PATCH`, `DELETE`) `.env.local` üzerinden `x-api-anahtari` ön kontrolü (`401`) eklendi.
  - REST CRUD uçları yazıldı: `app/api/gorevler/route.ts` (`GET`, `POST 201+Location`), `app/api/gorevler/[id]/route.ts` (`GET`, `PATCH`, `DELETE 204`) ve `app/api/gorevler/[id]/tamamla/route.ts` (`POST` → `404` / `409` / `{ oyuncu, kazanilanXp }`).
  - `app/admin/actions.ts` ve `app/admin/AdminPaneliIstemci.tsx` içinde yönetici girişi (`.env.local` doğrulamalı) ve görev ekleme formu `Server Action` + `useActionState` ile bağlandı.
- **Özgün Marka Kimliği & Tasarım Yenilemesi:**
  - **Renk Paleti (CSS Değişkenleri):** `app/globals.css` ve `tailwind.config.js` içinde 3 ana renk tanımlandı — Ana renk derin çam yeşili (`#134E4A`), tek vurgu rengi terracotta (`#E86A33`), nötr zemin (`#FAF7F2` açık / `#0F1F1A` koyu).
  - **Arka Plan:** AI görselleri ve bulanık blob'lar kaldırıldı; düz renk + çok hafif nokta ızgarası (`.handlingo-canvas`) uygulandı.
  - **Hero & Marka Logosu:** Özel geometrik SVG logo (`HandLingoLogo.tsx`) ve düz renkli TİD harf kartları (A, B, C) illüstrasyonu (`HeroKartIllustrasyon.tsx`) eklendi; başlıkta yalnızca *"XP Kazan"* vurgulu.
  - **İkonlar & Kartlar:** Tüm emojiler kaldırılıp tek tip çizgi kalınlığına sahip `lucide-react` ikonlarına geçildi; kartlarda `1px` border, `8–12px` köşe yuvarlama ve düz buton stili kullanıldı.
  - **Tipografi:** `next/font/google` ile başlıklar için **Bricolage Grotesque**, gövde metni için **DM Sans** eklendi.
- **PostgreSQL + Prisma ORM Veritabanı Katmanı (Hafta 9 & Final):**
  - `prisma@6`, `@prisma/client@6`, `dotenv`, `dotenv-cli` ve `tsx` kuruldu.
  - `prisma/schema.prisma` içinde 3NF uyumlu **8 ilişkili tablo** tanımlandı: `kullanicilar`, `dersler`, `ders_tamamlamalari`, `puan_kayitlari`, `rozetler`, `kullanici_rozetleri` (bileşik PK), `gorevler`, `kullanici_gorevleri` (bileşik PK).
  - `backend/prisma.ts` (`server-only` + `globalThis` tekil Prisma istemcisi) ve `prisma/seed.ts` (TİD dersleri, 6 rozet, 4 görev, `scrypt` tuzlu parola hash'li demo yönetici/oyuncu + örnek kullanıcılar ve puan/rozet geçmişleri) yazıldı.
  - `backend/gorevDeposu.ts` bellek içi `globalThis` dizisinden gerçek Prisma (`prisma.gorev`) sorgularına geçirildi; `P2002` çakışma ve `P2025` bulunamadı hataları yönetildi.
  - `README.md` içine Mermaid ER diyagramı, kurulum komutları (`db:migrate`, `db:seed`) ve demo hesap bilgileri eklendi.
- **Kimlik Doğrulama ve Yetkilendirme (Hafta 12):**
  - `/kayit`, `/giris`, çıkış ve `/api/oturum` eklendi; yönetici girişi `.env.local`'daki sabit şifre yerine veritabanındaki hesap ve role bağlandı.
  - Görev ekleme, güncelleme ve silme hem API'de hem Server Action'da yalnızca yöneticiye açıldı; `x-api-anahtari` kaldırıldı.
  - Profil, üst menü ve liderlik tablosu örnek oyuncular yerine veritabanındaki kullanıcıları gösteriyor; `ORNEK_OYUNCULAR` silindi.
- **E-posta Doğrulama:** Kayıt artık e-postaya giden kodla tamamlanıyor; `nodemailer` paketi, `bekleyen_kayitlar` tablosu ve `/kayit/dogrula` sayfası eklendi.
