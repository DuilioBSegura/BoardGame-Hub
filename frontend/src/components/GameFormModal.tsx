import { Check, Link as LinkIcon, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ApiError } from "../services/api";
import { categoriesService } from "../services/categoriesService";
import { gamesService } from "../services/gamesService";
import type { BoardGame, BoardGamePayload, ComplexityLevel } from "../types";
import { GameCover } from "./GameCover";

interface GameFormModalProps {
  isOpen: boolean;
  game: BoardGame | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

const FALLBACK_CATEGORIES = [
  "Abstrato",
  "Alocação de Trabalhadores",
  "Ameritrash",
  "Aventura",
  "Cartas",
  "Controle de Área",
  "Cooperativo",
  "Deckbuilding",
  "Dedução",
  "Econômico",
  "Estratégia",
  "Eurogame",
  "Família",
  "Party",
];

const COMPLEXITY_CHOICES: Array<{ value: ComplexityLevel; label: string }> = [
  { value: "light", label: "Leve" },
  { value: "medium", label: "Médio" },
  { value: "heavy", label: "Pesado" },
];

export function GameFormModal({ isOpen, game, onClose, onSaved }: GameFormModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [minPlayers, setMinPlayers] = useState(2);
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [playTimeMinutes, setPlayTimeMinutes] = useState(45);
  const [minAge, setMinAge] = useState(10);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Estratégia"]);
  const [availableCategories, setAvailableCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [complexity, setComplexity] = useState<ComplexityLevel>("medium");
  const [coverImage, setCoverImage] = useState("");
  const [coverMode, setCoverMode] = useState<"upload" | "url">("upload");

  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    categoriesService
      .list()
      .then((list) => {
        if (!active || list.length === 0) return;
        const names = list.map((c) => c.name);
        if (game?.categories) {
          for (const cat of game.categories) {
            if (!names.includes(cat)) names.push(cat);
          }
          names.sort((a, b) => a.localeCompare(b));
        }
        setAvailableCategories(names);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen, game]);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setNewCategoryName("");
    if (game) {
      setTitle(game.title);
      setDescription(game.description);
      setMinPlayers(game.min_players);
      setMaxPlayers(game.max_players);
      setPlayTimeMinutes(game.play_time_minutes);
      setMinAge(game.min_age);
      setSelectedCategories(game.categories.length > 0 ? game.categories : ["Estratégia"]);
      setComplexity(game.complexity);
      setCoverImage(game.cover_image ?? "");
      setCoverMode(game.cover_image?.startsWith("http") ? "url" : "upload");
    } else {
      setTitle("");
      setDescription("");
      setMinPlayers(2);
      setMaxPlayers(4);
      setPlayTimeMinutes(45);
      setMinAge(10);
      setSelectedCategories(["Estratégia"]);
      setComplexity("medium");
      setCoverImage("");
      setCoverMode("upload");
    }
  }, [isOpen, game]);

  if (!isOpen) return null;

