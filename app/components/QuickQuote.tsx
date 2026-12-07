"use client";

import { useState } from "react";

/**
 * IndiaMART-style "Get Best Quote": a short form (name, phone, quantity) that
 * saves to Contact Messages in the admin panel and emails the team.
 */

const NAVY = "#2D2B7F";
const PHONE = "+917207607444";
const INDIAMART = "https://www.indiamart.com/srisaradiscientific/";

type Props = { product: string; variant?: "bar" | "button" | "small"; light?: boolean };

export function TrustLine({ light }: { light?: boolean }) {
  const c = light ? "rgba(255,255,255,0.9)" : "#4b5563";
  return (
    <p style={{ margin: "10px 0 0", fontSize: 13, color: c, display: "flex", flexWrap: "wrap", gap: "6px 14px" }}>
      <span>✓ GST invoice</span>
      <span>✓ Delivery across India</span>
      <span>✓ Reply within 24 hours</span>
      <a href={INDIAMART} target="_blank" rel="noopener noreferrer" style={{ color: c }}>★ 5.0 on IndiaMART</a>
    </p>
  );
}

export default function QuickQuote({ product, variant = "bar", light }: Props) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [f, setF] = useState({ name: "", phone: "", email: "", quantity: "", note: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const message = [`Product: ${product}`, f.quantity && `Quantity: ${f.quantity}`, f.note && `Note: ${f.note}`].filter(Boolean).join("\n");
    try {
      const r = await fetch("/api/contact-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: f.name, phone: f.phone, email: f.email, subject: `Quote request: ${product}`, message, pageUrl: window.location.href }),
      });
      setState(r.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  const btn = {
    background: light ? "#fff" : NAVY,
    color: light ? NAVY : "#fff",
    border: "none",
    borderRadius: 8,
    padding: variant === "small" ? "6px 12px" : "12px 22px",
    fontWeight: 700,
    fontSize: variant === "small" ? 13 : 15,
    cursor: "pointer",
  } as const;
  const call = { ...btn, background: "transparent", color: light ? "#fff" : NAVY, border: `1px solid ${light ? "#fff" : NAVY}`, textDecoration: "none", display: "inline-block" } as const;
  const input = { width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 6, fontSize: 15, marginTop: 4 } as const;
  const wa = `https://wa.me/917207607444?text=${encodeURIComponent(`Hi, I would like a quote for ${product}`)}`;

  return (
    <>
      {variant === "small" ? (
        <button type="button" style={btn} onClick={() => setOpen(true)}>Get Quote</button>
      ) : (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <button type="button" style={btn} onClick={() => setOpen(true)}>Get Best Quote</button>
            <a href={`tel:${PHONE}`} style={call}>📞 Call Now</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" style={call}>WhatsApp</a>
          </div>
          {variant === "bar" && <TrustLine light={light} />}
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Get best quote" onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(17,22,53,0.6)", zIndex: 1000, display: "grid", placeItems: "center", padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", color: "#1f2937", borderRadius: 14, width: "min(440px, 100%)", padding: 24, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 20, margin: 0, color: NAVY }}>Get Best Quote</h2>
                <p style={{ margin: "4px 0 0", fontSize: 14, color: "#4b5563" }}>{product}</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} style={{ border: "none", background: "none", fontSize: 24, cursor: "pointer", lineHeight: 1 }}>×</button>
            </div>

            {state === "done" ? (
              <div style={{ marginTop: 18 }}>
                <p style={{ fontSize: 16, margin: "0 0 12px" }}>✓ Thank you. Our team will call you with a quotation within 24 hours.</p>
                <a href={wa} target="_blank" rel="noopener noreferrer" style={{ color: NAVY, fontWeight: 600 }}>Need it faster? Message us on WhatsApp →</a>
              </div>
            ) : (
              <form onSubmit={submit} style={{ marginTop: 16, display: "grid", gap: 12 }}>
                <label style={{ fontSize: 14, fontWeight: 600 }}>Name *<input required value={f.name} onChange={set("name")} style={input} autoComplete="name" /></label>
                <label style={{ fontSize: 14, fontWeight: 600 }}>Mobile number *<input required type="tel" pattern="[0-9+\s-]{10,15}" value={f.phone} onChange={set("phone")} style={input} autoComplete="tel" placeholder="10-digit mobile" /></label>
                <label style={{ fontSize: 14, fontWeight: 600 }}>Quantity<input value={f.quantity} onChange={set("quantity")} style={input} placeholder="e.g. 5 packs" /></label>
                <label style={{ fontSize: 14, fontWeight: 600 }}>Email (optional)<input type="email" value={f.email} onChange={set("email")} style={input} autoComplete="email" /></label>
                <label style={{ fontSize: 14, fontWeight: 600 }}>Requirement (optional)<textarea value={f.note} onChange={set("note")} rows={2} style={input} /></label>
                <button type="submit" disabled={state === "sending"} style={{ ...btn, background: NAVY, color: "#fff", width: "100%" }}>
                  {state === "sending" ? "Sending…" : "Send Enquiry"}
                </button>
                {state === "error" && <p style={{ color: "#b91c1c", margin: 0, fontSize: 14 }}>Could not send. Please call +91 72076 07444 or use WhatsApp.</p>}
                <TrustLine />
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
