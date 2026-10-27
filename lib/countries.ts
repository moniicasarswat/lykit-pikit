/**
 * The ten countries of the Business region filter (components/FiltersBar.tsx) and, for six of them, the language the Regional naming style uses
 * (product owner, 2026-10-25). Regional is offered only when the description names one of the six: where the main language is English there is no
 * Regional style (docs/03-PRD-humanized.md D3, D10), and Regional names are always in Latin letters (FR-GEN-12).
 */
export type Country = { code: string; name: string; /** The Regional style's language; missing where Regional is not offered. */ regional?: string };

export const COUNTRIES: Country[] = [
  { code: "IN", name: "India", regional: "Hindi" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "SG", name: "Singapore", regional: "Malay" },
  { code: "AE", name: "United Arab Emirates", regional: "Arabic (written in Latin letters)" },
  { code: "DE", name: "Germany", regional: "German" },
  { code: "FR", name: "France", regional: "French" },
  { code: "NL", name: "Netherlands", regional: "Dutch" },
];

export const countryByCode = (code: string | undefined) => COUNTRIES.find((c) => c.code === (code ?? "").toUpperCase());
export const countryByName = (name: string | undefined) => COUNTRIES.find((c) => c.name === name);

/** The language Regional names use for this country code, or undefined when the country is not one of the six. */
export const regionalLanguageOf = (code: string | undefined) => countryByCode(code)?.regional;
