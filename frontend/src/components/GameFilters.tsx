import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import type { GameFiltersState } from "../types";

interface GameFiltersProps {
  filters: GameFiltersState;
  categories: string[];
  onChange: (next: GameFiltersState) => void;
  onReset: () => void;
}

export function GameFilters({ filters, categories, onChange, onReset }: GameFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount = [
    filters.players,
    filters.max_time,
    filters.complexity,
    filters.category,
  ].filter(Boolean).length;

  const updateField = (key: keyof GameFiltersState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <section className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => updateField("search", e.target.value)}
            placeholder="Buscar jogo pelo título..."
            aria-label="Buscar jogo pelo título"
            className="h-11 w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition ${
            showFilters || activeFilterCount > 0
              ? "border-brand-500/60 bg-brand-500/15 text-brand-100"
              : "border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filtros</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-500 px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Jogadores
            </label>
            <select
              value={filters.players}
              onChange={(e) => updateField("players", e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
            >
              <option value="">Qualquer</option>
              <option value="1">1 jogador (Solo)</option>
              <option value="2">2 jogadores</option>
              <option value="3">3 jogadores</option>
              <option value="4">4 jogadores</option>
              <option value="5">5 jogadores</option>
              <option value="6">6+ jogadores</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Tempo máximo
            </label>
            <select
              value={filters.max_time}
              onChange={(e) => updateField("max_time", e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
            >
              <option value="">Qualquer</option>
              <option value="30">Até 30 min</option>
              <option value="60">Até 60 min</option>
              <option value="90">Até 90 min</option>
              <option value="120">Até 2 horas</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Complexidade
            </label>
            <select
              value={filters.complexity}
              onChange={(e) => updateField("complexity", e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
            >
              <option value="">Todas</option>
              <option value="light">Leve</option>
              <option value="medium">Médio</option>
              <option value="heavy">Pesado</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Categoria
            </label>
            <select
              value={filters.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
            >
              <option value="">Todas</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {(activeFilterCount > 0 || filters.search) && (
            <div className="col-span-2 flex justify-end pt-1 sm:col-span-4">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
