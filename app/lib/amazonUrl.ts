/** Hosts a "Buy on Amazon" link may point to. */
const HOSTS = ["amazon.in", "amazon.com", "amzn.in", "amzn.to", "amzn.eu"];

/** The link if it is an https Amazon address, otherwise null. */
export function safeAmazonUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (url.protocol !== "https:" || url.username || url.port || !HOSTS.includes(host)) return null;
    return url.toString();
  } catch {
    return null;
  }
}
