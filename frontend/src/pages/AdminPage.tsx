import { Dices, Loader2, Pencil, Plus, Tag, Trash2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { CategoriesPanel } from "../components/CategoriesPanel";
import { GameCover } from "../components/GameCover";
import { formatPlayers } from "../components/GameCard";
import { GameFormModal } from "../components/GameFormModal";
import { Layout } from "../components/Layout";
import { UsersPanel } from "../components/UsersPanel";
import { ApiError } from "../services/api";
import { gamesService } from "../services/gamesService";
import { COMPLEXITY_LABELS, type BoardGame } from "../types";

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<"games" | "categories" | "users">("games");
  const [games, setGames] = useState<BoardGame[]>([]);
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Administração
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Gerencie os jogos catalogados e as contas de acesso
            </p>
          </div>

          {activeTab === "games" && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-500 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Novo Jogo
            </button>
          )}
        </div>

        <div className="inline-flex w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-1 sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab("games")}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition sm:flex-initial ${
              activeTab === "games" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            <Dices className="h-4 w-4" />
            Jogos ({games.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition sm:flex-initial ${
              activeTab === "categories"
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Tag className="h-4 w-4" />
            Categorias
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition sm:flex-initial ${
              activeTab === "users" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" />
            Usuários
          </button>
        </div>

        {activeTab === "games" ? (
          <div className="space-y-3">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-200">
                {error}
              </div>
            )}

            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-7 w-7 animate-spin text-brand-500" />
              </div>
            ) : games.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
                <p className="text-sm text-slate-400">Nenhum jogo cadastrado ainda.</p>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-500"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar Jogo
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
                {games.map((game) => (
                  <div
                    key={game.id}
                    className="flex items-center justify-between gap-3 p-3.5 sm:px-5"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-800">
                        <GameCover
                          src={game.cover_image}
                          title={game.title}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-white sm:text-base">
                          {game.title}
                        </h3>
                        <p className="truncate text-xs text-slate-400">
                          {game.categories.join(", ")} • {formatPlayers(game.min_players, game.max_players)} •{" "}
                          {game.play_time_minutes} min • {COMPLEXITY_LABELS[game.complexity]}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(game)}
                        aria-label={`Editar ${game.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-300 transition hover:bg-slate-800 hover:text-white sm:w-auto sm:gap-1.5 sm:px-3"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="hidden sm:inline text-xs font-medium">Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGameToDelete(game)}
                        aria-label={`Excluir ${game.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-rose-300 transition hover:bg-rose-500/15 sm:w-auto sm:gap-1.5 sm:px-3"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="hidden sm:inline text-xs font-medium">Excluir</span>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => !isDeleting && setGameToDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white">Remover jogo?</h3>
            <p className="mt-2 text-sm text-slate-300">
              Tem certeza que deseja excluir{" "}
              <span className="font-semibold text-white">{gameToDelete.title}</span> do catálogo?
              Esta ação não pode ser desfeita.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setGameToDelete(null)}
                className="h-11 flex-1 rounded-xl border border-slate-800 bg-slate-950 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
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
