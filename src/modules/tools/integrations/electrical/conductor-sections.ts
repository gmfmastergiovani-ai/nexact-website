/**
 * Curated metric nominal conductor sections for the initial NXT electrical tools.
 *
 * Provenance:
 * - IEC 60228:2023 defines metric nominal cross-sectional areas for insulated
 *   cable conductors (0.5 mm² to 3,500 mm²).
 * - Nexans product data confirms the commercial sequence used here through
 *   300 mm². Availability still depends on material, cable construction and
 *   manufacturer; this list is not an ampacity table.
 */
export const NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2 = [
  0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240,
  300,
] as const;

export const NXT_CONDUCTOR_SECTION_PROVENANCE = {
  manufacturerCatalog:
    "Nexans HEPR-PVC e famílias correlatas — seções comerciais publicadas",
  manufacturerUrl:
    "https://www.nexans.com.br/pt/products/Construction/Insulated-copper-cables-for-low-voltage/Standard.cables.for.general.use/Nexans-HEP37553.html",
  standard: "IEC 60228:2023, edição 4.0 — condutores de cabos isolados",
  standardUrl: "https://webstore.iec.ch/en/publication/71891",
} as const;

export function isRegisteredCommercialSection(
  sectionSquareMillimetres: number,
) {
  return NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2.some(
    (candidate) => candidate === sectionSquareMillimetres,
  );
}