  const toggleCategory = (catName: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((item) => item !== catName) : [...prev, catName]
    );
  };

  const handleQuickAddCategory = async () => {
    const cleaned = newCategoryName.trim();
    if (cleaned.length < 2) return;
    setError(null);
    setIsAddingCategory(true);
    try {
      const created = await categoriesService.create(cleaned);
      setAvailableCategories((prev) =>
        prev.includes(created.name)
          ? prev
          : [...prev, created.name].sort((a, b) => a.localeCompare(b))
      );
      setSelectedCategories((prev) =>
        prev.includes(created.name) ? prev : [...prev, created.name]
      );
      setNewCategoryName("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível criar categoria.");
    } finally {
      setIsAddingCategory(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsUploading(true);
    try {
      const uploadedUrl = await gamesService.uploadCover(file);
      setCoverImage(uploadedUrl);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Falha ao enviar imagem.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedCategories.length === 0) {
      setError("Selecione pelo menos uma categoria para o jogo.");
      return;
    }

    if (maxPlayers < minPlayers) {
      setError("O máximo de jogadores deve ser maior ou igual ao mínimo.");
      return;
    }

    const payload: BoardGamePayload = {
      title: title.trim(),
      description: description.trim(),
      min_players: minPlayers,
      max_players: maxPlayers,
      play_time_minutes: playTimeMinutes,
      min_age: minAge,
      categories: selectedCategories,
      complexity,
      cover_image: coverImage.trim() ? coverImage.trim() : null,
    };

    setIsSaving(true);
    try {
      if (game) {
        await gamesService.update(game.id, payload);
      } else {
        await gamesService.create(payload);
      }
      await onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao salvar jogo.");
    } finally {
      setIsSaving(false);
    }
  };

  const inputBase =
    "h-11 w-full rounded-2xl border border-slate-200 bg-surface-canvas/70 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700/80 dark:bg-surface-dark-canvas/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-surface-dark-subtle dark:focus:ring-sky-400/15";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-brand-950/45 backdrop-blur-sm animate-fade-in dark:bg-black/70 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-form-title"
    >
      <div
        className="animate-sheet-up flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-slate-200/80 bg-white shadow-float dark:border-slate-800 dark:bg-surface-dark-card sm:max-w-xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div>
            <h2 id="game-form-title" className="text-lg font-extrabold text-slate-900 dark:text-white">
              {game ? "Editar Jogo" : "Novo Jogo"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {game ? "Atualize as informações do jogo no catálogo" : "Preencha os detalhes do jogo"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-surface-dark-elevated dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="game-form" onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Título *
            </label>
            <input
              type="text"
              required
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Ticket to Ride"
              className={inputBase}
            />
          </div>

          {/* Complexity Segmented Control */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Complexidade *
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-200/80 bg-surface-subtle p-1 dark:border-slate-800 dark:bg-surface-dark-subtle">
              {COMPLEXITY_CHOICES.map((opt) => {
                const active = complexity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setComplexity(opt.value)}
                    className={`h-9 rounded-xl text-xs font-bold transition ${
                      active
                        ? "bg-white text-brand-700 shadow-soft dark:bg-surface-dark-elevated dark:text-sky-300 dark:shadow-none"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-surface-canvas/70 p-4 dark:border-slate-800 dark:bg-surface-dark-subtle/80">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Categorias *{" "}
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  ({selectedCategories.length}{" "}
                  {selectedCategories.length === 1 ? "selecionada" : "selecionadas"})
                </span>
              </label>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {availableCategories.map((cat) => {
                const selected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-semibold transition active:scale-95 ${
                      selected
                        ? "border-brand-500 bg-brand-600 text-white shadow-sm shadow-brand-600/20 dark:border-brand-400 dark:bg-brand-500"
                        : "border-slate-200/90 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700 dark:border-slate-700/80 dark:bg-surface-dark-card dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:text-sky-300"
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                maxLength={60}
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleQuickAddCategory();
                  }
                }}
                placeholder="Nova categoria rápida..."
                className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 dark:border-slate-700/80 dark:bg-surface-dark-card dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400/15"
              />
              <button
                type="button"
                disabled={isAddingCategory || newCategoryName.trim().length < 2}
                onClick={() => void handleQuickAddCategory()}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 disabled:opacity-40 dark:border-brand-500/40 dark:bg-brand-500/20 dark:text-sky-300 dark:hover:bg-brand-500/30"
              >
                {isAddingCategory ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Adicionar
              </button>
            </div>
          </div>

          {/* Numeric Specs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Mín. Jog.
              </label>
              <input
                type="number"
                required
                min={1}
                max={99}
                value={minPlayers}
                onChange={(e) => setMinPlayers(Number(e.target.value))}
                className={inputBase}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Máx. Jog.
              </label>
              <input
                type="number"
                required
                min={1}
                max={99}
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                className={inputBase}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tempo (min)
              </label>
              <input
                type="number"
                required
                min={1}
                max={1440}
                value={playTimeMinutes}
                onChange={(e) => setPlayTimeMinutes(Number(e.target.value))}
                className={inputBase}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Idade mín.
              </label>
              <input
                type="number"
                required
                min={1}
                max={99}
                value={minAge}
                onChange={(e) => setMinAge(Number(e.target.value))}
                className={inputBase}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Descrição
            </label>
            <textarea
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve resumo das regras ou temática do jogo..."
              className="w-full rounded-2xl border border-slate-200 bg-surface-canvas/70 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700/80 dark:bg-surface-dark-canvas/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-surface-dark-subtle dark:focus:ring-sky-400/15"
            />
          </div>

          {/* Cover Image */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-surface-canvas/70 p-4 dark:border-slate-800 dark:bg-surface-dark-subtle/80">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Imagem de Capa
              </span>
              <div className="inline-flex rounded-xl border border-slate-200/80 bg-white p-0.5 text-xs dark:border-slate-700/80 dark:bg-surface-dark-card">
                <button
                  type="button"
                  onClick={() => setCoverMode("upload")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
                    coverMode === "upload"
                      ? "bg-brand-600 text-white dark:bg-brand-500"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setCoverMode("url")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
                    coverMode === "url"
                      ? "bg-brand-600 text-white dark:bg-brand-500"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  URL
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-surface-dark-card">
                <GameCover
                  src={coverImage || null}
                  title={title || "Preview"}
                  className="h-full w-full"
                />
              </div>

              <div className="min-w-0 flex-1">
                {coverMode === "upload" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-brand-200 bg-white px-3.5 text-xs font-semibold text-brand-700 shadow-soft transition hover:bg-brand-50 dark:border-brand-500/40 dark:bg-surface-dark-card dark:text-sky-300 dark:shadow-none dark:hover:bg-surface-dark-elevated">
                      {isUploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>{isUploading ? "Enviando..." : "Escolher imagem"}</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        disabled={isUploading}
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                    {coverImage && (
                      <button
                        type="button"
                        onClick={() => setCoverImage("")}
                        className="inline-flex h-10 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remover
                      </button>
                    )}
                    <p className="w-full text-[11px] text-slate-400 dark:text-slate-500">
                      JPG, PNG ou WEBP até 5 MB.
                    </p>
                  </div>
                ) : (
                  <input
                    type="url"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://exemplo.com/capa.jpg"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15 dark:border-slate-700/80 dark:bg-surface-dark-card dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400/15"
                  />
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Sticky Footer Actions */}
        <div className="flex gap-2.5 border-t border-slate-100 bg-white px-5 py-4 pb-safe dark:border-slate-800 dark:bg-surface-dark-card sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700/80 dark:bg-surface-dark-subtle dark:text-slate-300 dark:hover:bg-surface-dark-elevated"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="game-form"
            disabled={isSaving || isUploading}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-400"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            {game ? "Salvar alterações" : "Cadastrar jogo"}
          </button>
        </div>
      </div>
    </div>
  );
}
