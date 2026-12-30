import type { Metadata } from "next";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getPart } from "@/app/filters/data";
import prisma from "@/app/lib/prisma";
import { transformProductsForDisplay } from "@/lib/character-transformer";
import ProductDetailClient, { type Product } from "./ProductDetailClient";
import ProductSeoDetails from "./ProductSeoDetails";
import { STORED_PRICES_ARE_INR, SYNONYMS, trustedCas, cleanPurity } from "@/app/lib/productFacts";

type Props = { params: Promise<{ slug: string[] }> };

const SITE = "https://srisaradiscientific.com";

const stripTags = (s: string | null | undefined) =>
  (s || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** One product by catalogue number (exact match first, same shape as /api/products). */
type Loaded = { product: Product; raw: { name: string; description: string | null } };

const getProduct = cache(async (catalogNumber: string): Promise<Loaded | null> => {
  try {
    const include = {
      category: true,
      variants: { orderBy: { sortOrder: "asc" as const }, where: { isActive: true } },
    };
    let row = await prisma.product.findFirst({
      where: { catalogNumber: { equals: catalogNumber, mode: "insensitive" } },
      include,
    });
    if (!row) {
      row = await prisma.product.findFirst({
        where: { catalogNumber: { contains: catalogNumber, mode: "insensitive" } },
        include,
        orderBy: { sortOrder: "asc" },
      });
    }
    if (!row) return null;
    // Plain JSON (Decimal/Date to strings), as the API would send it. The display
    // transform turns symbols into HTML entities, so titles/JSON-LD use the raw text.
    return {
      product: JSON.parse(JSON.stringify(transformProductsForDisplay([row])[0])) as Product,
      raw: { name: row.name, description: row.description },
    };
  } catch (error) {
    console.error("Product lookup failed:", error);
    return null;
  }
});

async function productFor(slug: string[] | undefined) {
  if (!slug || slug.length === 0 || slug.length === 2) return null; // 2 segments = brand/category listing
  return getProduct(decodeURIComponent(slug[0]));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const path = `/products/${(slug || []).join("/")}`;

  // Orient Filtr parts have their own page with full details; keep one URL per part.
  // Done here, before the response starts, so it is a real 308.
  if (slug?.length === 1 && getPart(decodeURIComponent(slug[0]))) permanentRedirect(`/orient-filtr/${decodeURIComponent(slug[0])}`);

  if (slug?.length === 2) {
    const category = decodeURIComponent(slug[1]).replace(/-/g, " ");
    const brand = decodeURIComponent(slug[0]);
    const title = `${category.replace(/\b\w/g, (c) => c.toUpperCase())} – ${brand} | Sri Saradi Scientific`;
    return { title, alternates: { canonical: path }, openGraph: { title, url: path } };
  }

  const loaded = await productFor(slug);
  if (!loaded && slug?.length === 1) notFound(); // resolved before the response starts, so bots get a real 404
  if (!loaded) return { title: "Product not found | Sri Saradi Scientific", robots: { index: false } };

  const p = { ...loaded.product, name: loaded.raw.name, description: loaded.raw.description };
  const canonical = `/products/${encodeURIComponent(p.catalogNumber)}`;
  const brand = p.brand || p.manufacturer || "";
  const alias = SYNONYMS[p.catalogNumber]?.[0];
  const name = alias ? `${alias} (${stripTags(p.name)})` : stripTags(p.name);
  const cat = p.catalogNumber;
  // Searchers type the catalogue number, so it leads; "Price in India" says who we serve.
  const nameHasCat = name.toLowerCase().includes(cat.toLowerCase());
  const head = nameHasCat ? name : `${cat} ${name}`;
  const title =
    [
      `${head} | ${brand ? `${brand} ` : ""}Price in India`,
      `${head} | Price in India`,
      `${head} – Sri Saradi Scientific`,
    ].find((t) => t.length <= 65) ?? (head.length > 62 ? `${head.slice(0, 60).trimEnd()}…` : head);
  const packs = (p.variants || []).map((v) => v.packSize).filter(Boolean).slice(0, 4);
  const prices = STORED_PRICES_ARE_INR ? (p.variants || []).map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0) : [];
  const body = stripTags(p.description);
  const description = [
    `${brand ? `${brand} ` : ""}${cat} ${name} in India.`,
    packs.length ? `Pack sizes: ${packs.join(", ")}.` : "",
    prices.length ? `From ₹${Math.min(...prices).toLocaleString("en-IN")}.` : "Price in INR with GST invoice.",
    "Delivery across India from Hyderabad. Request a quote.",
    body,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/^([\s\S]{0,155})\s[\s\S]*$/, "$1");
  const images = p.image ? [{ url: p.image }] : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website", ...(images ? { images } : {}) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const loaded = await productFor(slug);
  // A single-segment URL that matches no product is a real 404 (not a 200 "not found" page).
  if (!loaded && slug?.length === 1) notFound();
  const product = loaded ? { ...loaded.product, name: loaded.raw.name, description: loaded.raw.description } : null;

  const jsonLd = product
    ? (() => {
        const prices = (STORED_PRICES_ARE_INR ? product.variants || [] : [])
          .map((v) => Number(v.price))
          .filter((n) => Number.isFinite(n) && n > 0);
        // Google rejects Product markup without offers/review/rating; price-on-request items get none.
        if (!prices.length) return null;
        const url = `${SITE}/products/${encodeURIComponent(product.catalogNumber)}`;
        return {
          "@context": "https://schema.org",
          "@type": "Product",
          name: stripTags(product.name),
          sku: product.catalogNumber,
          mpn: product.catalogNumber,
          url,
          ...(product.image ? { image: product.image.startsWith("http") ? product.image : `${SITE}${product.image}` } : {}),
          ...(stripTags(product.description) ? { description: stripTags(product.description).slice(0, 5000) } : {}),
          ...(product.brand || product.manufacturer ? { brand: { "@type": "Brand", name: product.brand || product.manufacturer } } : {}),
          ...(product.category?.name ? { category: product.category.name } : {}),
          ...(prices.length
            ? {
                offers: {
                  "@type": "AggregateOffer",
                  priceCurrency: "INR",
                  lowPrice: Math.min(...prices).toFixed(2),
                  highPrice: Math.max(...prices).toFixed(2),
                  offerCount: prices.length,
                  url,
                  seller: { "@type": "Organization", name: "Sri Saradi Scientific Private Limited" },
                },
              }
            : {}),
        };
      })()
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <ProductDetailClient
        initialProduct={loaded ? { ...loaded.product, casNumber: trustedCas(loaded.product.casNumber), purity: cleanPurity(loaded.product.purity) } : null}
      />
      {product && <ProductSeoDetails catalogNumber={product.catalogNumber} />}
    </>
  );
}
