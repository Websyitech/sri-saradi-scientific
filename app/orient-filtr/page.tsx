import type { Metadata } from "next";
import Link from "next/link";
import { ALL_PARTS, PAGES, specOf } from "../filters/data";
import { getAmazonProducts } from "@/app/lib/amazonProducts";
import QuickQuote from "@/app/components/QuickQuote";

const SITE = "https://srisaradiscientific.com";
const NAVY = "#2D2B7F";
const title = "Orient Filtr Distributor in India | Sri Saradi Scientific";
const description = "Orient Filtr syringe filters, membrane and gridded filters, venting, capsule and cartridge filters in India. Part numbers, specs and INR quotes with GST invoice.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/orient-filtr" },
  openGraph: { title, description, url: "/orient-filtr", type: "website", images: ["/assets/orientfiltr-logo.webp"] },
};

export const revalidate = 300;

const FAQS = [
  { q: "Is Sri Saradi Scientific an Orient Filtr distributor in India?", a: "Yes. Sri Saradi Scientific, Hyderabad, supplies Orient Filtr laboratory and process filters across India, with quotations in INR and a GST invoice." },
  { q: "Which Orient Filtr products can I buy in India?", a: "Syringe filters (Nylon, PES, PTFE, PVDF, CA; sterile and non-sterile; standard and welded), 47 and 142 mm membrane discs, sterile gridded MCE membranes, 50 mm PTFE venting filters, and capsule and cartridge filters for process filtration." },
  { q: "How do I get an Orient Filtr price?", a: "Click Get Best Quote on any part number, or call +91 72076 07444. We reply with a quotation within 24 hours." },
  { q: "Can I get a datasheet or certificate of analysis?", a: "Yes. Datasheets and certificates are shared with the quotation, or on request for a specific part number." },
];

const cell = { border: "1px solid #e5e7eb", padding: "9px 12px", textAlign: "left" as const, verticalAlign: "top" as const, fontSize: 14 };

export default async function OrientFiltrPage() {
  const hasShop = (await getAmazonProducts()).length > 0;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Orient Filtr in India",
      url: `${SITE}/orient-filtr`,
      about: { "@type": "Brand", name: "Orient Filtr" },
      provider: { "@id": `${SITE}/#organization` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: ALL_PARTS.length,
        itemListElement: ALL_PARTS.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/orient-filtr/${s.id}`, name: `${s.id} ${s.description}` })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Orient Filtr in India", item: `${SITE}/orient-filtr` },
      ],
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];

  return (
    <main style={{ background: "#f7f8fc", color: "#1f2937" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section style={{ background: NAVY, color: "#fff", padding: "52px 20px 44px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <nav aria-label="Breadcrumb" style={{ fontSize: 14, opacity: 0.85, marginBottom: 14 }}>
            <Link href="/" style={{ color: "#fff" }}>Home</Link> / <span>Orient Filtr in India</span>
          </nav>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", margin: "0 0 12px", lineHeight: 1.2 }}>Orient Filtr Distributor in India</h1>
          <p style={{ fontSize: 18, margin: "0 0 22px", opacity: 0.9, maxWidth: 760 }}>
            {ALL_PARTS.length} Orient Filtr lab filter part numbers, plus capsule and cartridge filters for process work — supplied from Hyderabad with delivery across India.
          </p>
          <QuickQuote product="Orient Filtr filters" light />
          {hasShop && <p style={{ margin: "16px 0 0" }}><Link href="/orient-filtr/shop" style={{ color: "#fff", fontWeight: 600, textDecoration: "underline" }}>Orient Filtr shop: order on Amazon →</Link></p>}
        </div>
      </section>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 20px 64px" }}>
        <section style={{ maxWidth: 820 }}>
          <p style={{ fontSize: 17, lineHeight: 1.7, margin: "0 0 16px" }}>
            Orient Filtr makes high-precision laboratory and process filtration products: syringe filters for HPLC and sterile filtration, membrane discs, gridded membranes for microbiology, venting filters, and capsule and cartridge filters for pharmaceutical, biotech, food and water applications.
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.7, margin: 0 }}>
            Sri Saradi Scientific supplies the full range in India, quotes in INR with a GST invoice, and shares datasheets and certificates with every quotation.{" "}
            <a href="/assets/Orientfiltr Lab Filtration Products Catalog 2026.pdf" style={{ color: NAVY, fontWeight: 600 }}>Download the lab filtration catalogue (PDF)</a>.
          </p>
        </section>

        <section style={{ marginTop: 36 }}>
          <h2 style={{ fontSize: 24, color: NAVY, margin: "0 0 14px" }}>Shop by filter type</h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
            {PAGES.map((p) => (
              <li key={p.slug}>
                <Link href={`/filters/${p.slug}`} style={{ display: "block", height: "100%", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: "14px 16px", textDecoration: "none", color: NAVY, fontWeight: 600 }}>
                  {p.h1}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section style={{ marginTop: 36 }}>
          <h2 style={{ fontSize: 24, color: NAVY, margin: "0 0 14px" }}>All Orient Filtr part numbers ({ALL_PARTS.length})</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", width: "100%", background: "#fff" }}>
              <thead>
                <tr>{["Part number", "Description", "Membrane", "Size", "Pore", "Pack", ""].map((h) => <th key={h} style={{ ...cell, background: "#f3f4f6" }}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {ALL_PARTS.map((s) => {
                  const p = specOf(s);
                  return (
                    <tr key={s.id}>
                      <td style={{ ...cell, fontWeight: 600, whiteSpace: "nowrap" }}><Link href={`/orient-filtr/${s.id}`} style={{ color: NAVY }}>{s.id}</Link></td>
                      <td style={cell}>{s.description}</td>
                      <td style={cell}>{p.material}</td>
                      <td style={{ ...cell, whiteSpace: "nowrap" }}>{p.diameter}</td>
                      <td style={{ ...cell, whiteSpace: "nowrap" }}>{p.pore}</td>
                      <td style={{ ...cell, whiteSpace: "nowrap" }}>{s.pack} pcs</td>
                      <td style={cell}><QuickQuote product={`${s.id} ${s.description}`} variant="small" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ marginTop: 40, maxWidth: 820 }}>
          <h2 style={{ fontSize: 24, color: NAVY, margin: "0 0 16px" }}>Frequently asked questions</h2>
          {FAQS.map((f) => (
            <div key={f.q} style={{ marginBottom: 18 }}>
              <h3 style={{ fontSize: 18, margin: "0 0 6px" }}>{f.q}</h3>
              <p style={{ margin: 0, lineHeight: 1.7 }}>{f.a}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
