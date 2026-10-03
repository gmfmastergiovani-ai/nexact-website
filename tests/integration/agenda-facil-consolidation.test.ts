import { describe, expect, it } from "vitest";

import { getProductBySlug } from "@/data/products";

describe("Agenda Fácil consolidado", () => {
  it("apresenta Rotina Fácil como módulo interno e mantém distribuição Android", () => {
    const agendaFacil = getProductBySlug("agenda-facil");

    expect(agendaFacil).toBeDefined();
    expect(agendaFacil?.supportedSystems).toEqual(["Android"]);
    expect(agendaFacil?.downloads).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          available: true,
          label: "Android",
        }),
        expect.objectContaining({
          available: false,
          label: "iOS",
        }),
        expect.objectContaining({
          available: false,
          label: "Web",
        }),
      ]),
    );
    expect(agendaFacil?.longDescription).toContain(
      "Rotina Fácil permanece como módulo interno do Agenda Fácil",
    );
    expect(agendaFacil?.features).toEqual(
      expect.arrayContaining([
        "Agenda Fácil — compromissos e organização",
        "Rotina Fácil — atividades recorrentes e rotina diária",
        "Relatórios — produtividade, pendências, metas e indicadores",
        "Assistente Fácil — análises e sugestões",
        "Identificador Android mantido como com.nexact.facilapps",
      ]),
    );
    expect(agendaFacil?.relatedSlugs).not.toContain("rotina-facil");
  });
});
