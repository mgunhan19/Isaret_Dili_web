# HandLingo — Neyi Nasıl Yaptık? (Geliştirme ve Sunum Rehberi)

Bu dosya, projede **hangi parçanın nerede olduğunu**, **verilerin nereden ve nasıl çekildiğini** ve **hangi ders notu kavramının nerede kullanıldığını** takip etmek için tutulur.

---

## 1. Klasör Mimarisi (Frontend / Backend / App Router)

- **`backend/`** — Veri tipleri, başlangıç verileri ve oyunlaştırma iş mantığı (ileride Prisma/PostgreSQL ve API Route'lar buraya bağlanacak):
  - `backend/tipler.ts`: Tüm veri modellerinin TypeScript `interface` tanımları (`Ders`, `Oyuncu`, `Rozet`, `Gorev`, `PuanKaydi`, `SeviyeBilgisi`). *(Hafta 2 Ders Notu)*
  - `backend/veriler.ts`: Oyunlaştırma kurallarının sabit değerleri (`PUAN_KURALLARI`, `GECME_YUZDESI`, `ROZET_KOSULLARI`).
  - `backend/oyunlastirma.ts`: `seviyeHesapla()`, `rozetKazanildiMi()`, `liderlikTablosuOlustur()` fonksiyonları (`filter`, `sort`, `map`). *(Hafta 2 Ders Notu)*
- **`frontend/`** — Arayüz bileşenleri, Context'ler ve özel hook'lar:
  - `frontend/components/TemaSaglayici.tsx` & `TemaButonu.tsx`: `createContext` + `useEffect` ile `<html>` etiketine `dark` sınıfı ekleyip çıkaran koyu tema sistemi. *(Hafta 4 & Hafta 6 Ders Notu)*
  - `frontend/components/OturumSaglayici.tsx`: Giriş yapan oyuncunun durumunu tutan Context; başlangıç verisini `app/(oyuncu)/layout.tsx` veritabanından okuyup verir (giriş yoksa `null`). *(Hafta 4 Ders Notu)*
  - `frontend/hooks/useFetch.ts`: API uçlarından `fetch` + `yanit.ok` + `try/catch` ile veri çekmek için özel hook. *(Hafta 2 & Hafta 4 Ders Notu)*
  - `frontend/components/DersYolu.tsx`, `RozetKarti.tsx`, `GorevKarti.tsx`, `DersPratikAlani.tsx`: Props alan, `map` + `key` ve koşullu render (`&&`, `?:`) kullanan yeniden kullanılabilir bileşenler. *(Hafta 3 & Hafta 6 Ders Notu)*
- **`app/`** — Next.js App Router sayfaları ve birbirinden bağımsız layout'lar:
  - `app/layout.tsx`: Kök HTML çerçevesi (yalnızca `TemaSaglayici` sarar; veritabanına gitmez).
  - `app/(oyuncu)/layout.tsx`: Giriş yapan oyuncuyu okuyup `OturumSaglayici`'ya verir; oyuncu uygulamasının menüsü (`Navigasyon.tsx`) ve altbilgisi buradadır. Yönetici linki içermez.
  - `app/(oyuncu)/page.tsx`, `dersler/`, `dersler/[id]/`, `liderlik/`, `gorevler/`, `profil/`: Varsayılan olarak **Sunucu Bileşeni** olan sayfalar (`Metadata` tanımlı); yalnızca etkileşimli parçalar `"use client"` bileşenindedir. *(Hafta 5 Ders Notu)*
  - `app/admin/layout.tsx` & `app/admin/page.tsx`: Oyuncu uygulamasından tamamen **ayrı Yönetici Paneli** (kendi üst menüsü ve giriş formu vardır).

---

## 2. Harf/Kelime Verileri ve Görseller Nereden Geliyor? Kodda Nasıl Çekiliyor?

### Videolar nereden geldi?
1. **Önce TİD sözlüğünden indirdik:** İlk videoları ve el şekli görsellerini `https://tidsozluk.aile.gov.tr` sitesinden `scripts/import-tid.ts` adlı bir betikle indirdik. Bu betiği sonradan kaldırdık.
2. **Sonra kendi videolarımızı koyduk:** İndirdiğimiz videoların yerine Blender'da yaptığımız su samuru karakterinin videolarını koyduk. Karakterin hareketlerini TİD videolarına bakarak yaptık.
3. **Sözlük adresi nerede duruyor?** Hareketin hangi sözlük kaydına göre yapıldığı `data/tid-content.json` içindeki `kaynak_url` alanında yazar. Bu adres sitede bağlantı olarak gösterilmez.

### Veriler hangi dosyada?
1. **Veri Kaynağı:**
   - **Dersler (`backend/mufredat.ts`):** Derslerin sırası, başlığı ve hangi derste hangi işaretlerin olduğu `DERS_PLANI` dizisinde yazar.
   - **Harf ve kelimeler (`data/tid-content.json`):** Her kayıtta işaretin adı (`metin`), açıklaması (`aciklama`), video yolu (`video_url`) ve görsel yolu (`gorsel_url`) bulunur. Bu dosyayı `backend/tidIcerik.ts` okur.
   - **Videolar ve görseller (`public/media/`):** Örneğin `kelime-merhaba.mp4` ve `kelime-merhaba.png`. Şu an 32 kelimenin videosu var; harflerin ve 3 kelimenin (Günaydın, Hoş Geldin, Türkiye) videosu henüz yok.
2. **Kodda Nasıl Okunuyor?**
   - **Hangi dersler görünür?** `backend/mufredat.ts` içindeki `dersleriGetir()`, yalnızca bütün işaretlerinin videosu olan dersleri verir. Bu yüzden planda 15 ders var ama şu an 8 ders görünüyor.
   - **Ders listesi (`app/(oyuncu)/dersler/page.tsx`):** `dersleriGetir()` ile dersleri sunucuda okuyup `DersYolu` bileşenine `props` olarak geçirir.
   - **Ders detayı (`app/(oyuncu)/dersler/[id]/page.tsx`):** Adresteki `id` değerini `await params` ile alır ve dersi `dersleriGetir().find((d) => d.id === id)` ile bulur. Ders yoksa `notFound()` çalışır, eski kelime adresleri ise `/sozluk` sayfasına yönlendirilir. Ders kilitliyse oyuncu `/dersler` sayfasına döner.
   - **Dersin adımları:** `dersAdimlariniGetir()` öğretme, soru ve eşleştirme adımlarını hazırlar, `DersPratikAlani` bileşeni bunları sırayla gösterir.
   - **Sözlük (`app/(oyuncu)/sozluk/[id]/page.tsx`):** Tek bir işaretin videosunu `TidMedyaOynatici` bileşeni oynatır.
3. **Yeni Video Nasıl Eklenir?**
   - Videoyu ve görselini `public/media/` klasörüne koy (ör. `harf-a.mp4`, `harf-a.png`).
   - `data/tid-content.json` içinde o işaretin `video_url` ve `gorsel_url` alanlarına yolunu yaz (ör. `/media/harf-a.mp4`), `durum` alanını `tam` yap.
   - Dersteki bütün işaretlerin videosu tamamlanınca ders kendiliğinden görünür.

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
| `backend/dal.ts` | `mevcutKullanici()`, `girisGerekli()`, `yoneticiGerekli()`, `girisDene()` |
| `backend/oyuncular.ts` | Profil ve liderlik verisini veritabanından okur |
| `backend/api.ts` → `yetkiKontrol()` | Route Handler'larda `401` (giriş yok) / `403` (yetki yok) |
| `app/hesap/actions.ts` | `kayitOl`, `girisYap`, `cikisYap` Server Action'ları |
| `app/api/oturum/route.ts` | Oyun/mobil istemci için JSON ile giriş, "ben kimim" ve çıkış |
| `proxy.ts` | Girişsiz kullanıcıyı `/profil` ve `/gorevler`'den `/giris`'e, yetkisizi `/admin/...`'den `/admin`'e yönlendirir |

**E-posta doğrulama (ders notunda yok, ek özellik):** `kayitOl` hesabı hemen açmaz. Bilgiler `bekleyen_kayitlar` tablosuna yazılır, `backend/eposta.ts` 6 haneli kodu gönderir, kullanıcı kodu `/kayit/dogrula` sayfasında girince hesap `kullanicilar` tablosunda oluşur (`backend/bekleyenKayitlar.ts`). Kod 10 dakika geçerlidir, 5 hatalı denemede kilitlenir, yeni kod dakikada bir istenebilir; veritabanında kodun da yalnızca hash'i durur. Kaydı başlatan tarayıcı `bekleyen_kayit` çereziyle tanınır.

**Neden kontrol iki yerde?** Proxy atlanabilir ve çerezdeki rol eski olabilir. Bu yüzden her korumalı sayfa, Server Action ve yazma ucu kontrolü kendi içinde tekrar yapar.

**Görev tamamlama ve sunucu doğrulaması:** Her görev veritabanında `kosulTipi` (`dersTamamla`, `isaretOgren`, `hatasizDers`), `hedefSayi` ve gerçek bir `bitisTarihi` (`timestamptz`) tutar. `backend/gorevDeposu.ts` içindeki `ilerlemeHesapla()` yalnızca görev oluşturulduktan sonra ve süresi dolmadan yapılan `ders_tamamlamalari` kayıtlarını sayar (`Set` ile tekrarsız). `oyuncuGorevleriniGetir()` yalnızca aktif ve süresi dolmamış görevleri ilerlemeleriyle birlikte `/gorevler` sayfasına verir. Oyuncu `GorevKarti.tsx` üzerinden **"Ödülü Al"** düğmesine bastığında `odulAlAction` Server Action'ı çalışır; `gorevTamamla()` hedefi ve bitiş tarihini sunucuda yeniden doğrular, görev kaydını, puan kaydını, toplam XP'yi ve hak edilen rozetleri tek `$transaction` içinde yazar. `(kullanici_id, gorev_id)` bileşik anahtarı (`P2002`) aynı görevin iki kez ödül vermesini engeller. Yönetici panelinde `app/admin/GorevFormu.tsx` tek form üzerinden hem yeni görev ekler hem mevcut görevleri düzenler.

### Ders XP'si, günlük seri ve rozetler sunucuda (Final yönergesi, Hafta 13 kontrolü)

Yönerge kuralı: *istemci yalnızca "kullanıcı şu eylemi yaptı" der, kaç puan kazanıldığına sunucu karar verir.*

`DersPratikAlani.tsx → dersTamamlaAction (Server Action) → oturum kontrolü (DAL) → Zod → cevap kontrolü → dersiTamamla() → revalidatePath`

| Dosya | Görevi |
| :--- | :--- |
| `app/(oyuncu)/dersler/actions.ts` | `dersTamamlaAction`: tarayıcıdan XP değil, verilen cevapları alır *(Hafta 7, 11, 12)* |
| `backend/dersTamamlama.ts` | `cevaplariDegerlendir()` doğruluğu bulur; `dersiTamamla()` tamamlama, puan, seri ve rozeti tek `$transaction` içinde yazar |
| `backend/oyunlastirma.ts` | `gunFarki()`, `yeniSeriHesapla()`, `guncelSeri()`: Türkiye saatine göre seri hesabı; `rozetKazanildiMi()` |
| `backend/rozetDeposu.ts` | Rozet ekleme/düzenleme/silme ve `rozetleriVer()`: koşulu sağlanan rozetleri otomatik verir |
| `app/admin/RozetFormu.tsx` | Rozet formu; ekleme ve düzenleme aynı bileşen, `useActionState` ile hata gösterir *(Hafta 11)* |

**Sorulabilecekler:**
- *Seri nasıl sıfırlanıyor?* Zamanlanmış bir iş yok. Son ders tarihine bakılır: dün veya bugün değilse seri 0 gösterilir, sonraki ders seriyi 1'den başlatır.
- *Butona iki kez basılırsa iki kat XP gelir mi?* Hayır. Transaction'ın ilk adımı kullanıcı satırını günceller ve kilitler; ikinci istek bekler, dersin bugün yapıldığını görür ve XP yazmaz.
- *Aynı rozet iki kez verilir mi?* Hayır, `kullanici_rozetleri` tablosunun bileşik birincil anahtarı engeller *(Hafta 9)*.
- *Yeni eklenen rozeti eski oyuncular ne zaman alır?* Koşulu sağlıyorlarsa bir sonraki derslerinde veya görevlerinde.

---

## 4.1. Hafta 13 — Giriş Sınırı, Hata Sayfası, Ortam Değişkenleri, Silme Onayı

**Kaynak:** *Hafta 13 Ders Notu — Full-Stack Entegrasyon ve Güvenlik*

| Dosya | Görevi |
| :--- | :--- |
| `backend/sinir.ts` | Hatalı girişleri e-postaya göre sayar: 15 dakikada en fazla 5 |
| `backend/dal.ts` → `girisDene()` | Üç giriş yolu da (oyuncu formu, yönetici formu, `POST /api/oturum`) buradan geçer; sınır aşılırsa API `429` döner |
| `backend/env.ts` | `.env.local` değerlerini Zod ile doğrular; kodun geri kalanı `process.env` yerine `env` kullanır |
| `frontend/components/HataEkrani.tsx` | Türkçe hata ekranı. `app/error.tsx`, `app/(oyuncu)/error.tsx` ve `app/admin/error.tsx` bunu gösterir |
| `app/admin/SilDugmesi.tsx` | `useState` ile önce "Emin misin?" sorar, "Evet, sil" denince siler |

**Sorulabilecekler:**
- *Neden deneme, parolaya bakılmadan önce sayılıyor?* Aynı anda gönderilen 20 istek de sınırı aşamasın diye. Parola doğruysa sayaç sıfırlanır.
- *Sayaç nerede duruyor?* Sunucunun belleğinde. Sunucu yeniden başlayınca sıfırlanır; birden çok sunucu varsa ortak bir depo gerekir.
- *Oyuncu neden `app/layout.tsx` yerine `app/(oyuncu)/layout.tsx` içinde okunuyor?* `error.tsx` kendi klasöründeki düzenin hatasını yakalamaz, hata bir üst klasöre gider. Kök düzenin üstü olmadığı için okuma bir alt klasöre taşındı; hatayı artık `app/error.tsx` yakalıyor.
- *Notta `reset()` var, burada neden `retry()`?* Projedeki Next.js 16.5'te `reset()` veriyi sunucudan yeniden istemez, `retry()` ister.

---

## 5. Yapılan Değişiklik Günlüğü

- **Başlangıç Kurulumu:** Next.js (App Router), TypeScript, Tailwind CSS (`darkMode: "class"`) kuruldu.
- **Klasör Ayrımı:** Proje `frontend/`, `backend/` ve `app/` olarak ayrıldı; Yönetici Paneli `/admin` altında bağımsız layout ve giriş ekranıyla ayrıldı.
- **TİD Sözlük Medya İçe Aktarımı & Doğrulama Temizliği:**
  - Uygulama içindeki tüm *"TİD sözlüğünde doğrula"* butonları, bağlantıları ve metinleri kaldırıldı.
  - `scripts/import-tid.ts` (`npm run import:tid`) yazıldı (sonradan kaldırıldı): `robots.txt` kontrolü ve istekler arası 1 sn bekleme ile `tidsozluk.aile.gov.tr` üzerinden gerçek video (`.mp4`) ve el şekli görsellerini (`.png`) `public/media/` altına indirip `data/tid-content.json` dosyasını üretiyordu (hotlink ve yapay zekâ üretimi yok; bulunamayanlar `icerik_yok` işaretlendi). İndirilen videoların yerine sonra kendi karakterimizin videoları kondu.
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
  - **Hero & Marka Logosu:** Özel geometrik SVG logo (`HandLingoLogo.tsx`) ve düz renkli TİD harf kartları (A, B, C) illüstrasyonu eklendi; başlıkta yalnızca *"XP Kazan"* vurguluydu. Harf kartları sonradan kaldırıldı, ana sayfada artık karakterimiz (`Maskot.tsx`) var.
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
- **Ders XP'si, Günlük Seri ve Rozetler (Final):**
  - Tarayıcıdaki `OturumSaglayici` artık puan hesaplamıyor; yalnızca veritabanından gelen oyuncuyu sayfalara dağıtıyor.
  - Pratik sonunda kazanılan XP'nin dökümü, seri, yeni seviye ve yeni rozetler gösteriliyor.
  - Yönetici panelinde rozet ekleme, düzenleme ve silme veritabanına bağlandı.
  - Ders kartlarındaki XP, README kuralıyla aynı yapıldı (yeni ders 25, tekrar 10).
  - Quizde doğru cevabın hep ilk şıkta çıkması düzeltildi.
- **Harf Kimlikleri Düzeltildi:** C/Ç, G/Ğ, I/İ, O/Ö, S/Ş ve U/Ü aynı kimliği (`harf-c` gibi) paylaştığı için birer sayfaları açılmıyordu. `data/tid-content.json` ve o zamanki `scripts/import-tid.ts` içinde her harfe ayrı kimlik verildi (ör. `harf-c`, `harf-c-cengelli`). Veritabanındaki ders tablosu `npm run db:seed` ile güncellenir.
- **Eşleştirmede Aynı Görsel Sorunu Düzeltildi:** El şekli görseli birçok kelimede aynı olduğu için (ör. Merhaba ve Kitap) eşleştirmede görsel yerine işaret videosu gösteriliyor; her kelimenin videosu farklıdır.
- **Dersler Duolingo Düzenine Göre Kuruldu:**
  - Eskiden her kelime ayrı bir dersti ve sorularda hiç öğretilmemiş kelimeler çıkıyordu. Artık her derste 4 yeni işaret var ve yalnızca öğretilmiş işaretler soruluyor.
  - `backend/mufredat.ts` ders sırasını tutar ve adımları üretir: öğret, sor, önceki derslerden tekrar, eşleştirme. Yanlış yapılan soru ders sonunda tekrar gelir.
  - Dersler sırayla açılır. Kilit hem ders sayfasında hem `dersTamamlaAction` içinde kontrol edilir.
  - Veritabanı tabloları değişmedi: ders bitince içindeki her işaret için `ders_tamamlamalari` tablosuna bir kayıt yazılır; bir dersin bütün işaretleri varsa ders bitmiş sayılır.
  - Eski kelime sayfaları `/sozluk` altına taşındı.
- **İşaret Videoları Kendi Karakterimizle Yapıldı:**
  - TİD sözlüğünden indirilen 32 kelime videosu kaldırıldı. Yerlerine Blender'da modellediğimiz su samuru karakterinin videoları kondu. Dosya adları aynı kaldığı için (`public/media/kelime-….mp4`) sayfaların kodu değişmedi.
  - Hareketler sözlükteki videolara bakılarak tek tek elle ayarlandı; yapay zekâ ile görsel veya video üretilmedi.
  - El şekli çizimlerinin yerine de aynı videolardan alınan kareler kondu (`public/media/kelime-….png`).
  - `npm run import:tid` komutu ve videoları indiren `scripts/import-tid.ts` dosyası kaldırıldı. `data/tid-content.json` içindeki `kaynak_url`, hareketin hangi sözlük kaydına göre yapıldığını gösterir.
  - Merhaba açıklamasındaki el konumu videoya göre düzeltildi.
- **Daha Çok Tekrar ve Karakterli Arayüz:**
  - Her kelime öğretildikten hemen sonra o kelimeyle ilgili sorular soruluyor (`backend/mufredat.ts`). Yeni soru türleri: kelimeyi harflerden kurma (`HarfDizme.tsx`) ve "Bu işaret ... demek mi?".
  - Öğretme adımı iki aşamalı oldu (`OgrenmeKarti.tsx`): önce izle, sonra yavaş videoyla birlikte yap.
  - Dersin üstündeki şerit (`KelimeIlerlemesi.tsx`) ve sonuç ekranı her kelimede kaç doğru yapıldığını gösteriyor. İkisi de `kelimeSonuclari` fonksiyonunu kullanıyor.
  - Su samurunun arka plansız pozları Blender'da çekilip `public/karakter` içine kondu; `Maskot.tsx` bunları gösteriyor.
  - Renkler karakterin kapüşonlusuna göre yeşil, sarı ve turuncu oldu (`app/globals.css`). Basınca aşağı inen düğmeler `Dugme.tsx` içinde.
- **Süreli Görevler, Sunucu Doğrulaması, Yönetici Görev Düzenleme ve Mobil İyileştirmeler:**
  - `package.json` içindeki veritabanı script'leri `dotenv-cli -e .env.local` olarak düzeltildi.
  - `prisma/schema.prisma` dosyasına `GorevKosulTipi` enum'u ve `bitisTarihi` (`@db.Timestamptz`) eklendi, düz metin `sonTarih` kaldırıldı; migration ve `prisma/seed.ts` güncellendi.
  - `backend/gorevDeposu.ts` içine `ilerlemeHesapla()`, `oyuncuGorevleriniGetir()` ve hedef/süre doğrulamalı `gorevTamamla()` (`$transaction` + `P2002`) eklendi; `POST /api/gorevler/[id]/tamamla` yeni sonuç tiplerine (`404`/`409`) bağlandı.
  - `app/(oyuncu)/gorevler/actions.ts` (`odulAlAction`), `frontend/components/GorevKarti.tsx` (`useActionState` + ilerleme çubuğu + Ödülü Al) ve `app/(oyuncu)/gorevler/page.tsx` birbirine bağlandı; kullanılmayan `GorevListesiIstemci.tsx` silindi.
  - `app/admin/GorevFormu.tsx` ile yönetici paneline görev düzenleme desteği eklendi (`gorevKaydetAction`, `GOREV_KOSULLARI`, `gunBicimi`).
  - 360px mobil görünümde bölünen/kesilen metinler `GorevKarti.tsx`, `LiderlikTablosuIstemci.tsx` ve `IsaretKarti.tsx` dosyalarında Tailwind sınıflarıyla (`shrink-0`, `whitespace-nowrap`, `flex-wrap`) düzeltildi.
- **Hafta 13 Eksikleri Tamamlandı:** Giriş denemesi sınırı, Türkçe hata sayfaları, ortam değişkenlerinin Zod ile doğrulanması ve yönetici panelinde silme onayı eklendi (bkz. bölüm 4.1).
- **Yönetici Bağlantısı ve Demo Yönetici Bilgisi:** Üst menüde yalnızca yöneticinin gördüğü "Yönetici Paneli" bağlantısı var (`Navigasyon.tsx`). Yetkiyi yine sunucu denetler. Demo yöneticinin e-postası ve parolası `README.md`, `.env.example` ve `prisma/seed.ts` dosyalarından kaldırıldı; yönetici artık `YONETICI_EPOSTA` adresiyle kayıt olarak açılıyor.
