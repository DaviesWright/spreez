-- GHS money step. Amounts were whole PKR; they become pesewas (1 GHS = 100) by x100, so the
-- displayed figure is unchanged (5000 -> GHS 5,000.00). Values are relabelled, not FX-converted.
-- Each amount column gets a currency tag (default GHS) so the unit is explicit per row.

-- AlterTable
ALTER TABLE "Service" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'GHS';
UPDATE "Service" SET "basePrice" = "basePrice" * 100 WHERE "basePrice" IS NOT NULL;

-- AlterTable
ALTER TABLE "InventoryItem" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'GHS';
UPDATE "InventoryItem" SET "unitCost" = "unitCost" * 100;

-- AlterTable
ALTER TABLE "EstimateItem" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'GHS';
UPDATE "EstimateItem" SET "unitCost" = "unitCost" * 100;

-- CreateTable
CREATE TABLE "FxRate" (
    "id" TEXT NOT NULL,
    "base" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "rate" DECIMAL(12,6) NOT NULL,
    "effectiveOn" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FxRate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FxRate_base_quote_effectiveOn_key" ON "FxRate"("base", "quote", "effectiveOn");
