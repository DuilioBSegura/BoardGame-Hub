import { Dices, LayoutGrid, List, Plus, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GameCard } from "../components/GameCard";
import { GameDetailModal } from "../components/GameDetailModal";
import { GameFilters } from "../components/GameFilters";
import { Layout } from "../components/Layout";
import { useAuth } from "../contexts/AuthContext";
import { ApiError } from "../services/api";
import { gamesService } from "../services/gamesService";
import type { BoardGame, GameFiltersState } from "../types";

const INITIAL_FILTERS: GameFiltersState = {
  search: "",
  players: "",
  max_time: "",
  complexity: "",
  category: "",
};

function GameGridSkeleton({ viewMode }: { viewMode: "grid" | "list" }) {
  if (viewMode === "list") {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-soft animate-pulse dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none"
          >
            <div className="h-24 w-24 shrink-0 rounded-xl bg-brand-100/60 dark:bg-surface-dark-elevated" />
            <div className="flex-1 space-y-2.5">
              <div className="h-4 w-2/3 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
              <div className="flex gap-1.5">
                <div className="h-4 w-16 rounded-md bg-brand-50 dark:bg-brand-500/15" />
                <div className="h-4 w-14 rounded-md bg-brand-50 dark:bg-brand-500/15" />
              </div>
              <div className="h-3 w-1/2 rounded-md bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-soft animate-pulse dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none sm:rounded-3xl"
        >
          <div className="aspect-square w-full bg-brand-100/50 dark:bg-surface-dark-elevated" />
          <div className="space-y-2.5 p-3 sm:p-4">
            <div className="h-4 w-16 rounded-md bg-brand-50 dark:bg-brand-500/15" />
            <div className="h-4 w-4/5 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
            <div className="flex justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
              <div className="h-3 w-12 rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-3 w-12 rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomePage() {
  const { isAdmin } = useAuth();
  const [games, setGames] = useState<BoardGame[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<GameFiltersState>(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedGame, setSelectedGame] = useState<BoardGame | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(filters.search), 250);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    gamesService
      .categories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    gamesService
      .list(
        {
          ...filters,
          search: debouncedSearch,
        },
        controller.signal
      )
      .then((data) => setGames(data))
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof ApiError ? err.message : "Erro ao carregar jogos.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [debouncedSearch, filters.players, filters.max_time, filters.complexity, filters.category]);

  const hasActiveFilters = Boolean(
    filters.search || filters.players || filters.max_time || filters.complexity || filters.category
  );

  return (
    <Layout>
      <div className="space-y-5">
        {/* Page Heading + View Switcher */}
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Jogos da Casa
              </h1>
              {!isLoading && (
                <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70 dark:bg-brand-500/20 dark:text-sky-300 dark:ring-brand-400/30">
                  {games.length}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
              {isLoading
                ? "Atualizando catálogo..."
                : hasActiveFilters
                  ? `${games.length} ${games.length === 1 ? "resultado encontrado" : "resultados encontrados"}`
                  : "Escolha o próximo jogo para a mesa"}
            </p>
          </div>

          {/* Grid / List View Switcher */}
          <div
            role="group"
            aria-label="Modo de visualização"
            className="inline-flex shrink-0 items-center rounded-xl border border-slate-200/80 bg-white p-1 shadow-soft dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Visualização em grade"
              aria-pressed={viewMode === "grid"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                viewMode === "grid"
                  ? "bg-brand-600 text-white shadow-sm dark:bg-brand-500"
                  : "text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="Visualização em lista"
              aria-pressed={viewMode === "list"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                viewMode === "list"
                  ? "bg-brand-600 text-white shadow-sm dark:bg-brand-500"
                  : "text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <GameFilters
          filters={filters}
          categories={categories}
          onChange={setFilters}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />

        {/* Error Alert */}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
            {error}
          </div>
        )}

        {/* Catalog Content */}
        {isLoading ? (
          <GameGridSkeleton viewMode={viewMode} />
        ) : games.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-white/80 px-6 py-16 text-center shadow-soft dark:border-slate-800 dark:bg-surface-dark-card/70 dark:shadow-none">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-sky-400 dark:ring-brand-400/25">
              <Dices className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
              {hasActiveFilters
                ? "Nenhum jogo combina com os filtros"
                : "Nenhum jogo cadastrado ainda"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? "Tente ajustar ou limpar os filtros para visualizar mais jogos do acervo."
                : "Comece adicionando os primeiros jogos de tabuleiro da sua coleção."}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700 active:scale-95 dark:bg-brand-500 dark:hover:bg-brand-400"
              >
                <RotateCcw className="h-4 w-4" />
                Limpar filtros
              </button>
            ) : (
              isAdmin && (
                <Link
                  to="/admin"
                  className="mt-5 inline-flex h-11 items-center gap-2 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700 active:scale-95 dark:bg-brand-500 dark:hover:bg-brand-400"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar primeiro jogo
                </Link>
              )
            )}
          </div>
        ) : viewMode === "list" ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
            {games.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                viewMode="list"
                onSelect={setSelectedGame}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {games.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                viewMode="grid"
                onSelect={setSelectedGame}
              />
            ))}
          </div>
        )}
      </div>

      <GameDetailModal game={selectedGame} onClose={() => setSelectedGame(null)} />
    </Layout>
  );
}
