-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "discount_amount" DECIMAL(10,2),
ADD COLUMN     "discount_code" TEXT;
