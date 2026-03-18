-- AlterTable
ALTER TABLE "brand_pages" ADD COLUMN     "draft_sections" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "draft_theme" JSONB;

-- AlterTable
ALTER TABLE "site_pages" ADD COLUMN     "draft_sections" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "draft_theme" JSONB;
