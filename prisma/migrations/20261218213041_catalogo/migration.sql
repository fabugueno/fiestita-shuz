-- CreateTable
CREATE TABLE "linea" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "bajada" TEXT NOT NULL DEFAULT '',
    "orden" INTEGER NOT NULL,

    CONSTRAINT "linea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "producto" (
    "id" TEXT NOT NULL,
    "lineaId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL,
    "varianteTitulo" TEXT,
    "precio" INTEGER,
    "costo" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "producto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "variante" (
    "id" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "precio" INTEGER,

    CONSTRAINT "variante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historial_precio" (
    "id" TEXT NOT NULL,
    "campo" TEXT NOT NULL,
    "productoId" TEXT,
    "detalle" TEXT,
    "anterior" INTEGER,
    "nuevo" INTEGER,
    "userId" TEXT,
    "userNombre" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historial_precio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ajuste" (
    "clave" TEXT NOT NULL,
    "valor" TEXT NOT NULL,

    CONSTRAINT "ajuste_pkey" PRIMARY KEY ("clave")
);

-- CreateIndex
CREATE INDEX "producto_lineaId_orden_idx" ON "producto"("lineaId", "orden");

-- CreateIndex
CREATE INDEX "variante_productoId_orden_idx" ON "variante"("productoId", "orden");

-- CreateIndex
CREATE INDEX "historial_precio_productoId_createdAt_idx" ON "historial_precio"("productoId", "createdAt");

-- CreateIndex
CREATE INDEX "historial_precio_createdAt_idx" ON "historial_precio"("createdAt");

-- AddForeignKey
ALTER TABLE "producto" ADD CONSTRAINT "producto_lineaId_fkey" FOREIGN KEY ("lineaId") REFERENCES "linea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "variante" ADD CONSTRAINT "variante_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historial_precio" ADD CONSTRAINT "historial_precio_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "producto"("id") ON DELETE SET NULL ON UPDATE CASCADE;
