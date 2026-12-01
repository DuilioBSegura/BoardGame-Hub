export type UserRole = "admin" | "user";

export type ComplexityLevel = "light" | "medium" | "heavy";

export interface User {
  id: number;
  username: string;
  role: UserRole;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface BoardGame {
  id: number;
  title: string;
  description: string;
  min_players: number;
  max_players: number;
  play_time_minutes: number;
  min_age: number;
  categories: string[];
  complexity: ComplexityLevel;
  cover_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface BoardGamePayload {
  title: string;
  description: string;
  min_players: number;
  max_players: number;
  play_time_minutes: number;
  min_age: number;
  categories: string[];
  complexity: ComplexityLevel;
  cover_image: string | null;
}

export interface GameFiltersState {
  search: string;
  players: string;
  max_time: string;
  complexity: string;
  category: string;
}

export interface UserCreatePayload {
  username: string;
  password: string;
  role: UserRole;
}

export interface Category {
  id: number;
  name: string;
  created_at: string;
}

export const COMPLEXITY_LABELS: Record<ComplexityLevel, string> = {
  light: "Leve",
  medium: "Médio",
  heavy: "Pesado",
};

export const COMPLEXITY_BADGE_STYLES: Record<ComplexityLevel, string> = {
  light:
    "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30",
  medium:
    "bg-brand-50 text-brand-700 border-brand-200/80 dark:bg-brand-500/20 dark:text-brand-300 dark:border-brand-400/30",
  heavy:
    "bg-indigo-50 text-indigo-800 border-indigo-200/80 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-400/30",
};
