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
  light: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  heavy: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};
