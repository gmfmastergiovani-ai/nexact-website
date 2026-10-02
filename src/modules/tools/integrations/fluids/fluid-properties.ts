export const FLUID_CATALOG_VERSION = "2026.10.0";

export type ReferencedFluidProperty = {
  readonly referencePressureKilopascals?: number;
  readonly referenceTemperatureCelsius: number;
  readonly sourceLabel: string;
  readonly sourceUrl: string;
  readonly value: number;
};

export type FluidProperties = {
  readonly densityKilogramsPerCubicMetre: ReferencedFluidProperty;
  readonly dynamicViscosityPascalSeconds?: ReferencedFluidProperty;
  readonly id: "air-dry" | "ethylene-glycol" | "water";
  readonly limitations: string;
  readonly name: string;
  readonly phase: "gas" | "liquid";
};

const NIST_FLUIDS = "https://webbook.nist.gov/chemistry/fluid/";

export const fluidPropertiesCatalog = [
  {
    id: "water",
    name: "Água",
    phase: "liquid",
    densityKilogramsPerCubicMetre: {
      value: 998.2,
      referenceTemperatureCelsius: 20,
      referencePressureKilopascals: 101.325,
      sourceLabel: "NIST Chemistry WebBook — Thermophysical Properties",
      sourceUrl: NIST_FLUIDS,
    },
    dynamicViscosityPascalSeconds: {
      value: 0.001002,
      referenceTemperatureCelsius: 20,
      referencePressureKilopascals: 101.325,
      sourceLabel: "IAPWS — Viscosity of Ordinary Water",
      sourceUrl: "https://www.iapws.org/relguide/viscosity.html",
    },
    limitations:
      "Valores de referência a 20 °C; não há correção automática por temperatura, pressão, sais ou contaminantes.",
  },
  {
    id: "air-dry",
    name: "Ar seco",
    phase: "gas",
    densityKilogramsPerCubicMetre: {
      value: 1.204,
      referenceTemperatureCelsius: 20,
      referencePressureKilopascals: 101.325,
      sourceLabel: "NIST Handbook 44 — tabela de densidade do ar",
      sourceUrl:
        "https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=917154",
    },
    dynamicViscosityPascalSeconds: {
      value: 0.0000181,
      referenceTemperatureCelsius: 20,
      referencePressureKilopascals: 101.325,
      sourceLabel: "NIST — referência de viscosidade do ar",
      sourceUrl:
        "https://nvlpubs.nist.gov/nistpubs/jres/111/4/V111.N04.A01.pdf",
    },
    limitations:
      "Ar seco a 20 °C e 101,325 kPa; umidade, altitude, temperatura e pressão alteram significativamente a densidade.",
  },
  {
    id: "ethylene-glycol",
    name: "Etilenoglicol puro",
    phase: "liquid",
    densityKilogramsPerCubicMetre: {
      value: 1113,
      referenceTemperatureCelsius: 20,
      sourceLabel: "Shell — Ethylene Glycol Cargo Handling Sheet, rev. 25",
      sourceUrl:
        "https://www.shell.com/content/dam/shell/assets/en/business-functions/catalysts-technologies/documents/chemicals/ethylene-glycol-rev-twentyfive.pdf",
    },
    dynamicViscosityPascalSeconds: {
      value: 0.0161,
      referenceTemperatureCelsius: 25,
      sourceLabel: "Shell — Ethylene Glycol Cargo Handling Sheet, rev. 25",
      sourceUrl:
        "https://www.shell.com/content/dam/shell/assets/en/business-functions/catalysts-technologies/documents/chemicals/ethylene-glycol-rev-twentyfive.pdf",
    },
    limitations:
      "Produto puro de referência. Misturas água–glicol exigem concentração e propriedades próprias; não são interpoladas.",
  },
] as const satisfies readonly FluidProperties[];

export type FluidPresetId = (typeof fluidPropertiesCatalog)[number]["id"];

export function getFluidProperties(id: string): FluidProperties {
  const fluid = fluidPropertiesCatalog.find((candidate) => candidate.id === id);
  if (!fluid) throw new Error(`Unsupported fluid preset: ${id}`);
  return fluid;
}
