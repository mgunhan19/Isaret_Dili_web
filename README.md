# HandLingo — Oyunlaştırılmış Türk İşaret Dili (TİD) Öğrenme Platformu

**HandLingo**, Türk İşaret Dili (TİD) öğrenme sürecini pasif video izleme deneyiminden çıkarıp Duolingo tarzı aşamalı dersler, etkileşimli pratikler ve oyunlaştırma ögeleriyle aktif ve sürdürülebilir bir öğrenme alışkanlığına dönüştüren full-stack bir web uygulamasıdır.

---

## 👥 Proje Ekibi

| Ad Soyad | Öğrenci No | GitHub | Planlanan Sorumluluk Alanları |
| :--- | :--- | :--- | :--- |
| **Mehmet Günhan** | `23020021049` | [@mgunhan19](https://github.com/mgunhan19) | Proje mimarisi, veritabanı şeması (Prisma/PostgreSQL), kimlik doğrulama ve rol yönetimi (Auth.js), sunucu tarafı oyunlaştırma motoru (XP, seviye, rozet, streak), ders ve pratik akışı, yönetici (Admin) paneli |
| **Feyzi Can Cingözler** | `23020021039` | [@feyzican](https://github.com/feyzican) | Liderlik tablosu, görevler / meydan okumalar, responsive arayüz ve dark mode |

---

## 🎯 Projenin Amacı ve Hedef Kullanıcısı

- **Oyunlaştırılan Etkinlik:** Türk İşaret Dili (TİD) alfabesini harf harf öğrenme, temel günlük kelimeleri/selamlaşmaları kavrama ve düzenli pratik (quiz, eşleştirme ve tekrar oturumları) yapma.
- **Hedef Kullanıcı:** İşaret dili öğrenmek isteyen gençler, üniversite öğrencileri, yetişkinler ve işitme engelli bireylerle iletişim kurmak isteyen herkes.
- **Temel Öğrenme Döngüsü:** Harfi/işareti öğren → Etkileşimli pratik ve quiz tamamla → Sunucuda doğrulanmış XP kazan → Seviye atla, seri (streak) koru ve rozet aç → Liderlik tablosunda yüksel.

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

## 📊 Oyunlaştırma Kuralları

### 1. Eylem → Puan (XP) Kuralları

| Eylem | Kazanılan XP | Sunucu Doğrulama Kuralı |
| :--- | :---: | :--- |
| Yeni harf/kelime dersini tamamlama | **+25 XP** | Dersin tüm adımlarının sunucuda onaylanması (ilk tamamlama) |
| Tamamlanmış dersi tekrar etme | **+10 XP** | Günlük tekrar limiti dâhilinde doğrulama |
| Etkileşimli pratik / quiz oturumu tamamlama | **+15 XP** | En az %60 doğru cevap oranı ile oturumun bitirilmesi |
| Hatasız oturum bonusu | **+10 XP** | Ders veya pratik oturumunun %100 doğrulukla bitirilmesi |
| Günlük seri (streak) koruma bonusu | **+10 XP** | Bir önceki güne ardışık ilk günlük aktivitede (günde 1 kez) |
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
| **Alfabe Kaşifi** | Temel harflerde ustalaşmaya başladın. | `5` farklı harf/kelime dersini tamamlamak |
| **Hatasız Usta** | Kusursuz odaklanma ile dersi bitirdin. | En az `1` ders veya pratiği `%100` doğrulukla (hatasız) tamamlamak |
| **Alev Bekçisi** | Düzenli çalışma alışkanlığı kazandın. | Art arda `3` gün günlük seri (`streak >= 3`) yakalamak |
| **Görev Avcısı** | Meydan okumaları başarıyla tamamladın. | Yönetici tanımlı en az `3` süreli görevi tamamlamak |
| **Puan Şampiyonu** | Yüksek deneyime ulaşan seçkin öğrencilerden birisin. | Toplam `500 XP` ve üzerine ulaşmak |

---

## 🛠️ Planlanan Teknoloji Yığını

- **Framework:** Next.js (App Router) & TypeScript
- **Veritabanı & ORM:** PostgreSQL & Prisma ORM (migration + `prisma/seed.ts`)
- **Kimlik Doğrulama:** Auth.js / NextAuth (hash'lenmiş parolalar, `PLAYER` ve `ADMIN` rolleri)
- **Arayüz:** Tailwind CSS (mobil/tablet/masaüstü responsive + Dark Mode)
- **Dağıtım:** Vercel + Yönetilen PostgreSQL (Neon / Supabase)
