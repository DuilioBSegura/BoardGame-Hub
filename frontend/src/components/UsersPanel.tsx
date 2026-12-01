import { Loader2, Shield, Trash2, UserPlus, User as UserIcon } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <UserPlus className="h-4 w-4 text-brand-500" />
          <span>Adicionar Usuário</span>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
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
            className="h-11 rounded-xl border border-slate-800 bg-slate-950 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha (mín. 6 caracteres)"
            className="h-11 rounded-xl border border-slate-800 bg-slate-950 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-11 rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-white focus:border-brand-500 focus:outline-none"
          >
            <option value="user">user (Visualização)</option>
            <option value="admin">admin (Administrador)</option>
          </select>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Criar conta
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-slate-300">Contas cadastradas</h3>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
            {users.map((item) => {
              const isSelf = item.id === currentUser?.id;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
                      {item.role === "admin" ? (
                        <Shield className="h-4 w-4 text-brand-500" />
                      ) : (
                        <UserIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.username}{" "}
                        {isSelf && <span className="text-xs text-slate-400">(você)</span>}
                      </p>
                      <p className="text-xs text-slate-400 uppercase tracking-wider">{item.role}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isSelf}
                    onClick={() => handleDelete(item)}
                    title={isSelf ? "Você não pode remover sua própria conta" : "Remover usuário"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-30"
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
