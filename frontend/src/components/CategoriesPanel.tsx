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
        className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Plus className="h-4 w-4 text-brand-500" />
          <span>Criar Categoria</span>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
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
            placeholder="Ex: Wargame, Corrida, Rolagem de Dados..."
            className="h-11 flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Criar categoria
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-slate-300">
          Categorias cadastradas ({categories.length})
        </h3>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
            Nenhuma categoria cadastrada.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-brand-500">
                    <Tag className="h-4 w-4" />
                  </div>
                  <span className="truncate text-sm font-medium text-white">{cat.name}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  aria-label={`Remover categoria ${cat.name}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10"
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
