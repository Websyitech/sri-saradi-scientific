import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BrandView from '../BrandView';
import { getArticle } from '../../guides/articles';

const GUIDE_FOR: Record<string, string> = {
  'elisa-kits': 'how-to-choose-an-elisa-kit',
  'biochemical-assay-kits': 'how-to-choose-an-elisa-kit',
  antibodies: 'polyclonal-vs-monoclonal-vs-recombinant-antibodies',
  'protein-immunity': 'polyclonal-vs-monoclonal-vs-recombinant-antibodies',
  peptides: 'polyclonal-vs-monoclonal-vs-recombinant-antibodies',
  'molecular-biology': 'blood-genomic-dna-extraction-spin-column',
};
import { BRAND, fitTitle, displayCategory, getBrandCategories, getBrandCategory, getBrandProducts, getCategoryFaqs } from '../brandData';

export const revalidate = 3600;

/** Buyer-focused opening paragraph for categories people search for by need, not by brand. */
const LEAD: Record<string, (n: string) => string> = {
  'elisa-kits': (n) =>
    `Looking for an ELISA kit supplier in India? We supply ${n} Solarbio ELISA kits for research labs. Before you order, match four things to your study: species, sample type, detection range and sensitivity. Send us those details and we will confirm a suitable kit with your quotation.`,
  'biochemical-assay-kits': (n) =>
    `We supply ${n} Solarbio biochemical assay kits to research labs across India, for measuring enzyme activity, metabolites and oxidative stress markers. When choosing, check the sample type, the number of tests per kit and whether the read-out suits your instrument: a spectrophotometer or a microplate reader.`,
  'biochemical-reagents': (n) =>
    `We supply ${n} Solarbio biochemicals and reagents across India, from buffers and amino acids to fine chemicals. Search by catalogue number, chemical name or CAS number, then request a quotation for the pack size you need.`,
};

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = await getBrandCategory(category);
  if (!cat) return { title: 'Page Not Found | Sri Saradi Scientific', robots: { index: false } };
  const name = displayCategory(cat.name);
  const title = fitTitle(`${BRAND} ${name}`);
  const description = `Buy ${cat.count.toLocaleString('en-IN')} ${BRAND} ${name} in India: catalogue numbers, pack sizes, GST quotations and pan-India delivery from Sri Saradi Scientific.`;
  return {
    title,
    description,
    alternates: { canonical: `/solarbio/${cat.slug}` },
    openGraph: { title, description, url: `/solarbio/${cat.slug}`, images: ['/assets/sri-saradi-logo.png'] },
  };
}

export default async function SolarbioCategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = await getBrandCategory(category);
  if (!cat) notFound();
  const [categories, products] = await Promise.all([getBrandCategories(), getBrandProducts(cat.slug, 24)]);
  const name = displayCategory(cat.name);
  const lower = name.toLowerCase();
  const faqs = await getCategoryFaqs(cat.slug, name, cat.count);
  const desc = cat.description?.replace(/<[^>]*>/g, '').trim();

  return (
    <BrandView
      heading={`${BRAND} ${name} in India`}
      path={`/solarbio/${cat.slug}`}
      total={cat.count}
      categories={categories}
      products={products}
      currentSlug={cat.slug}
      browseHref={`/products?category=${cat.slug}`}
      browseLabel={`See all ${cat.count.toLocaleString('en-IN')} ${BRAND} ${lower}`}
      intro={[
        ...(LEAD[cat.slug] ? [LEAD[cat.slug](cat.count.toLocaleString('en-IN'))] : []),
        ...(desc ? [desc] : []),
        `Sri Saradi Scientific supplies ${cat.count.toLocaleString('en-IN')} ${BRAND} ${lower} to research labs, universities, hospitals and industry across India. Each product has its own page with the catalogue number, pack sizes and specifications.`,
        `Send us catalogue numbers or add products to an enquiry for a quotation in INR with GST invoice. We handle import and delivery to your lab anywhere in India.`,
      ]}
      faqs={faqs}
      guide={(() => { const g = getArticle(GUIDE_FOR[cat.slug] ?? ''); return g ? { title: g.title, href: `/guides/${g.slug}` } : undefined; })()}
    />
  );
}
