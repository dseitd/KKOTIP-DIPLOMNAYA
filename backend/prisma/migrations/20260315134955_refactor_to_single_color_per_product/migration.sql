/*
  Warnings:

  - You are about to drop the column `color_variant` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `colors` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `parent_id` on the `products` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_parent_id_fkey";

-- DropIndex
DROP INDEX "products_parent_id_idx";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "color_variant",
DROP COLUMN "colors",
DROP COLUMN "parent_id",
ADD COLUMN     "color" TEXT,
ADD COLUMN     "color_name" TEXT,
ADD COLUMN     "variant_group_id" TEXT;

-- CreateIndex
CREATE INDEX "products_variant_group_id_idx" ON "products"("variant_group_id");

-- CreateIndex
CREATE INDEX "products_color_idx" ON "products"("color");
