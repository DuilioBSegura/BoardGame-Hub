import { Cake, Clock, Layers, Users, X } from "lucide-react";
import { useEffect } from "react";
import { COMPLEXITY_BADGE_STYLES, COMPLEXITY_LABELS, type BoardGame } from "../types";
import { formatPlayers } from "./GameCard";
import { GameCover } from "./GameCover";

interface GameDetailModalProps {
  game: BoardGame | null;
  onClose: () => void;
}

export function GameDetailModal({ game, onClose }: GameDetailModalProps) {
  useEffect(() => {
    if (!game) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-detail-title"
    >
      <div
        className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-slate-800 bg-slate-900 shadow-2xl sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
          <GameCover src={game.cover_image} title={game.title} className="h-full w-full" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/75 text-white backdrop-blur-md transition hover:bg-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap gap-1.5">
                {game.categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-md bg-brand-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-brand-500"
                  >
                    {cat}
                  </span>
                ))}
              </div>
              <h2 id="game-detail-title" className="mt-1.5 text-2xl font-bold text-white">
                {game.title}
              </h2>
            </div>

            <span
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                COMPLEXITY_BADGE_STYLES[game.complexity]
              }`}
            >
              {COMPLEXITY_LABELS[game.complexity]}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Users className="h-3.5 w-3.5 text-brand-500" />
                Jogadores
              </div>
              <p className="mt-1 text-sm font-semibold text-white">
                {formatPlayers(game.min_players, game.max_players)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Clock className="h-3.5 w-3.5 text-brand-500" />
                Duração
              </div>
              <p className="mt-1 text-sm font-semibold text-white">{game.play_time_minutes} min</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Cake className="h-3.5 w-3.5 text-brand-500" />
                Idade mín.
              </div>
              <p className="mt-1 text-sm font-semibold text-white">{game.min_age}+ anos</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Layers className="h-3.5 w-3.5 text-brand-500" />
                Peso
              </div>
              <p className="mt-1 text-sm font-semibold text-white">
                {COMPLEXITY_LABELS[game.complexity]}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Sobre o jogo
            </h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {game.description || "Nenhuma descrição cadastrada para este jogo."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
