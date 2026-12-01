import { Loader2, Plus, Tag, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "../services/api";
import { categoriesService } from "../services/categoriesService";
import type { Category } from "../types";

export function CategoriesPanel() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await categoriesService.list();
      setCategories(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao carregar categorias.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await categoriesService.create(name.trim());
      setName("");
      await loadCategories();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao criar categoria.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (category: Category) => {
    setError(null);
    try {
      await categoriesService.remove(category.id);
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao remover categoria.");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="space-y-3.5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-sky-400">
            <Plus className="h-4 w-4" />
          </div>
          <span>Criar Categoria</span>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            minLength={2}
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Nome da nova categoria"
            placeholder="Ex: Wargame, Corrida, Rolagem de Dados..."
            className="h-11 w-full rounded-2xl border border-slate-200 bg-surface-canvas/70 px-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700/80 dark:bg-surface-dark-canvas/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-surface-dark-subtle dark:focus:ring-sky-400/15 sm:flex-1"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-400 sm:w-auto"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Criar categoria
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Categorias cadastradas ({categories.length})
          </h3>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-brand-600 dark:text-sky-400" />
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-brand-200 bg-white/80 p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-surface-dark-card/70 dark:text-slate-400">
            Nenhuma categoria cadastrada.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft dark:divide-slate-800/80 dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-brand-50/30 dark:hover:bg-surface-dark-elevated/50 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-sky-400">
                    <Tag className="h-4 w-4" />
                  </div>
                  <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {cat.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  aria-label={`Remover categoria ${cat.name}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 hover:text-rose-600 active:scale-95 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Remover</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
