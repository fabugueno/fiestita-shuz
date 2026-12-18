-- CreateTable
CREATE TABLE "foto_producto" (
    "productoId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "datos" BYTEA NOT NULL,
    "actualizada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "foto_producto_pkey" PRIMARY KEY ("productoId")
);

-- AddForeignKey
ALTER TABLE "foto_producto" ADD CONSTRAINT "foto_producto_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
