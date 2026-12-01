import type { Category } from "../types";
import { apiRequest } from "./api";

export const categoriesService = {
  list(): Promise<Category[]> {
    return apiRequest<Category[]>("/api/categories");
  },

  create(name: string): Promise<Category> {
    return apiRequest<Category>("/api/categories", {
      method: "POST",
      body: { name },
    });
  },

  remove(id: number): Promise<void> {
    return apiRequest<void>(`/api/categories/${id}`, {
      method: "DELETE",
    });
  },
};
