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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-slate-400 select-none ${className}`}
      >
        <Dices className="h-9 w-9 text-brand-500/70 mb-1.5" />
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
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
