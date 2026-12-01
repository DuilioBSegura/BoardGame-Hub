import { Clock, Layers, RotateCcw, Search, SlidersHorizontal, Users, X } from "lucide-react";
import { useState } from "react";
import { COMPLEXITY_LABELS, type ComplexityLevel, type GameFiltersState } from "../types";

interface GameFiltersProps {
  filters: GameFiltersState;
  categories: string[];
  onChange: (next: GameFiltersState) => void;
  onReset: () => void;
}

const PLAYER_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "1", label: "Solo" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5" },
  { value: "6", label: "6+" },
];

const TIME_OPTIONS = [
  { value: "", label: "Qualquer" },
  { value: "30", label: "≤ 30 min" },
  { value: "60", label: "≤ 60 min" },
  { value: "90", label: "≤ 90 min" },
  { value: "120", label: "≤ 2h" },
];

const COMPLEXITY_OPTIONS: Array<{ value: "" | ComplexityLevel; label: string }> = [
  { value: "", label: "Todas" },
  { value: "light", label: "Leve" },
  { value: "medium", label: "Médio" },
  { value: "heavy", label: "Pesado" },
];

export function GameFilters({ filters, categories, onChange, onReset }: GameFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  const panelFilterCount = [filters.players, filters.max_time, filters.complexity].filter(
    Boolean
  ).length;

  const hasAnyFilter = Boolean(
    filters.search || filters.players || filters.max_time || filters.complexity || filters.category
  );

  const updateField = (key: keyof GameFiltersState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <section className="space-y-3">
      {/* Search + Filters trigger */}
      <div className="flex gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => updateField("search", e.target.value)}
            placeholder="Buscar jogo pelo título..."
            aria-label="Buscar jogo pelo título"
            className="h-12 w-full rounded-2xl border border-slate-200/90 bg-white pl-11 pr-10 text-sm text-slate-900 shadow-soft placeholder:text-slate-400 transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-800 dark:bg-surface-dark-card dark:text-white dark:shadow-none dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400/15"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => updateField("search", "")}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:text-slate-400 dark:hover:bg-surface-dark-elevated dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          aria-label="Alternar filtros"
          aria-expanded={showFilters}
          className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl border px-4 text-sm font-semibold shadow-soft transition active:scale-[0.98] dark:shadow-none ${
            showFilters || panelFilterCount > 0
              ? "border-brand-500 bg-brand-600 text-white shadow-brand-500/20 dark:border-brand-400 dark:bg-brand-500"
              : "border-slate-200/90 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700 dark:border-slate-800 dark:bg-surface-dark-card dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:text-sky-300"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filtros</span>
          {panelFilterCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-brand-700 dark:bg-brand-950 dark:text-sky-300">
              {panelFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Horizontal Quick Category Chips */}
      {categories.length > 0 && (
        <div className="-mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => updateField("category", "")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                filters.category === ""
                  ? "bg-brand-600 text-white shadow-sm shadow-brand-600/20 dark:bg-brand-500"
                  : "border border-slate-200/90 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700 dark:border-slate-800 dark:bg-surface-dark-card dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:text-sky-300"
              }`}
            >
              Todos
            </button>
            {categories.map((cat) => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateField("category", active ? "" : cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    active
                      ? "bg-brand-600 text-white shadow-sm shadow-brand-600/20 dark:bg-brand-500"
                      : "border border-slate-200/90 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700 dark:border-slate-800 dark:bg-surface-dark-card dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:text-sky-300"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active non-category filter pills when panel is closed */}
      {!showFilters && panelFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.players && (
            <button
              type="button"
              onClick={() => updateField("players", "")}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/20 dark:text-sky-300 dark:hover:bg-brand-500/30"
            >
              <Users className="h-3 w-3" />
              <span>
                {filters.players === "1"
                  ? "Solo"
                  : filters.players === "6"
                    ? "6+ jog."
                    : `${filters.players} jog.`}
              </span>
              <X className="h-3 w-3" />
            </button>
          )}
          {filters.max_time && (
            <button
              type="button"
              onClick={() => updateField("max_time", "")}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/20 dark:text-sky-300 dark:hover:bg-brand-500/30"
            >
              <Clock className="h-3 w-3" />
              <span>Até {filters.max_time} min</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {filters.complexity && (
            <button
              type="button"
              onClick={() => updateField("complexity", "")}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/20 dark:text-sky-300 dark:hover:bg-brand-500/30"
            >
              <Layers className="h-3 w-3" />
              <span>{COMPLEXITY_LABELS[filters.complexity as ComplexityLevel]}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-surface-dark-elevated dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Limpar
          </button>
        </div>
      )}

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="animate-fade-in space-y-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Players */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Users className="h-3.5 w-3.5 text-brand-500 dark:text-sky-400" />
                Jogadores
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PLAYER_OPTIONS.map((opt) => {
                  const active = filters.players === opt.value;
                  return (
                    <button
                      key={opt.value || "all"}
                      type="button"
                      onClick={() => updateField("players", opt.value)}
                      className={`h-9 min-w-[40px] rounded-xl px-3 text-xs font-semibold transition active:scale-95 ${
                        active
                          ? "bg-brand-600 text-white shadow-sm shadow-brand-600/20 dark:bg-brand-500"
                          : "border border-slate-200/80 bg-surface-canvas text-slate-600 hover:border-brand-200 hover:bg-brand-50/50 hover:text-brand-700 dark:border-slate-700/80 dark:bg-surface-dark-subtle dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:bg-surface-dark-elevated dark:hover:text-sky-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Max Time */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-brand-500 dark:text-sky-400" />
                Tempo máximo
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TIME_OPTIONS.map((opt) => {
                  const active = filters.max_time === opt.value;
                  return (
                    <button
                      key={opt.value || "all"}
                      type="button"
                      onClick={() => updateField("max_time", opt.value)}
                      className={`h-9 rounded-xl px-3 text-xs font-semibold transition active:scale-95 ${
                        active
                          ? "bg-brand-600 text-white shadow-sm shadow-brand-600/20 dark:bg-brand-500"
                          : "border border-slate-200/80 bg-surface-canvas text-slate-600 hover:border-brand-200 hover:bg-brand-50/50 hover:text-brand-700 dark:border-slate-700/80 dark:bg-surface-dark-subtle dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:bg-surface-dark-elevated dark:hover:text-sky-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Complexity */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Layers className="h-3.5 w-3.5 text-brand-500 dark:text-sky-400" />
                Complexidade
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COMPLEXITY_OPTIONS.map((opt) => {
                  const active = filters.complexity === opt.value;
                  return (
                    <button
                      key={opt.value || "all"}
                      type="button"
                      onClick={() => updateField("complexity", opt.value)}
                      className={`h-9 rounded-xl px-3 text-xs font-semibold transition active:scale-95 ${
                        active
                          ? "bg-brand-600 text-white shadow-sm shadow-brand-600/20 dark:bg-brand-500"
                          : "border border-slate-200/80 bg-surface-canvas text-slate-600 hover:border-brand-200 hover:bg-brand-50/50 hover:text-brand-700 dark:border-slate-700/80 dark:bg-surface-dark-subtle dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:bg-surface-dark-elevated dark:hover:text-sky-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
            {hasAnyFilter ? (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-surface-dark-elevated dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpar todos os filtros
              </button>
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Combine filtros para achar o jogo ideal
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="inline-flex h-9 items-center rounded-xl bg-brand-50 px-4 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/20 dark:text-sky-300 dark:hover:bg-brand-500/30"
            >
              Concluir
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
