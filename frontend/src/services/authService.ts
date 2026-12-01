import type { TokenResponse, User } from "../types";
import { apiRequest } from "./api";

export const authService = {
  login(username: string, password: string): Promise<TokenResponse> {
    return apiRequest<TokenResponse>("/api/auth/login", {
      method: "POST",
      body: { username, password },
      skipAuthRefresh: true,
    });
  },

  logout(): Promise<void> {
    return apiRequest<void>("/api/auth/logout", {
      method: "POST",
      skipAuthRefresh: true,
    });
  },

  me(): Promise<User> {
    return apiRequest<User>("/api/auth/me");
  },
};
