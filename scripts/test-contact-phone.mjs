// Run: node scripts/test-contact-phone.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import * as phoneLibrary from "libphonenumber-js/max";

const examples = createRequire(import.meta.url)("libphonenumber-js/mobile/examples");

function load(source, imports) {
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const exports = {};
  vm.compileFunction(compiled, ["exports", "require", "console"])(
    exports,
    id => {
      assert.ok(id in imports, `Unexpected import: ${id}`);
      return imports[id];
    },
    { log() {}, error() {} },
  );
  return exports;
}

const phoneHelper = load(
  await readFile(new URL("../app/lib/contactPhone.ts", import.meta.url), "utf8"),
  { "libphonenumber-js/max": phoneLibrary },
);
const validNumbers = [
  ["9876543210", "IN", "+919876543210"],
  [" +91 98765 43210 ", "IN", "+919876543210"],
  ["0412 345 678", "AU", "+61412345678"],
  ["202-555-0123", "US", "+12025550123"],
  ["612345678", "FR", "+33612345678"],
  ["020 7946 0018", "GB", "+442079460018"],
];
const invalidNumbers = [
  ["987654321", "IN"], ["98765432100", "IN"], ["0000000000", "IN"],
  ["202555012", "US"], ["61234567", "FR"], ["+442079460018", "IN"],
  ["Call me at +919876543210", "IN"], ["abc", "IN"], ["9876543210", "ZZ"],
  ["9876543210", null], ["9876543210", {}],
];
for (const [input, country, normalized] of validNumbers) {
  assert.equal(phoneHelper.normalizeContactPhone(input, country), normalized);
}
for (const [input, country] of invalidNumbers) {
  assert.equal(phoneHelper.normalizeContactPhone(input, country), null);
}

const pageSource = await readFile(new URL("../app/contact/page.tsx", import.meta.url), "utf8");
const page = load(pageSource, {
  react: React,
  "react/jsx-runtime": jsxRuntime,
  "libphonenumber-js/max": phoneLibrary,
  "libphonenumber-js/mobile/examples": { default: examples },
  "@/app/lib/contactPhone": phoneHelper,
});
const markup = renderToStaticMarkup(React.createElement(page.default));
assert.match(markup, /<label for="contact-phone"[^>]*>Phone number \*<\/label>/);
assert.match(markup, /<input\b(?=[^>]*id="contact-phone")(?=[^>]*name="phone")(?=[^>]*required="")[^>]*>/);
assert.match(markup, /<select\b(?=[^>]*id="contact-phone-country")(?=[^>]*aria-label="Country \/ calling code")[^>]*>/);
assert.match(markup, /grid-template-columns:min\(130px, 40%\) minmax\(0, 1fr\)/);
assert.match(markup, /<option value="IN" selected="">IN \(\+91\)<\/option>/);
assert.match(markup, /<option value="GB">GB \(\+44\)<\/option>/);
assert.match(markup, /id="contact-phone-hint"/);
assert.ok(pageSource.includes("requirePhone: true"), "Contact form must request server-side phone validation");

const saved = [];
const route = load(
  await readFile(new URL("../app/api/contact-messages/route.ts", import.meta.url), "utf8"),
  {
    "next/server": { NextResponse: Response },
    "@/app/lib/contactPhone": phoneHelper,
    "@/app/lib/prisma": {
      default: {
        contactMessage: {
          create: async ({ data }) => {
            saved.push(data);
            return { id: saved.length, ...data };
          },
        },
      },
    },
    "@/app/lib/email": {
      sendContactFormNotification: async () => true,
      sendContactConfirmation: async () => true,
    },
  },
);
const base = { name: "Test Buyer", email: "buyer@example.com", message: "Test enquiry", requirePhone: true };
const post = body => route.POST(new Request("http://localhost/api/contact-messages", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
}));

for (const phone of [undefined, null, "", "   ", 1234567890, {}]) {
  const response = await post({ ...base, phone });
  assert.equal(response.status, 400, `Must reject invalid phone: ${JSON.stringify(phone)}`);
  assert.equal((await response.json()).error, "Please enter your phone number.");
}
assert.equal(saved.length, 0, "Invalid enquiries must not reach the database");
for (const [phone, phoneCountry] of invalidNumbers) {
  const response = await post({ ...base, phone, phoneCountry });
  assert.equal(response.status, 400, `Must reject ${phone} for ${JSON.stringify(phoneCountry)}`);
  assert.equal((await response.json()).error, "Enter a valid phone number for the selected country.");
}
assert.equal(saved.length, 0, "Invalid international numbers must not reach the database");
for (const [phone, phoneCountry, normalized] of validNumbers) {
  assert.equal((await post({ ...base, phone, phoneCountry })).status, 201);
  assert.equal(saved.at(-1).phone, normalized, "Store numbers in E.164 format");
}
assert.equal((await post({ ...base, phone: "9876543210" })).status, 201, "Default country stays India for existing contact clients");
assert.equal((await post({ ...base, requirePhone: undefined })).status, 201, "Sample-kit phone stays optional");
assert.equal((await post({ ...base, requirePhone: undefined, email: "", phone: "+919876543210" })).status, 201, "Quick-quote email stays optional");
assert.equal((await post({ ...base, requirePhone: undefined, email: "" })).status, 400, "Existing contact requirement is preserved");
console.log("Country selector, Indian/international validation, E.164 storage, and shared-form compatibility passed.");
