"use client";

import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";

type ToolFavoriteButtonProps = {
  inverse?: boolean;
  toolName: string;
  toolSlug: string;
};

export function ToolFavoriteButton({
  inverse = false,
  toolName,
  toolSlug,
}: ToolFavoriteButtonProps) {
  const { state, toggleFavorite } = useNxtLocalState();
  const favorite = state.favorites.includes(toolSlug);
  const action = favorite ? "Remover dos favoritos" : "Adicionar aos favoritos";

  return (
    <button
      aria-label={`${action}: ${toolName}`}
      aria-pressed={favorite}
      className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${
        inverse
          ? "border-white/20 bg-white/5 text-white hover:border-cyan-300 hover:bg-white/10"
          : "border-slate-300 bg-white text-content-primary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
      }`}
      onClick={() => toggleFavorite(toolSlug)}
      type="button"
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {favorite ? "★" : "☆"}
      </span>
      {favorite ? "Favorita" : "Favoritar"}
    </button>
  );
}
