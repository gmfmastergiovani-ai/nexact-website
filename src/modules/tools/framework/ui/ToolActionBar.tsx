"use client";

import { Button } from "@/components/ui/Button";

export type ToolActionBarProps = {
  disabled?: boolean;
  onClear?: () => void;
  onCopy?: () => void;
  onExport?: () => void;
  onReset?: () => void;
  onShare?: () => void;
  showExport?: boolean;
};

export function ToolActionBar({
  disabled,
  onClear,
  onCopy,
  onExport,
  onReset,
  onShare,
  showExport = true,
}: ToolActionBarProps) {
  const allActions: readonly (readonly [string, (() => void) | undefined])[] = [
    ["Copiar", onCopy],
    ["Limpar", onClear],
    ["Reiniciar", onReset],
    ["Compartilhar", onShare],
    ["Exportar", onExport],
  ];
  const actions = allActions.filter(
    ([label]) => showExport || label !== "Exportar",
  );

  return (
    <div
      aria-label="Ações da ferramenta"
      className="flex flex-wrap gap-3"
      role="group"
    >
      {actions.map(([label, handler]) => (
        <Button
          disabled={disabled || !handler}
          key={label}
          onClick={handler}
          size="sm"
          variant="outline"
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
