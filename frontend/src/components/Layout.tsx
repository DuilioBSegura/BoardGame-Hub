import { Dices, LayoutGrid, LogOut, Settings } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../contexts/AuthContext";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-[100dvh] bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      {/* Header Mobile First (< lg) */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500 ring-1 ring-brand-500/30">
              <Dices className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-base font-bold tracking-tight text-white">
                BoardGameHub
              </span>
              <span className="hidden text-[11px] text-slate-400 sm:block">
                Acervo pessoal de jogos
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            {isAdmin && (
              <>
                <Link
                  to="/"
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition ${
                    location.pathname === "/"
                      ? "bg-slate-800 text-white"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">Catálogo</span>
                </Link>
                <Link
                  to="/admin"
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition ${
                    location.pathname === "/admin"
                      ? "bg-brand-600 text-white"
                      : "bg-slate-900 text-slate-200 ring-1 ring-slate-800 hover:bg-slate-800"
                  }`}
                >
                  <Settings className="h-4 w-4" />
                  <span>Gerenciar</span>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={handleLogout}
              title="Sair"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Sidebar Desktop & Laptop (lg+) */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-[100dvh] lg:flex-col lg:gap-4 lg:overflow-y-auto lg:border-r lg:border-slate-800/90 lg:bg-slate-900/90 lg:p-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3 space-y-1.5">
          <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navegação
          </p>
          <Link
            to="/"
            className={`flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition ${
              location.pathname === "/"
                ? "bg-slate-800 text-white"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-4 w-4 text-brand-500" />
            <span>Catálogo de Jogos</span>
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className={`flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition ${
                location.pathname === "/admin"
                  ? "bg-brand-600 text-white"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Gerenciar Acervo</span>
            </Link>
          )}
        </div>

        <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user?.username}</p>
              <p className="text-[11px] text-slate-400">Sessão ativa</p>
            </div>
            <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-200">
              {user?.role}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 text-sm font-medium text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="hidden lg:flex lg:justify-center lg:px-8 lg:pt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/95 px-10 py-3 shadow-lg transition hover:border-slate-700"
          >
            <Dices className="h-6 w-6 text-brand-500" />
            <span className="text-xl font-bold tracking-tight text-white">BoardGameHub</span>
          </Link>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
