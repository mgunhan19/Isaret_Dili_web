-- CreateEnum
CREATE TYPE "GorevKosulTipi" AS ENUM ('dersTamamla', 'isaretOgren', 'hatasizDers');

-- AlterTable
ALTER TABLE "gorevler" DROP COLUMN "son_tarih",
ADD COLUMN     "bitis_tarihi" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "kosul_tipi" "GorevKosulTipi" NOT NULL DEFAULT 'dersTamamla';
