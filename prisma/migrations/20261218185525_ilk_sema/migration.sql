-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('oyuncu', 'yonetici');

-- CreateEnum
CREATE TYPE "TidTur" AS ENUM ('harf', 'kelime');

-- CreateEnum
CREATE TYPE "Zorluk" AS ENUM ('kolay', 'orta', 'zor');

-- CreateEnum
CREATE TYPE "TidDurum" AS ENUM ('tam', 'eksik', 'icerik_yok');

-- CreateEnum
CREATE TYPE "RozetKosulTipi" AS ENUM ('dersSayisi', 'hatasizOturum', 'gunlukSeri', 'gorevSayisi', 'toplamXp');

-- CreateTable
CREATE TABLE "kullanicilar" (
    "id" SERIAL NOT NULL,
    "ad" VARCHAR(60) NOT NULL,
    "eposta" TEXT NOT NULL,
    "parola_hash" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'oyuncu',
    "toplam_xp" INTEGER NOT NULL DEFAULT 0,
    "gunluk_seri" INTEGER NOT NULL DEFAULT 0,
    "son_aktivite_tarihi" TIMESTAMPTZ,
    "hatasiz_oturum_sayisi" INTEGER NOT NULL DEFAULT 0,
    "olusturma_tarihi" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kullanicilar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dersler" (
    "id" VARCHAR(80) NOT NULL,
    "tur" "TidTur" NOT NULL,
    "metin" VARCHAR(100) NOT NULL,
    "gorsel_url" TEXT,
    "video_url" TEXT,
    "aciklama" TEXT NOT NULL,
    "zorluk" "Zorluk" NOT NULL DEFAULT 'kolay',
    "kaynak_url" TEXT,
    "durum" "TidDurum" NOT NULL DEFAULT 'tam',
    "olusturma_tarihi" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dersler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ders_tamamlamalari" (
    "id" SERIAL NOT NULL,
    "kullanici_id" INTEGER NOT NULL,
    "ders_id" VARCHAR(80) NOT NULL,
    "dogruluk_yuzdesi" INTEGER NOT NULL,
    "hatasiz_mi" BOOLEAN NOT NULL DEFAULT false,
    "ilk_tamamlama_mi" BOOLEAN NOT NULL DEFAULT true,
    "tamamlanma_tarihi" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ders_tamamlamalari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "puan_kayitlari" (
    "id" SERIAL NOT NULL,
    "kullanici_id" INTEGER NOT NULL,
    "eylem" VARCHAR(160) NOT NULL,
    "xp" INTEGER NOT NULL,
    "tarih" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "puan_kayitlari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rozetler" (
    "id" SERIAL NOT NULL,
    "kod" VARCHAR(50) NOT NULL,
    "ad" VARCHAR(80) NOT NULL,
    "aciklama" TEXT NOT NULL,
    "kosul_metni" TEXT NOT NULL,
    "kosul_tipi" "RozetKosulTipi" NOT NULL,
    "hedef_deger" INTEGER NOT NULL,
    "nadir" BOOLEAN NOT NULL DEFAULT false,
    "olusturma_tarihi" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rozetler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kullanici_rozetleri" (
    "kullanici_id" INTEGER NOT NULL,
    "rozet_id" INTEGER NOT NULL,
    "kazanma_tarihi" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kullanici_rozetleri_pkey" PRIMARY KEY ("kullanici_id","rozet_id")
);

-- CreateTable
CREATE TABLE "gorevler" (
    "id" SERIAL NOT NULL,
    "baslik" VARCHAR(80) NOT NULL,
    "aciklama" TEXT NOT NULL DEFAULT '',
    "hedef_sayi" INTEGER NOT NULL DEFAULT 1,
    "xp" INTEGER NOT NULL,
    "zorluk" "Zorluk" NOT NULL DEFAULT 'kolay',
    "son_tarih" TEXT NOT NULL DEFAULT 'Pazar 23:59',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "olusturma_tarihi" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "gorevler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kullanici_gorevleri" (
    "kullanici_id" INTEGER NOT NULL,
    "gorev_id" INTEGER NOT NULL,
    "mevcut_ilerleme" INTEGER NOT NULL DEFAULT 0,
    "tamamlandi_mi" BOOLEAN NOT NULL DEFAULT false,
    "tamamlanma_tarihi" TIMESTAMPTZ,

    CONSTRAINT "kullanici_gorevleri_pkey" PRIMARY KEY ("kullanici_id","gorev_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kullanicilar_eposta_key" ON "kullanicilar"("eposta");

-- CreateIndex
CREATE INDEX "ders_tamamlamalari_kullanici_id_ders_id_idx" ON "ders_tamamlamalari"("kullanici_id", "ders_id");

-- CreateIndex
CREATE INDEX "puan_kayitlari_kullanici_id_tarih_idx" ON "puan_kayitlari"("kullanici_id", "tarih");

-- CreateIndex
CREATE UNIQUE INDEX "rozetler_kod_key" ON "rozetler"("kod");

-- CreateIndex
CREATE UNIQUE INDEX "rozetler_ad_key" ON "rozetler"("ad");

-- CreateIndex
CREATE UNIQUE INDEX "gorevler_baslik_key" ON "gorevler"("baslik");

-- AddForeignKey
ALTER TABLE "ders_tamamlamalari" ADD CONSTRAINT "ders_tamamlamalari_kullanici_id_fkey" FOREIGN KEY ("kullanici_id") REFERENCES "kullanicilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ders_tamamlamalari" ADD CONSTRAINT "ders_tamamlamalari_ders_id_fkey" FOREIGN KEY ("ders_id") REFERENCES "dersler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "puan_kayitlari" ADD CONSTRAINT "puan_kayitlari_kullanici_id_fkey" FOREIGN KEY ("kullanici_id") REFERENCES "kullanicilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kullanici_rozetleri" ADD CONSTRAINT "kullanici_rozetleri_kullanici_id_fkey" FOREIGN KEY ("kullanici_id") REFERENCES "kullanicilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kullanici_rozetleri" ADD CONSTRAINT "kullanici_rozetleri_rozet_id_fkey" FOREIGN KEY ("rozet_id") REFERENCES "rozetler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kullanici_gorevleri" ADD CONSTRAINT "kullanici_gorevleri_kullanici_id_fkey" FOREIGN KEY ("kullanici_id") REFERENCES "kullanicilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kullanici_gorevleri" ADD CONSTRAINT "kullanici_gorevleri_gorev_id_fkey" FOREIGN KEY ("gorev_id") REFERENCES "gorevler"("id") ON DELETE CASCADE ON UPDATE CASCADE;
