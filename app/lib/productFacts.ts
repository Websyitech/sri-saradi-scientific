/** Checks applied before a stored product fact is published on a page. */

/**
 * A CAS number we can stand behind, or "".
 * Rows imported as "No.xxx" are left out: compared by name with the rest of the
 * catalogue, 337 of 338 carry another compound's CAS number. The CAS check digit
 * also drops typos and placeholder text ("Provide CAS number during enquiry").
 */
export function trustedCas(raw: string | null | undefined): string {
  const m = (raw || "").trim().match(/^(\d{2,7})-(\d{2})-(\d)$/);
  if (!m) return "";
  const sum = [...(m[1] + m[2])].reverse().reduce((t, d, i) => t + (i + 1) * Number(d), 0);
  return sum % 10 === Number(m[3]) ? m[0] : "";
}

/** Purity as a value ("0.98" becomes "98%"), or "" for placeholder sentences. */
export function cleanPurity(raw: string | null | undefined): string {
  const v = (raw || "").trim();
  if (/^0?\.\d+$/.test(v)) return `${Number((Number(v) * 100).toFixed(2))}%`;
  return /\d/.test(v) && v.length <= 40 ? v : "";
}

/**
 * The 1,406 stored prices came from the import without a currency (e.g. 74 for a
 * PAS stain kit), so they must not be published as rupees. Set to true only once
 * the prices are confirmed to be INR.
 */
export const STORED_PRICES_ARE_INR: boolean = false;

/** Other names buyers search for. Only true synonyms of the same compound. */
export const SYNONYMS: Record<string, string[]> = {
  A6500: ["1-Acetonaphthone", "1'-Acetonaphthone", "Methyl 1-naphthyl ketone"],
  A0300: ["2-Acetylnaphthalene", "2'-Acetonaphthone", "Methyl 2-naphthyl ketone"],
  H8220: ["NHS", "1-Hydroxypyrrolidine-2,5-dione"],
  I8870: ["ICG"],
};
