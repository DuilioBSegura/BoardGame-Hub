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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-form-title"
    >
      <div
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 id="game-form-title" className="text-lg font-bold text-white">
            {game ? "Editar Jogo" : "Novo Jogo"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">Título *</label>
              <input
                type="text"
                required
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Ticket to Ride"
                className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Complexidade *
              </label>
              <select
                value={complexity}
                onChange={(e) => setComplexity(e.target.value as ComplexityLevel)}
                className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
              >
                <option value="light">Leve</option>
                <option value="medium">Médio</option>
                <option value="heavy">Pesado</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-slate-300">
                Categorias * ({selectedCategories.length}{" "}
                {selectedCategories.length === 1 ? "selecionada" : "selecionadas"})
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
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      selected
                        ? "border-brand-500 bg-brand-500/20 text-brand-100"
                        : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5 text-brand-500" />}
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
                className="h-9 flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={isAddingCategory || newCategoryName.trim().length < 2}
                onClick={() => void handleQuickAddCategory()}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-40"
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Mín. Jog.</label>
              <input
                type="number"
                required
                min={1}
                max={99}
                value={minPlayers}
                onChange={(e) => setMinPlayers(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Máx. Jog.</label>
              <input
                type="number"
                required
                min={1}
                max={99}
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Tempo (min)</label>
              <input
                type="number"
                required
                min={1}
                max={1440}
                value={playTimeMinutes}
                onChange={(e) => setPlayTimeMinutes(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Idade mín.</label>
              <input
                type="number"
                required
                min={1}
                max={99}
                value={minAge}
                onChange={(e) => setMinAge(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Descrição</label>
            <textarea
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve resumo das regras ou temática do jogo..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">Imagem de Capa</span>
              <div className="inline-flex rounded-lg bg-slate-900 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCoverMode("upload")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
                    coverMode === "upload" ? "bg-slate-800 text-white" : "text-slate-400"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setCoverMode("url")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
                    coverMode === "url" ? "bg-slate-800 text-white" : "text-slate-400"
                  }`}
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  URL
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-800">
                <GameCover
                  src={coverImage || null}
                  title={title || "Preview"}
                  className="h-full w-full"
                />
              </div>

              <div className="flex-1 min-w-0">
                {coverMode === "upload" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-medium text-slate-200 hover:bg-slate-800">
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
                        className="inline-flex h-10 items-center gap-1 rounded-xl px-2.5 text-xs text-rose-300 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remover
                      </button>
                    )}
                    <p className="w-full text-[11px] text-slate-500">JPG, PNG ou WEBP até 5 MB.</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <input
                      type="url"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="https://exemplo.com/capa.jpg"
                      className="h-10 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 flex-1 rounded-xl border border-slate-800 bg-slate-950 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {game ? "Salvar alterações" : "Cadastrar jogo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
