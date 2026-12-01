import {
  AlertTriangle,
  Clock,
  Dices,
  Loader2,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CategoriesPanel } from "../components/CategoriesPanel";
import { formatPlayers } from "../components/GameCard";
import { GameCover } from "../components/GameCover";
import { GameFormModal } from "../components/GameFormModal";
import { Layout } from "../components/Layout";
import { UsersPanel } from "../components/UsersPanel";
import { ApiError } from "../services/api";
import { gamesService } from "../services/gamesService";
import { COMPLEXITY_BADGE_STYLES, COMPLEXITY_LABELS, type BoardGame } from "../types";

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<"games" | "categories" | "users">("games");
  const [games, setGames] = useState<BoardGame[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<BoardGame | null>(null);
  const [gameToDelete, setGameToDelete] = useState<BoardGame | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadGames = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await gamesService.list();
      setGames(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao carregar catálogo.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadGames();
  }, []);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (game) =>
        game.title.toLowerCase().includes(q) ||
        game.categories.some((cat) => cat.toLowerCase().includes(q))
    );
  }, [games, searchQuery]);

  const openCreateModal = () => {
    setEditingGame(null);
    setIsFormOpen(true);
  };

  const openEditModal = (game: BoardGame) => {
    setEditingGame(game);
    setIsFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!gameToDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      await gamesService.remove(gameToDelete.id);
      setGames((prev) => prev.filter((g) => g.id !== gameToDelete.id));
      setGameToDelete(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao remover jogo.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Administração
            </h1>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
              Gerencie os jogos catalogados, categorias e contas de acesso
            </p>
          </div>

          {activeTab === "games" && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-700 active:scale-[0.98] dark:bg-brand-500 dark:hover:bg-brand-400 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Novo Jogo</span>
            </button>
          )}
        </div>

        {/* Segmented Tabs */}
        <div className="inline-flex w-full rounded-2xl border border-slate-200/80 bg-surface-subtle/90 p-1 dark:border-slate-800 dark:bg-surface-dark-subtle sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab("games")}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition sm:flex-initial sm:px-4 sm:text-sm ${
              activeTab === "games"
                ? "bg-white text-brand-700 shadow-soft dark:bg-surface-dark-elevated dark:text-sky-300 dark:shadow-none"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Dices className="h-4 w-4" />
            <span>Jogos</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                activeTab === "games"
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/25 dark:text-sky-200"
                  : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {games.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition sm:flex-initial sm:px-4 sm:text-sm ${
              activeTab === "categories"
                ? "bg-white text-brand-700 shadow-soft dark:bg-surface-dark-elevated dark:text-sky-300 dark:shadow-none"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Tag className="h-4 w-4" />
            <span>Categorias</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition sm:flex-initial sm:px-4 sm:text-sm ${
              activeTab === "users"
                ? "bg-white text-brand-700 shadow-soft dark:bg-surface-dark-elevated dark:text-sky-300 dark:shadow-none"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Usuários</span>
          </button>
        </div>

        {/* Active Panel */}
        {activeTab === "games" ? (
          <div className="space-y-4">
            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
                {error}
              </div>
            )}

            {games.length > 0 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrar jogos por título ou categoria..."
                  className="h-11 w-full rounded-2xl border border-slate-200/90 bg-white pl-11 pr-10 text-sm text-slate-900 shadow-soft placeholder:text-slate-400 transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-800 dark:bg-surface-dark-card dark:text-white dark:shadow-none dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-surface-dark-elevated dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-14 text-slate-400">
                <Loader2 className="h-7 w-7 animate-spin text-brand-600 dark:text-sky-400" />
                <p className="mt-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                  Carregando acervo...
                </p>
              </div>
            ) : games.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-white/80 p-12 text-center shadow-soft dark:border-slate-800 dark:bg-surface-dark-card/70 dark:shadow-none">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-sky-400">
                  <Dices className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-white">
                  Nenhum jogo cadastrado ainda.
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Adicione o primeiro jogo para começar seu catálogo.
                </p>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar Jogo
                </button>
              </div>
            ) : filteredGames.length === 0 ? (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Nenhum jogo encontrado para &ldquo;{searchQuery}&rdquo;.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft dark:divide-slate-800/80 dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none">
                {filteredGames.map((game) => (
                  <div
                    key={game.id}
                    className="flex items-center justify-between gap-3 p-3.5 transition hover:bg-brand-50/30 dark:hover:bg-surface-dark-elevated/50 sm:px-5 sm:py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200/70 bg-surface-subtle dark:border-slate-800 dark:bg-surface-dark-subtle">
                        <GameCover
                          src={game.cover_image}
                          title={game.title}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                            {game.title}
                          </h3>
                          <span
                            className={`hidden sm:inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                              COMPLEXITY_BADGE_STYLES[game.complexity]
                            }`}
                          >
                            {COMPLEXITY_LABELS[game.complexity]}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="truncate max-w-[180px] sm:max-w-xs font-medium text-brand-700 dark:text-sky-300">
                            {game.categories.join(", ")}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">•</span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                            {formatPlayers(game.min_players, game.max_players)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                            {game.play_time_minutes} min
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(game)}
                        aria-label={`Editar ${game.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 active:scale-95 dark:border-slate-700/80 dark:bg-surface-dark-subtle dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/15 dark:hover:text-sky-300 sm:w-auto sm:gap-1.5 sm:px-3.5"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="hidden text-xs font-semibold sm:inline">Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGameToDelete(game)}
                        aria-label={`Excluir ${game.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-rose-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95 dark:border-slate-700/80 dark:bg-surface-dark-subtle dark:text-rose-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 sm:w-auto sm:gap-1.5 sm:px-3.5"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="hidden text-xs font-semibold sm:inline">Excluir</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === "categories" ? (
          <CategoriesPanel />
        ) : (
          <UsersPanel />
        )}
      </div>

      <GameFormModal
        isOpen={isFormOpen}
        game={editingGame}
        onClose={() => setIsFormOpen(false)}
        onSaved={loadGames}
      />

      {gameToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-brand-950/45 p-4 backdrop-blur-sm animate-fade-in dark:bg-black/70 sm:items-center"
          onClick={() => !isDeleting && setGameToDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="animate-sheet-up w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white p-6 shadow-float dark:border-slate-800 dark:bg-surface-dark-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Remover jogo?</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Tem certeza que deseja excluir{" "}
              <span className="font-semibold text-slate-900 dark:text-white">
                {gameToDelete.title}
              </span>{" "}
              do catálogo? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setGameToDelete(null)}
                className="h-11 flex-1 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700/80 dark:bg-surface-dark-subtle dark:text-slate-300 dark:hover:bg-surface-dark-elevated"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 text-sm font-semibold text-white shadow-sm shadow-rose-600/20 transition hover:bg-rose-700 disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
