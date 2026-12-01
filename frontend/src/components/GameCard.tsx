import { Clock, Layers, Users } from "lucide-react";
import { COMPLEXITY_BADGE_STYLES, COMPLEXITY_LABELS, type BoardGame } from "../types";
import { GameCover } from "./GameCover";

interface GameCardProps {
  game: BoardGame;
  onSelect: (game: BoardGame) => void;
  viewMode?: "grid" | "list";
}

export function formatPlayers(min: number, max: number): string {
  return min === max ? `${min} jog.` : `${min}–${max} jog.`;
}

export function GameCard({ game, onSelect, viewMode = "grid" }: GameCardProps) {
  if (viewMode === "list") {
    return (
      <button
        type="button"
        onClick={() => onSelect(game)}
        className="group flex w-full items-stretch gap-3.5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-soft transition-all duration-200 hover:border-brand-200 hover:shadow-card active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800/90 dark:bg-surface-dark-card dark:shadow-none dark:hover:border-brand-500/50 dark:hover:bg-surface-dark-elevated/70 sm:gap-4 sm:rounded-3xl sm:p-3.5"
      >
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-subtle dark:bg-surface-dark-subtle sm:h-28 sm:w-28 sm:rounded-2xl">
          <GameCover
            src={game.cover_image}
            title={game.title}
            className="h-full w-full transition duration-300 group-hover:scale-105"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="line-clamp-1 text-sm font-bold text-slate-900 transition group-hover:text-brand-700 dark:text-white dark:group-hover:text-sky-300 sm:text-base">
                {game.title}
              </h3>
              <span
                className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                  COMPLEXITY_BADGE_STYLES[game.complexity]
                }`}
              >
                {COMPLEXITY_LABELS[game.complexity]}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {game.categories.slice(0, 3).map((cat) => (
                <span
                  key={cat}
                  className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-sky-300"
                >
                  {cat}
                </span>
              ))}
              {game.categories.length > 3 && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  +{game.categories.length - 3}
                </span>
              )}
            </div>

            {game.description && (
              <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {game.description}
              </p>
            )}
          </div>

          <div className="mt-2 flex items-center gap-4 text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-brand-500 dark:text-sky-400" />
              {formatPlayers(game.min_players, game.max_players)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-brand-500 dark:text-sky-400" />
              {game.play_time_minutes} min
            </span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(game)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800/90 dark:bg-surface-dark-card dark:shadow-none dark:hover:border-brand-500/50 dark:hover:bg-surface-dark-elevated/70 sm:rounded-3xl"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface-subtle dark:bg-surface-dark-subtle">
        <GameCover
          src={game.cover_image}
          title={game.title}
          className="h-full w-full transition duration-300 group-hover:scale-[1.04]"
        />
        <span
          className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border bg-white/90 px-2 py-0.5 text-[10px] font-bold shadow-sm backdrop-blur-md dark:bg-surface-dark-canvas/85 ${
            COMPLEXITY_BADGE_STYLES[game.complexity]
          }`}
        >
          <Layers className="h-2.5 w-2.5" />
          {COMPLEXITY_LABELS[game.complexity]}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3 sm:gap-3 sm:p-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-1">
            {game.categories.slice(0, 2).map((cat) => (
              <span
                key={cat}
                className="max-w-full truncate rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-sky-300"
              >
                {cat}
              </span>
            ))}
            {game.categories.length > 2 && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                +{game.categories.length - 2}
              </span>
            )}
          </div>

          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 transition group-hover:text-brand-700 dark:text-white dark:group-hover:text-sky-300 sm:text-base">
            {game.title}
          </h3>

          {game.description && (
            <p className="hidden line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:block">
              {game.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-medium text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:text-xs">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-brand-500 dark:text-sky-400" />
            {formatPlayers(game.min_players, game.max_players)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-brand-500 dark:text-sky-400" />
            {game.play_time_minutes} min
          </span>
        </div>
      </div>
    </button>
  );
}
