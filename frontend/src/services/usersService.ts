import type { User, UserCreatePayload } from "../types";
import { apiRequest } from "./api";

export const usersService = {
  list(): Promise<User[]> {
    return apiRequest<User[]>("/api/users");
  },

  create(payload: UserCreatePayload): Promise<User> {
    return apiRequest<User>("/api/users", {
      method: "POST",
      body: payload,
    });
  },

  remove(id: number): Promise<void> {
    return apiRequest<void>(`/api/users/${id}`, {
      method: "DELETE",
    });
  },
};
