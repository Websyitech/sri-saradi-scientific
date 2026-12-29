import prisma from "@/app/lib/prisma";
import { safeAmazonUrl } from "@/app/lib/amazonUrl";

/** Active products sold on our Amazon Seller account, i.e. those with an Amazon link set in the admin panel. */
export async function getAmazonProducts(catalogNumber?: string) {
  const rows = await prisma.product
    .findMany({
      where: { isActive: true, amazonUrl: { not: null }, ...(catalogNumber ? { catalogNumber } : {}) },
      select: {
        id: true,
        name: true,
        catalogNumber: true,
        brand: true,
        image: true,
        amazonUrl: true,
        variants: { where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { packSize: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    })
    .catch((e) => {
      console.error("Amazon products lookup failed:", e);
      return [];
    });
  return rows.flatMap((p) => {
    const url = safeAmazonUrl(p.amazonUrl);
    return url ? [{ ...p, amazonUrl: url }] : [];
  });
}
