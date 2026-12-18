-- AlterTable
ALTER TABLE "variante" ADD COLUMN     "descripcionLarga" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "foto_variante" (
    "varianteId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "datos" BYTEA NOT NULL,
    "actualizada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "foto_variante_pkey" PRIMARY KEY ("varianteId")
);

-- AddForeignKey
ALTER TABLE "foto_variante" ADD CONSTRAINT "foto_variante_varianteId_fkey" FOREIGN KEY ("varianteId") REFERENCES "variante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
