-- CreateEnum
CREATE TYPE "DeliveryMethod" AS ENUM ('CDEK', 'RUSSIAN_POST');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "delivery_method" "DeliveryMethod";
