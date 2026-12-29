# HandLingo — Oyunlaştırılmış Türk İşaret Dili (TİD) Öğrenme Platformu

**HandLingo**, Türk İşaret Dili (TİD) öğrenme sürecini pasif video izleme deneyiminden çıkarıp Duolingo tarzı aşamalı dersler, etkileşimli pratikler ve oyunlaştırma ögeleriyle aktif ve sürdürülebilir bir öğrenme alışkanlığına dönüştüren full-stack bir web uygulamasıdır.

**Canlı adres:** https://handlingo-nine.vercel.app

---

## 👥 Proje Ekibi

| Ad Soyad | Öğrenci No | GitHub | Geliştirdiği Bölümler |
| :--- | :--- | :--- | :--- |
| **Mehmet Günhan** | `23020021049` | [@mgunhan19](https://github.com/mgunhan19) | Proje mimarisi, veritabanı şeması (Prisma/PostgreSQL), kimlik doğrulama ve rol yönetimi (kendi oturum katmanımız), sunucu tarafı oyunlaştırma motoru (XP, seviye, rozet, streak), ders ve pratik akışı, yönetici (Admin) paneli |
| **Feyzi Can Cingözler** | `23020021039` | [@feyzican](https://github.com/feyzican) | Liderlik tablosu, görevler / meydan okumalar, responsive arayüz ve dark mode |

---

## 🎯 Projenin Amacı ve Hedef Kullanıcısı

- **Oyunlaştırılan Etkinlik:** Türk İşaret Dili (TİD) alfabesini harf harf öğrenme, temel günlük kelimeleri/selamlaşmaları kavrama ve düzenli pratik (quiz, eşleştirme ve tekrar oturumları) yapma.
- **Hedef Kullanıcı:** İşaret dili öğrenmek isteyen gençler, üniversite öğrencileri, yetişkinler ve işitme engelli bireylerle iletişim kurmak isteyen herkes.
- **Temel Öğrenme Döngüsü:** Harfi/işareti öğren → Etkileşimli pratik ve quiz tamamla → Sunucuda doğrulanmış XP kazan → Seviye atla, seri (streak) koru ve rozet aç → Liderlik tablosunda yüksel.

---

## 📸 Ekran Görüntüleri

Görüntülerdeki kişiler örnek veridir.

### Masaüstü

| Sayfa | Açık tema | Koyu tema |
| :--- | :---: | :---: |
| **Ana sayfa** | <img src="ekran-goruntuleri/ana-sayfa-masaustu-acik.jpg" width="400" alt="Ana sayfa, masaüstü, açık tema"> | <img src="ekran-goruntuleri/ana-sayfa-masaustu-koyu.jpg" width="400" alt="Ana sayfa, masaüstü, koyu tema"> |
| **Ders yolu** | <img src="ekran-goruntuleri/dersler-masaustu-acik.jpg" width="400" alt="Ders yolu, masaüstü, açık tema"> | <img src="ekran-goruntuleri/dersler-masaustu-koyu.jpg" width="400" alt="Ders yolu, masaüstü, koyu tema"> |
| **Profil** | <img src="ekran-goruntuleri/profil-masaustu-acik.jpg" width="400" alt="Profil, masaüstü, açık tema"> | <img src="ekran-goruntuleri/profil-masaustu-koyu.jpg" width="400" alt="Profil, masaüstü, koyu tema"> |
| **Liderlik tablosu** | <img src="ekran-goruntuleri/liderlik-masaustu-acik.jpg" width="400" alt="Liderlik tablosu, masaüstü, açık tema"> | <img src="ekran-goruntuleri/liderlik-masaustu-koyu.jpg" width="400" alt="Liderlik tablosu, masaüstü, koyu tema"> |

### Mobil

| Sayfa | Açık tema | Koyu tema |
| :--- | :---: | :---: |
| **Ana sayfa** | <img src="ekran-goruntuleri/ana-sayfa-mobil-acik.jpg" width="240" alt="Ana sayfa, mobil, açık tema"> | <img src="ekran-goruntuleri/ana-sayfa-mobil-koyu.jpg" width="240" alt="Ana sayfa, mobil, koyu tema"> |
| **Ders** | <img src="ekran-goruntuleri/ders-mobil-acik.jpg" width="240" alt="Ders, mobil, açık tema"> | <img src="ekran-goruntuleri/ders-mobil-koyu.jpg" width="240" alt="Ders, mobil, koyu tema"> |
| **Görevler** | <img src="ekran-goruntuleri/gorevler-mobil-acik.jpg" width="240" alt="Görevler, mobil, açık tema"> | <img src="ekran-goruntuleri/gorevler-mobil-koyu.jpg" width="240" alt="Görevler, mobil, koyu tema"> |
| **Profil** | <img src="ekran-goruntuleri/profil-mobil-acik.jpg" width="240" alt="Profil, mobil, açık tema"> | <img src="ekran-goruntuleri/profil-mobil-koyu.jpg" width="240" alt="Profil, mobil, koyu tema"> |

---

## 🎮 Seçilen Oyunlaştırma Ögeleri

Yönerge doğrultusunda **4 zorunlu** ve **2 seçmeli** oyunlaştırma ögesi seçilmiştir. Tüm puan, seviye, seri, görev ve rozet hesaplamaları **yalnızca sunucu tarafında** (Next.js Server Actions / Route Handlers) yapılır; istemci yalnızca tamamlanan eylemi bildirir.

| Öge | Durum | HandLingo Uygulaması |
| :--- | :--- | :--- |
| **Puan (XP)** | Zorunlu | Tamamlanan dersler, pratikler, hatasız oturumlar ve görevler sunucu kurallarına göre XP kazandırır; tüm puan geçmişi veritabanında saklanır. |
| **Seviye** | Zorunlu | Toplam XP'ye göre 6 kademeli seviye sistemi; profilde mevcut seviye, unvan ve sonraki seviyeye kalan XP gösterilir. |
| **Rozet / Başarım** | Zorunlu | 6 adet otomatik kontrollü rozet; her eylem sonrası sunucu tarafında kazanma koşulları kontrol edilerek kullanıcıya tanımlanır. |
| **Liderlik Tablosu** | Zorunlu | Kullanıcıların XP sıralaması **Haftalık** ve **Tüm Zamanlar** olmak üzere iki zaman aralığında listelenir. |
| **Günlük Seri (Streak)** | Seçmeli | Art arda en az bir ders veya pratik tamamlanan gün sayısı takip edilir; gün atlandığında seri sıfırlanır. |
| **Görevler / Meydan Okumalar** | Seçmeli | Yönetici (`ADMIN`) tarafından oluşturulan, süreli ve ek XP ödüllü görevler (örn. *Sabah Rutini*, *Alfabe Maratonu*). |

---

## 📚 Ders Yapısı

Dersler Duolingo'daki gibi sırayla açılan bir yoldur (`backend/mufredat.ts`):

- Şu an yayında 8 ders ve 32 kelime var. Harf dersleri planda hazır, videoları tamamlanınca açılacak.
- Her derste 4 yeni işaret vardır. Bir işaret önce videosuyla öğretilir, sonra sorulur.
- Kelime öğretilir öğretilmez o kelimeyle ilgili sorular gelir: videodan kelimeyi seçme, kelimeyi harflerinden kurma, doğru videoyu seçme. Ders sonuna doğru doğru/yanlış sorusu ve eşleştirme vardır.
- Ders sonunda her kelimenin öğrenilip öğrenilmediği ayrı ayrı gösterilir.
- Sorular ve şıklar yalnızca o ana kadar öğretilmiş işaretlerden gelir.
- Her derste önceki derslerden iki işaret tekrar sorulur.
- Yanlış yapılan soru dersin sonunda tekrar gelir; puana ilk cevap sayılır.
- Bir ders bitmeden sonraki açılmaz; bu kural sunucuda da kontrol edilir.
- Bütün işaretlerin videoları `/sozluk` sayfasındadır.

---

## 📊 Oyunlaştırma Kuralları

### 1. Eylem → Puan (XP) Kuralları

| Eylem | Kazanılan XP | Sunucu Doğrulama Kuralı |
| :--- | :---: | :--- |
| Yeni dersi tamamlama | **+25 XP** | Dersteki bütün cevaplar sunucuda kontrol edilir; en az %60 doğruluk gerekir (ilk tamamlama) |
| Tamamlanmış dersi tekrar etme | **+10 XP** | Aynı ders için günde 1 kez; dersin tamamlandığı gün tekrarı XP vermez |
| Hatasız oturum bonusu | **+10 XP** | XP kazandıran bir dersin %100 doğrulukla bitirilmesi |
| Günlük seri (streak) koruma bonusu | **+10 XP** | Bir önceki güne ardışık ilk derste (günde 1 kez, Türkiye saatine göre) |
| Süreli görev / meydan okuma tamamlama | **+20 – +50 XP** | Yönetici tarafından tanımlanan görev hedefinin süre içinde doldurulması |

### 2. Seviye Eşikleri

| Seviye | Unvan | Gereken Toplam XP |
| :---: | :--- | :---: |
| **1** | Çırak İşaretçi | `0 – 99 XP` |
| **2** | Alfabe Gezgini | `100 – 249 XP` |
| **3** | Parmak Ustası | `250 – 499 XP` |
| **4** | Akıcı İletişimci | `500 – 899 XP` |
| **5** | Sessiz Bilge | `900 – 1499 XP` |
| **6** | İşaret Dili Şampiyonu | `1500+ XP` |

### 3. Rozet / Başarım Kuralları

| Rozet Adı | Açıklama | Otomatik Kazanma Koşulu (Sunucu Kontrolü) |
| :--- | :--- | :--- |
| **İlk Adım** | İşaret dili yolculuğuna ilk adımı attın. | En az `1` ders tamamlamak |
| **Alfabe Kaşifi** | Temel işaretlerde ustalaşmaya başladın. | `5` farklı dersi tamamlamak |
| **Hatasız Usta** | Kusursuz odaklanma ile dersi bitirdin. | En az `1` ders veya pratiği `%100` doğrulukla (hatasız) tamamlamak |
| **Alev Bekçisi** | Düzenli çalışma alışkanlığı kazandın. | Art arda `3` gün günlük seri (`streak >= 3`) yakalamak |
| **Görev Avcısı** | Meydan okumaları başarıyla tamamladın. | Yönetici tanımlı en az `3` süreli görevi tamamlamak |
| **Puan Şampiyonu** | Yüksek deneyime ulaşan seçkin öğrencilerden birisin. | Toplam `500 XP` ve üzerine ulaşmak |

---

## 🛠️ Teknoloji Yığını

- **Framework:** Next.js 16 (App Router) & TypeScript
- **Veritabanı & ORM:** PostgreSQL & Prisma ORM (8 ilişkili tablo + geçici kayıt tablosu, migration + `prisma/seed.ts`)
- **Kimlik Doğrulama:** `scrypt` tuzlu parola hash + `jose` imzalı `httpOnly` JWT çerez + DAL. Auth.js yerine Hafta 12 ders notundaki kendi yazdığımız oturum katmanı seçildi; roller (`oyuncu`, `yonetici`) her istekte sunucuda veritabanından kontrol edilir. Kayıt, e-postaya gönderilen 6 haneli kodla tamamlanır (`nodemailer` + Gmail SMTP)
- **Doğrulama:** Zod 4 (ortak sunucu şemaları)
- **Arayüz:** Tailwind CSS (mobil/tablet/masaüstü responsive + Dark Mode)
- **Dağıtım:** Vercel + yönetilen PostgreSQL (Supabase)

---

## 🗄️ Veritabanı Mimarisi ve ER Diyagramı

HandLingo veritabanı 3NF normalizasyon ilkelerine göre **8 ilişkili tablo** ile tasarlanmıştır; `bekleyen_kayitlar` ise e-postası henüz doğrulanmamış kayıtları geçici olarak tutar (`prisma/schema.prisma`):

```mermaid
erDiagram
    KULLANICILAR ||--o{ DERS_TAMAMLAMALARI : "tamamlar"
    DERSLER ||--o{ DERS_TAMAMLAMALARI : "icerir"
    KULLANICILAR ||--o{ PUAN_KAYITLARI : "kazanir"
    KULLANICILAR ||--o{ KULLANICI_ROZETLERI : "sahip_olur"
    ROZETLER ||--o{ KULLANICI_ROZETLERI : "verilir"
    KULLANICILAR ||--o{ KULLANICI_GOREVLERI : "katilir"
    GOREVLER ||--o{ KULLANICI_GOREVLERI : "atanir"

    KULLANICILAR {
        int id PK
        varchar ad
        text eposta UK
        text parola_hash
        enum rol
        int toplam_xp
        int gunluk_seri
        timestamptz son_aktivite_tarihi
        int hatasiz_oturum_sayisi
        timestamptz olusturma_tarihi
    }

    BEKLEYEN_KAYITLAR {
        text id PK
        text eposta UK
        varchar ad
        text parola_hash
        text kod_hash
        int deneme_sayisi
        timestamptz son_gonderim
        timestamptz gecerlilik
    }

    DERSLER {
        varchar id PK
        enum tur
        varchar metin
        text gorsel_url
        text video_url
        text aciklama
        enum zorluk
        text kaynak_url
        enum durum
    }

    DERS_TAMAMLAMALARI {
        int id PK
        int kullanici_id FK
        varchar ders_id FK
        int dogruluk_yuzdesi
        boolean hatasiz_mi
        boolean ilk_tamamlama_mi
        timestamptz tamamlanma_tarihi
    }

    PUAN_KAYITLARI {
        int id PK
        int kullanici_id FK
        varchar eylem
        int xp
        timestamptz tarih
    }

    ROZETLER {
        int id PK
        varchar kod UK
        varchar ad UK
        text aciklama
        text kosul_metni
        enum kosul_tipi
        int hedef_deger
        boolean nadir
    }

    KULLANICI_ROZETLERI {
        int kullanici_id PK,FK
        int rozet_id PK,FK
        timestamptz kazanma_tarihi
    }

    GOREVLER {
        int id PK
        varchar baslik UK
        text aciklama
        enum kosul_tipi
        int hedef_sayi
        int xp
        enum zorluk
        timestamptz bitis_tarihi
        boolean aktif
    }

    KULLANICI_GOREVLERI {
        int kullanici_id PK,FK
        int gorev_id PK,FK
        int mevcut_ilerleme
        boolean tamamlandi_mi
        timestamptz tamamlanma_tarihi
    }
```

### Kurulum ve Yerelde Çalıştırma

```bash
# 1. Bağımlılıkları yükleyin
npm install

# 2. .env.example dosyasını .env.local olarak kopyalayıp DATABASE_URL ve OTURUM_ANAHTARI değerlerini girin
#    (OTURUM_ANAHTARI en az 32 karakter: openssl rand -base64 32)
#    Kodların e-postayla gitmesi için EPOSTA_KULLANICI ve EPOSTA_SIFRE (Gmail uygulama şifresi) gerekir;
#    boşsa geliştirme modunda kod terminale yazılır

# 3. Veritabanı migration'larını çalıştırın ve Prisma istemcisini üretin
npm run db:migrate

# 4. Örnek ders, rozet, görev ve demo kullanıcı verilerini yükleyin
npm run db:seed

# 5. Geliştirme sunucusunu başlatın
npm run dev
```

### Demo Hesapları (Seed Verisi)

Oyuncu girişi `/giris`, kayıt `/kayit`, yönetici girişi `/admin` adresindedir.

| Rol | E-posta | Parola |
| :--- | :--- | :--- |
| **Oyuncu** | `oyuncu@handlingo.dev` | `Oyuncu123!` |

Yönetici hesabının bilgileri güvenlik nedeniyle depoda yer almaz, teslimde ayrıca verilir. Yerelde yönetici olmak için `.env.local` dosyasındaki `YONETICI_EPOSTA` adresiyle `/kayit` sayfasından kayıt olun.

---

## 🤖 Yapay Zekâ Kullanım Beyanı

Bu projede yapay zekâ araçlarından yararlandık ve **kodun önemli bir bölümünü biz yazdık**. Ne istediğimize biz karar verdik, sonuçları inceleyip onayladık.

| Bölüm | Kullanılan araç | Yapay zekânın katkısı |
| :--- | :--- | :--- |
| İlk arayüz ve sayfalar | Antigravity | Kodun yazılması |
| Kayıt, giriş, roller ve e-posta doğrulama |(Eposta doğrulama Claude) | Kodun yazılması ve test edilmesi |
| XP, günlük seri, rozetler ve ders akışı | Claude | Kodun yazılması ve test edilmesi |
| Su samuru karakteri ve 32 işaret videosu | Claude + Blender | Karakteri ve hareketleri oluşturan Python betiklerinin yazılması. Hareketler TİD Sözlüğü videolarına bakılarak ayarlandı; yapay zekâ ile görsel üreten bir araç kullanılmadı |
| Görevler bölümü ve tasarlanması | Feyzi Can Cingözler | Adım adım rehber ve örnek kod hazırlanması |
| Güvenlik adımları (giriş sınırı, hata sayfaları, ortam değişkeni kontrolü, silme onayı) | Claude | Kodun yazılması ve test edilmesi |
| README ve proje notları | Mehmet Günhan | Metnin ve ekran görüntülerinin hazırlanması |

Claude ile yazılan commit'lerin çoğunda `Co-Authored-By: Claude` satırı bulunur.
