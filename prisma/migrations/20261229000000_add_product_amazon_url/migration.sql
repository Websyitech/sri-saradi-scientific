-- Link to the same product on Amazon ("Buy on Amazon" button). Optional.
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "amazonUrl" TEXT;
