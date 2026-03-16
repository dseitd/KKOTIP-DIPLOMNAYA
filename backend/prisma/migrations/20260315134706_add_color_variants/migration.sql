-- AlterTable
ALTER TABLE "products" ADD COLUMN     "color_variant" TEXT,
ADD COLUMN     "parent_id" TEXT;

-- CreateIndex
CREATE INDEX "products_parent_id_idx" ON "products"("parent_id");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
