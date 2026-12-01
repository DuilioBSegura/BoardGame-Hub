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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-brand-950/45 backdrop-blur-sm animate-fade-in dark:bg-black/70 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-detail-title"
    >
      <div
        className="animate-sheet-up max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] border border-slate-200/80 bg-white shadow-float dark:border-slate-800 dark:bg-surface-dark-card sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Header */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-subtle dark:bg-surface-dark-subtle">
          <GameCover src={game.cover_image} title={game.title} className="h-full w-full" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-slate-900/45 to-transparent" />
          {/* Mobile sheet drag handle */}
          <div className="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center sm:hidden">
            <div className="h-1 w-10 rounded-full bg-white/80 shadow-sm" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md backdrop-blur-md transition hover:bg-white hover:text-slate-900 active:scale-95 dark:bg-surface-dark-canvas/85 dark:text-slate-200 dark:hover:bg-surface-dark-elevated dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-5 p-5 pb-safe sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-1.5">
                {game.categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/60 dark:bg-brand-500/15 dark:text-sky-300 dark:ring-brand-400/25"
                  >
                    {cat}
                  </span>
                ))}
              </div>
              <h2
                id="game-detail-title"
                className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              >
                {game.title}
              </h2>
            </div>

            <span
              className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${
                COMPLEXITY_BADGE_STYLES[game.complexity]
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {COMPLEXITY_LABELS[game.complexity]}
            </span>
          </div>

          {/* 4-Stat Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-brand-100/80 bg-brand-50/50 p-3 dark:border-slate-800 dark:bg-surface-dark-subtle">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Users className="h-3.5 w-3.5 text-brand-600 dark:text-sky-400" />
                Jogadores
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {formatPlayers(game.min_players, game.max_players)}
              </p>
            </div>

            <div className="rounded-2xl border border-brand-100/80 bg-brand-50/50 p-3 dark:border-slate-800 dark:bg-surface-dark-subtle">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-brand-600 dark:text-sky-400" />
                Duração
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {game.play_time_minutes} min
              </p>
            </div>

            <div className="rounded-2xl border border-brand-100/80 bg-brand-50/50 p-3 dark:border-slate-800 dark:bg-surface-dark-subtle">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Cake className="h-3.5 w-3.5 text-brand-600 dark:text-sky-400" />
                Idade mín.
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {game.min_age}+ anos
              </p>
            </div>

            <div className="rounded-2xl border border-brand-100/80 bg-brand-50/50 p-3 dark:border-slate-800 dark:bg-surface-dark-subtle">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Layers className="h-3.5 w-3.5 text-brand-600 dark:text-sky-400" />
                Peso
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {COMPLEXITY_LABELS[game.complexity]}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Sobre o jogo
            </h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {game.description || "Nenhuma descrição cadastrada para este jogo."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
