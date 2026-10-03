import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";

describe("shell acessível do Tool Framework", () => {
  it("expõe estado de processamento e região viva de resultado", () => {
    const html = renderToStaticMarkup(
      createElement(
        ToolFrameworkShell,
        {
          actions: createElement(ToolActionBar, { disabled: true }),
          state: "processing",
          title: "Fixture interna",
        },
        createElement("p", null, "Entrada"),
      ),
    );
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Processando");
    expect(html.match(/disabled=""/g)).toHaveLength(5);
  });

  it("associa erros à região de alerta sem depender apenas de cor", () => {
    const html = renderToStaticMarkup(
      createElement(
        ToolFrameworkShell,
        {
          errors: [
            {
              code: "INPUT_INVALID",
              field: "value",
              message: "Valor inválido.",
              severity: "error",
            },
          ],
          state: "error",
          title: "Fixture interna",
        },
        createElement("p", null, "Entrada"),
      ),
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain("Revise os dados informados");
    expect(html).toContain("Valor inválido.");
  });
});
