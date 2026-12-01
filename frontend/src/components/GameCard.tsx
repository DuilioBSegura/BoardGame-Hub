import { Clock, Layers, Users } from "lucide-react";
import { COMPLEXITY_BADGE_STYLES, COMPLEXITY_LABELS, type BoardGame } from "../types";
import { GameCover } from "./GameCover";

interface GameCardProps {
  game: BoardGame;
  onSelect: (game: BoardGame) => void;
}

export function formatPlayers(min: number, max: number): string {
  return min === max ? `${min} jog.` : `${min}–${max} jog.`;
}

export function GameCard({ game, onSelect }: GameCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(game)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/70 text-left transition active:scale-[0.99] hover:border-slate-700 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-slate-900">
        <GameCover
          src={game.cover_image}
          title={game.title}
          className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-2">
          <div>
            <div className="flex flex-wrap gap-1">
              {game.categories.slice(0, 3).map((cat) => (
                <span
                  key={cat}
                  className="rounded-md bg-brand-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-500"
                >
                  {cat}
                </span>
              ))}
              {game.categories.length > 3 && (
                <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                  +{game.categories.length - 3}
                </span>
              )}
            </div>
            <h3 className="mt-1 line-clamp-2 text-base font-bold text-white group-hover:text-brand-100">
              {game.title}
            </h3>
            <div className="mt-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  COMPLEXITY_BADGE_STYLES[game.complexity]
                }`}
              >
                <Layers className="h-3 w-3" />
                {COMPLEXITY_LABELS[game.complexity]}
              </span>
            </div>
          </div>

          {game.description && (
            <p className="line-clamp-3 text-xs leading-relaxed text-slate-400">
              {game.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {formatPlayers(game.min_players, game.max_players)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {game.play_time_minutes} min
          </span>
        </div>
      </div>
    </button>
  );
}
