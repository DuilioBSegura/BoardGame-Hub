import { Loader2, Shield, Trash2, User as UserIcon, UserPlus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../contexts/AuthContext";
import { ApiError } from "../services/api";
import { usersService } from "../services/usersService";
import type { User, UserRole } from "../types";

export function UsersPanel() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await usersService.list();
      setUsers(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao carregar usuários.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await usersService.create({ username: username.trim(), password, role });
      setUsername("");
      setPassword("");
      setRole("user");
      await loadUsers();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao criar usuário.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (target: User) => {
    setError(null);
    try {
      await usersService.remove(target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao remover usuário.");
    }
  };

  const inputBase =
    "h-11 w-full rounded-2xl border border-slate-200 bg-surface-canvas/70 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700/80 dark:bg-surface-dark-canvas/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-surface-dark-subtle dark:focus:ring-sky-400/15";

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-sky-400">
            <UserPlus className="h-4 w-4" />
          </div>
          <span>Adicionar Usuário</span>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            minLength={3}
            maxLength={50}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nome de usuário"
            className={inputBase}
          />
          <input
            type="password"
            required
            minLength={6}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha (mín. 6 caracteres)"
            className={inputBase}
          />
          <select
            value={role}
            aria-label="Perfil de acesso"
            onChange={(e) => setRole(e.target.value as UserRole)}
            className={`${inputBase} py-0`}
          >
            <option value="user">user (Visualização)</option>
            <option value="admin">admin (Administrador)</option>
          </select>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-400 sm:w-auto"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Criar conta
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Contas cadastradas ({users.length})
        </h3>

        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-brand-600 dark:text-sky-400" />
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft dark:divide-slate-800/80 dark:border-slate-800 dark:bg-surface-dark-card dark:shadow-none">
            {users.map((item) => {
              const isSelf = item.id === currentUser?.id;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-brand-50/30 dark:hover:bg-surface-dark-elevated/50 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                        item.role === "admin"
                          ? "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-sky-400"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {item.role === "admin" ? (
                        <Shield className="h-4 w-4" />
                      ) : (
                        <UserIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {item.username}{" "}
                        {isSelf && (
                          <span className="text-xs font-medium text-brand-600 dark:text-sky-400">
                            (você)
                          </span>
                        )}
                      </p>
                      <span
                        className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          item.role === "admin"
                            ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-sky-300"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {item.role}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isSelf}
                    onClick={() => handleDelete(item)}
                    title={isSelf ? "Você não pode remover sua própria conta" : "Remover usuário"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Remover</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
