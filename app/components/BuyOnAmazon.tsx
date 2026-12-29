import { FaAmazon } from "react-icons/fa";

export default function BuyOnAmazon({ href, product }: { href: string; product: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Buy ${product} on Amazon`}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#ffd814", color: "#0f1111", border: "1px solid #fcd200", borderRadius: 8, padding: "12px 22px", fontWeight: 700, fontSize: 15, textDecoration: "none" }}
    >
      <FaAmazon aria-hidden /> Buy on Amazon
    </a>
  );
}
