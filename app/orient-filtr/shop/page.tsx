import type { Metadata } from "next";
import Link from "next/link";
import { getPart } from "../../filters/data";
import { getAmazonProducts } from "@/app/lib/amazonProducts";
import BuyOnAmazon from "@/app/components/BuyOnAmazon";
import QuickQuote from "@/app/components/QuickQuote";

const NAVY = "#2D2B7F";
const title = "Orient Filtr Shop | Buy Lab Filters Online in India";
const description = "Buy Orient Filtr lab filters online in India: order on Amazon, or ask Sri Saradi Scientific for a bulk quotation in INR with GST invoice.";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const empty = (await getAmazonProducts()).length === 0;
  return {
    title,
    description,
    alternates: { canonical: "/orient-filtr/shop" },
    ...(empty ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title, description, url: "/orient-filtr/shop", type: "website", images: ["/assets/orientfiltr-logo.webp"] },
  };
}

export default async function OrientFiltrShop() {
  const products = await getAmazonProducts();
  const server = process.env.NEXT_PUBLIC_SERVER_URL || "";

  return (
    <main style={{ background: "#f7f8fc", color: "#1f2937", minHeight: "60vh" }}>
      <section style={{ background: NAVY, color: "#fff", padding: "52px 20px 44px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <nav aria-label="Breadcrumb" style={{ fontSize: 14, opacity: 0.85, marginBottom: 14 }}>
            <Link href="/" style={{ color: "#fff" }}>Home</Link> / <Link href="/orient-filtr" style={{ color: "#fff" }}>Orient Filtr</Link> / <span>Shop</span>
          </nav>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", margin: "0 0 12px", lineHeight: 1.2 }}>Orient Filtr Shop</h1>
          <p style={{ fontSize: 18, margin: 0, opacity: 0.9, maxWidth: 760 }}>
            Order these filters on Amazon, or ask us for a bulk quotation in INR with GST invoice.
          </p>
        </div>
      </section>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 20px 64px" }}>
        {products.length === 0 && <p style={{ fontSize: 16 }}>No products are listed in the shop yet.</p>}
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
          {products.map((p) => {
            const href = getPart(p.catalogNumber) ? `/orient-filtr/${p.catalogNumber}` : `/products/${encodeURIComponent(p.catalogNumber)}`;
            const pack = p.variants.map((v) => v.packSize).filter(Boolean).join(", ");
            return (
              <li key={p.id} style={{ display: "flex", flexDirection: "column", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 18 }}>
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image.startsWith("http") ? p.image : `${server}${p.image}`} alt={p.name} loading="lazy" style={{ width: "100%", height: 200, objectFit: "contain", marginBottom: 14 }} />
                )}
                <span style={{ fontSize: 13, color: "#6b7280" }}>{p.brand ? `${p.brand} · ` : ""}Cat. no. {p.catalogNumber}</span>
                <h2 style={{ fontSize: 17, lineHeight: 1.4, margin: "6px 0" }}><Link href={href} style={{ color: NAVY, textDecoration: "none" }}>{p.name}</Link></h2>
                {pack && <span style={{ fontSize: 14, color: "#4b5563" }}>Pack: {pack}</span>}
                <Link href={href} style={{ color: NAVY, fontWeight: 600, fontSize: 14, marginTop: 8 }}>View full details →</Link>
                <div style={{ marginTop: "auto", paddingTop: 16, display: "grid", gap: 10 }}>
                  <BuyOnAmazon href={p.amazonUrl} product={p.catalogNumber} />
                  <QuickQuote product={`${p.catalogNumber} ${p.name}`} variant="button" />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
