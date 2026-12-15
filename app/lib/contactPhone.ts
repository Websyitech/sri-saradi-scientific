import { isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js/max";

export function normalizeContactPhone(value: unknown, country: unknown = "IN"): string | null {
  if (typeof value !== "string" || typeof country !== "string" || !isSupportedCountry(country)) {
    return null;
  }

  const phone = parsePhoneNumberFromString(value.trim(), { defaultCountry: country, extract: false });
  return phone?.country === country && phone.isValid() ? phone.number : null;
}
