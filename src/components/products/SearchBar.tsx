type SearchBarProps = { onChange: (value: string) => void; value: string };

export function SearchBar({ onChange, value }: SearchBarProps) {
  return (
    <div className="relative min-w-0 flex-1">
      <label className="sr-only" htmlFor="product-search">
        Pesquisar produtos por nome
      </label>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-400"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <input
        className="min-h-12 w-full rounded-md border border-slate-300 bg-white py-3 pl-11 pr-4 text-base text-content-primary shadow-xs transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100"
        id="product-search"
        onChange={(event) => onChange(event.target.value)}
        placeholder="Pesquisar por nome, categoria ou tag…"
        type="search"
        value={value}
      />
    </div>
  );
}
