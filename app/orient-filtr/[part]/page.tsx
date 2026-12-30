import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALL_PARTS, getPart, hubFor, partSummary, relatedParts, specOf } from "../../filters/data";
import { getAmazonProducts } from "@/app/lib/amazonProducts";
import BuyOnAmazon from "@/app/components/BuyOnAmazon";
import listings from "../listings.json";
import QuickQuote from "@/app/components/QuickQuote";

const SITE = "https://srisaradiscientific.com";
const NAVY = "#2D2B7F";

type Props = { params: Promise<{ part: string }> };

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return ALL_PARTS.map((s) => ({ part: s.id }));
}

/** Description, key features and photos from our Amazon Seller listings, by part number. */
type Listing = { description: string; highlights: string[]; images: string[] };

const shortName = (d: string) => d.replace(/^Nonsterile |^Non-Sterile /, "").replace(/,\s*Continuous Packing/, " (continuous)");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getPart((await params).part);
  if (!s) return {};
  const p = specOf(s);
  const head = `${s.id} ${shortName(s.description)}`;
  const title = [`${head} | Orient Filtr Price in India`, `${head} | Price in India`, head].find((t) => t.length <= 70) ?? head;
  const description = `Orient Filtr ${s.id}: ${s.description}, pack of ${s.pack}.${p.material ? ` ${p.material} membrane.` : ""} INR quote with GST invoice, delivery across India from Hyderabad.`.slice(0, 160);
  const url = `/orient-filtr/${s.id}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "website" } };
}

const cell = { border: "1px solid #e5e7eb", padding: "9px 12px", textAlign: "left" as const, verticalAlign: "top" as const, fontSize: 14 };

export default async function PartPage({ params }: Props) {
  const s = getPart((await params).part);
  if (!s) notFound();
  const p = specOf(s);
  const amazon = (await getAmazonProducts(s.id))[0];
  const listing = (listings as Record<string, Listing | undefined>)[s.id];
  const hub = hubFor(s);
  const related = relatedParts(s);
  const url = `${SITE}/orient-filtr/${s.id}`;
  const specs: [string, string][] = [
    ["Part number", s.id],
    ["Brand", "Orient Filtr"],
    ["Product type", p.type],
    ["Membrane", p.material],
    ["Wettability", p.wettability],
    ["Diameter", p.diameter],
    ["Pore size", p.pore],
    ["Sterility", p.sterile ? "Sterile (gamma-irradiated)" : "Non-sterile"],
    ["Housing", p.housing],
    ["Grid", p.grid],
    ["Pack size", `${s.pack} pcs`],
  ].filter(([, v]) => v) as [string, string][];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Orient Filtr in India", item: `${SITE}/orient-filtr` },
      ...(hub ? [{ "@type": "ListItem", position: 3, name: hub.h1, item: `${SITE}/filters/${hub.slug}` }] : []),
      { "@type": "ListItem", position: hub ? 4 : 3, name: s.id, item: url },
    ],
  };

  return (
    <main style={{ background: "#f7f8fc", color: "#1f2937" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px 64px" }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: 14, color: "#6b7280", marginBottom: 14 }}>
          <Link href="/" style={{ color: NAVY }}>Home</Link> / <Link href="/orient-filtr" style={{ color: NAVY }}>Orient Filtr</Link>
          {hub && <> / <Link href={`/filters/${hub.slug}`} style={{ color: NAVY }}>{hub.h1.replace(/ in India$/, "")}</Link></>} / <span>{s.id}</span>
        </nav>

        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 24 }}>
          <p style={{ margin: 0, fontSize: 14, color: "#6b7280", fontWeight: 600 }}>Orient Filtr · Cat. no. {s.id}</p>
          <h1 style={{ fontSize: "clamp(24px, 3.4vw, 34px)", margin: "6px 0 10px", lineHeight: 1.25 }}>{s.id} {shortName(s.description)}</h1>
          <p style={{ margin: "0 0 18px", fontSize: 16, color: "#374151" }}>Pack of {s.pack} · Price on request in INR with GST invoice · Delivery across India</p>
          <QuickQuote product={`${s.id} ${s.description}`} />
          {amazon && <div style={{ marginTop: 14 }}><BuyOnAmazon href={amazon.amazonUrl} product={s.id} /></div>}
        </div>

        {listing && (
          <section style={{ marginTop: 28 }} aria-label="Product photos">
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
              {listing.images.map((src, i) => (
                <li key={src} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: 10 }}>
                  <a href={src} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Orient Filtr ${s.id} photo ${i + 1}`} loading={i ? "lazy" : "eager"} style={{ width: "100%", height: 200, objectFit: "contain", display: "block" }} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div style={{ display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", marginTop: 28 }}>
          <section>
            <h2 style={{ fontSize: 22, color: NAVY, margin: "0 0 12px" }}>About {s.id}</h2>
            {listing?.description.split(/\n+/).map((t, i) => <p key={`d${i}`} style={{ lineHeight: 1.7, margin: "0 0 12px", fontSize: 15 }}>{t}</p>)}
            {listing && (
              <>
                <h3 style={{ fontSize: 18, color: NAVY, margin: "16px 0 8px" }}>Key features</h3>
                <ul style={{ margin: "0 0 16px", paddingLeft: 20 }}>
                  {listing.highlights.map((t) => <li key={t} style={{ lineHeight: 1.7, marginBottom: 8, fontSize: 15 }}>{t}</li>)}
                </ul>
              </>
            )}
            {!listing && partSummary(s).map((t, i) => <p key={i} style={{ lineHeight: 1.7, margin: "0 0 12px", fontSize: 15 }}>{t}</p>)}
            <p style={{ lineHeight: 1.7, margin: "0 0 12px", fontSize: 15 }}>
              Datasheet and certificate are shared with the quotation.{" "}
              <a href="/assets/Orientfiltr Lab Filtration Products Catalog 2026.pdf" style={{ color: NAVY, fontWeight: 600 }}>Download the catalogue (PDF)</a>.
            </p>
            {hub && (
              <p style={{ margin: 0, fontSize: 15 }}>
                See all: <Link href={`/filters/${hub.slug}`} style={{ color: NAVY, fontWeight: 600 }}>{hub.h1}</Link>
              </p>
            )}
          </section>
          <section>
            <h2 style={{ fontSize: 22, color: NAVY, margin: "0 0 12px" }}>Specifications</h2>
            <table style={{ borderCollapse: "collapse", width: "100%", background: "#fff" }}>
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k}><th scope="row" style={{ ...cell, background: "#f3f4f6", width: "40%" }}>{k}</th><td style={cell}>{v}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <section style={{ marginTop: 36 }}>
          <h2 style={{ fontSize: 22, color: NAVY, margin: "0 0 12px" }}>Related Orient Filtr part numbers</h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 12 }}>
            {related.map((r) => (
              <li key={r.id}>
                <Link href={`/orient-filtr/${r.id}`} style={{ display: "block", height: "100%", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: 14, textDecoration: "none", color: "inherit" }}>
                  <span style={{ display: "block", fontSize: 12, color: "#6b7280" }}>Cat. no. {r.id}</span>
                  <span style={{ display: "block", fontWeight: 600, marginTop: 4, color: NAVY, fontSize: 14 }}>{r.description}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 16 }}><Link href="/orient-filtr" style={{ color: NAVY, fontWeight: 600 }}>All Orient Filtr products →</Link></p>
        </section>
      </div>
    </main>
  );
}
