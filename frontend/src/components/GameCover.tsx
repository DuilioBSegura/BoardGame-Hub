import { Dices } from "lucide-react";
import { useEffect, useState } from "react";

interface GameCoverProps {
  src: string | null;
  title: string;
  className?: string;
}

export function GameCover({ src, title, className = "" }: GameCoverProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const initial = title.trim().charAt(0).toUpperCase() || "?";

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand-50 via-sky-50 to-slate-100 text-brand-400 select-none dark:from-surface-dark-elevated dark:via-surface-dark-card dark:to-surface-dark-canvas dark:text-sky-400 ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-brand-500 shadow-soft ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-sky-400 dark:ring-brand-400/20">
          <Dices className="h-6 w-6" />
        </div>
        <span className="mt-2 text-[11px] font-bold uppercase tracking-widest text-brand-400/90 dark:text-sky-300/70">
          {initial}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Capa de ${title}`}
      loading="lazy"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
