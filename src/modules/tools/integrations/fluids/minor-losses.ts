export const MINOR_LOSS_CATALOG_VERSION = "EPANET-2.2-table-3.3";

export type MinorLossEntry = {
  readonly category: "entrance-exit" | "fitting" | "valve";
  readonly id: string;
  readonly k: number;
  readonly label: string;
  readonly sourceCondition: string;
  readonly sourceLabel: string;
  readonly sourceUrl: string;
};

const SOURCE_LABEL = "US EPA — EPANET 2.2 User Manual, tabela 3.3";
const SOURCE_URL =
  "https://19january2021snapshot.epa.gov/sites/static/files/2020-05/documents/epanet_userss_manual_2.2.0.pdf";

function entry(
  id: string,
  label: string,
  k: number,
  category: MinorLossEntry["category"],
  sourceCondition: string,
): MinorLossEntry {
  return {
    category,
    id,
    k,
    label,
    sourceCondition,
    sourceLabel: SOURCE_LABEL,
    sourceUrl: SOURCE_URL,
  };
}

export const minorLossCatalog = [
  entry(
    "globe-open",
    "Válvula globo — totalmente aberta",
    10,
    "valve",
    "Válvula globo totalmente aberta",
  ),
  entry(
    "angle-open",
    "Válvula angular — totalmente aberta",
    5,
    "valve",
    "Válvula angular totalmente aberta",
  ),
  entry(
    "swing-check-open",
    "Válvula de retenção portinhola — totalmente aberta",
    2.5,
    "valve",
    "Válvula swing check totalmente aberta",
  ),
  entry(
    "gate-open",
    "Válvula gaveta — totalmente aberta",
    0.2,
    "valve",
    "Válvula gaveta totalmente aberta",
  ),
  entry(
    "elbow-short",
    "Cotovelo — raio curto",
    0.9,
    "fitting",
    "Cotovelo de raio curto",
  ),
  entry(
    "elbow-medium",
    "Cotovelo — raio médio",
    0.8,
    "fitting",
    "Cotovelo de raio médio",
  ),
  entry(
    "elbow-long",
    "Cotovelo — raio longo",
    0.6,
    "fitting",
    "Cotovelo de raio longo",
  ),
  entry("elbow-45", "Cotovelo 45°", 0.4, "fitting", "Cotovelo de 45 graus"),
  entry(
    "return-bend",
    "Curva de retorno fechada",
    2.2,
    "fitting",
    "Closed return bend",
  ),
  entry(
    "tee-run",
    "Tê padrão — passagem reta",
    0.6,
    "fitting",
    "Fluxo pela passagem principal",
  ),
  entry(
    "tee-branch",
    "Tê padrão — derivação",
    1.8,
    "fitting",
    "Fluxo pela derivação",
  ),
  entry(
    "square-entrance",
    "Entrada de borda viva",
    0.5,
    "entrance-exit",
    "Entrada quadrada",
  ),
  entry("exit", "Saída", 1, "entrance-exit", "Saída do tubo"),
] as const satisfies readonly MinorLossEntry[];

export function getMinorLoss(id: string) {
  return minorLossCatalog.find((candidate) => candidate.id === id);
}
