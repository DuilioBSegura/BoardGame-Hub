import { Dices, Loader2, Plus } from "lucide-react";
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

export function HomePage() {
  const { isAdmin } = useAuth();
  const [games, setGames] = useState<BoardGame[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<GameFiltersState>(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedGame, setSelectedGame] = useState<BoardGame | null>(null);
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
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-lg">
              Jogos da Casa
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              {isLoading
                ? "Atualizando catálogo..."
                : `${games.length} ${games.length === 1 ? "jogo encontrado" : "jogos encontrados"}`}
            </p>
          </div>
        </div>

        <GameFilters
          filters={filters}
          categories={categories}
          onChange={setFilters}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />

        {error && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
            <p className="mt-3 text-sm">Carregando jogos...</p>
          </div>
        ) : games.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
            <Dices className="h-10 w-10 text-slate-600" />
            <h2 className="mt-3 text-base font-semibold text-white">
              {hasActiveFilters ? "Nenhum jogo combina com os filtros" : "Nenhum jogo cadastrado ainda"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              {hasActiveFilters
                ? "Tente ajustar ou limpar os filtros para visualizar mais jogos."
                : "Comece adicionando os primeiros jogos de tabuleiro do seu acervo."}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-slate-800 px-4 text-sm font-medium text-white hover:bg-slate-700"
              >
                Limpar filtros
              </button>
            ) : (
              isAdmin && (
                <Link
                  to="/admin"
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-500"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar primeiro jogo
                </Link>
              )
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {games.map((game) => (
              <GameCard key={game.id} game={game} onSelect={setSelectedGame} />
            ))}
          </div>
        )}
      </div>

      <GameDetailModal game={selectedGame} onClose={() => setSelectedGame(null)} />
    </Layout>
  );
}
