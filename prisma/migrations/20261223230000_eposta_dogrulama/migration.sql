-- CreateTable
CREATE TABLE "bekleyen_kayitlar" (
    "id" TEXT NOT NULL,
    "eposta" TEXT NOT NULL,
    "ad" VARCHAR(60) NOT NULL,
    "parola_hash" TEXT NOT NULL,
    "kod_hash" TEXT NOT NULL,
    "deneme_sayisi" INTEGER NOT NULL DEFAULT 0,
    "son_gonderim" TIMESTAMPTZ NOT NULL,
    "gecerlilik" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "bekleyen_kayitlar_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bekleyen_kayitlar_eposta_key" ON "bekleyen_kayitlar"("eposta");
