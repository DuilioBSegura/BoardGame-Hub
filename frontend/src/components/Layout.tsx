import { Dices, LayoutGrid, LogOut, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ThemeToggle } from "./ThemeToggle";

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

  const userInitial = user?.username?.trim().charAt(0).toUpperCase() || "U";
  const isCatalog = location.pathname === "/";
  const isAdminRoute = location.pathname === "/admin";

  return (
    <div className="min-h-[100dvh] bg-surface-canvas text-slate-900 transition-colors duration-200 flex flex-col dark:bg-surface-dark-canvas dark:text-slate-100">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/85 backdrop-blur-xl transition-colors duration-200 dark:border-slate-800/80 dark:bg-surface-dark-subtle/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2.5 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link to="/" className="group flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-sky-500 text-white shadow-sm shadow-brand-500/25 transition-transform duration-200 group-active:scale-95">
              <Dices className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                BoardGame<span className="text-brand-600 dark:text-sky-400">Hub</span>
              </span>
              <span className="hidden text-[11px] font-medium text-slate-400 dark:text-slate-400 sm:block -mt-0.5">
                Acervo pessoal de jogos
              </span>
            </div>
          </Link>

          {/* Desktop/Tablet Navigation */}
          {isAdmin && (
            <nav
              aria-label="Navegação principal"
              className="hidden md:flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-surface-subtle/80 p-1 dark:border-slate-800 dark:bg-surface-dark-canvas/80"
            >
              <Link
                to="/"
                className={`inline-flex h-9 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                  isCatalog
                    ? "bg-white text-brand-700 shadow-soft dark:bg-surface-dark-elevated dark:text-sky-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Catálogo</span>
              </Link>
              <Link
                to="/admin"
                className={`inline-flex h-9 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                  isAdminRoute
                    ? "bg-white text-brand-700 shadow-soft dark:bg-surface-dark-elevated dark:text-sky-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Settings className="h-4 w-4" />
                <span>Gerenciar</span>
              </Link>
            </nav>
          )}

          {/* User, Theme Toggle & Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {user && (
              <div
                title={`${user.username} (${user.role})`}
                className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-surface-canvas p-1 sm:pr-3 dark:border-slate-800 dark:bg-surface-dark-card"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/20 dark:text-sky-300">
                  {userInitial}
                </div>
                <div className="hidden sm:flex items-center gap-1.5 min-w-0">
                  <span className="max-w-[110px] truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {user.username}
                  </span>
                  {isAdmin && (
                    <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-600 ring-1 ring-inset ring-brand-200/80 dark:bg-brand-500/20 dark:text-sky-300 dark:ring-brand-400/30">
                      Admin
                    </span>
                  )}
                </div>
              </div>
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={handleLogout}
              title="Sair da conta"
              aria-label="Sair da conta"
              className="inline-flex h-9 w-9 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white text-xs font-semibold text-slate-600 shadow-soft transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95 dark:border-slate-700/80 dark:bg-surface-dark-card dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8 ${
          isAdmin ? "pb-24 md:pb-12" : "pb-10"
        }`}
      >
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (for Admins) */}
      {isAdmin && (
        <nav
          aria-label="Navegação inferior"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-xl shadow-[0_-6px_24px_-8px_rgba(15,43,91,0.1)] transition-colors duration-200 md:hidden pb-safe dark:border-slate-800/90 dark:bg-surface-dark-subtle/95 dark:shadow-[0_-6px_24px_-8px_rgba(0,0,0,0.5)]"
        >
          <div className="mx-auto grid max-w-md grid-cols-2 gap-2 px-4 pt-2">
            <Link
              to="/"
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-semibold transition active:scale-95 ${
                isCatalog
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-sky-300"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <LayoutGrid
                className={`h-5 w-5 ${
                  isCatalog
                    ? "text-brand-600 dark:text-sky-400"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              />
              <span>Catálogo</span>
            </Link>

            <Link
              to="/admin"
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-semibold transition active:scale-95 ${
                isAdminRoute
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-sky-300"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Settings
                className={`h-5 w-5 ${
                  isAdminRoute
                    ? "text-brand-600 dark:text-sky-400"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              />
              <span>Gerenciar</span>
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}
