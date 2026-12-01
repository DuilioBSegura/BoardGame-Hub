import type { BoardGame, BoardGamePayload, GameFiltersState } from "../types";
import { apiRequest } from "./api";

export const gamesService = {
  list(filters?: Partial<GameFiltersState>, signal?: AbortSignal): Promise<BoardGame[]> {
    const params = new URLSearchParams();
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.players) params.set("players", filters.players);
    if (filters?.max_time) params.set("max_time", filters.max_time);
    if (filters?.complexity) params.set("complexity", filters.complexity);
    if (filters?.category) params.set("category", filters.category);

    const qs = params.toString();
    return apiRequest<BoardGame[]>(`/api/games${qs ? `?${qs}` : ""}`, { signal });
  },

  categories(): Promise<string[]> {
    return apiRequest<string[]>("/api/games/categories");
  },

  create(payload: BoardGamePayload): Promise<BoardGame> {
    return apiRequest<BoardGame>("/api/games", {
      method: "POST",
      body: payload,
    });
  },

  update(id: number, payload: BoardGamePayload): Promise<BoardGame> {
    return apiRequest<BoardGame>(`/api/games/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  remove(id: number): Promise<void> {
    return apiRequest<void>(`/api/games/${id}`, {
      method: "DELETE",
    });
  },

  async uploadCover(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const data = await apiRequest<{ cover_url: string }>("/api/games/upload-cover", {
      method: "POST",
      body: formData,
    });
    return data.cover_url;
  },
};
