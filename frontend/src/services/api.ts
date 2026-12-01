import type { TokenResponse } from "../types";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface AuthBridge {
  getAccessToken: () => string | null;
  setSession: (data: TokenResponse) => void;
  clearSession: () => void;
}

let authBridge: AuthBridge = {
  getAccessToken: () => null,
  setSession: () => {},
  clearSession: () => {},
};

let ongoingRefresh: Promise<string | null> | null = null;

export function registerAuthBridge(bridge: AuthBridge): void {
  authBridge = bridge;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data?.detail) && data.detail.length > 0) {
      return data.detail[0]?.msg || "Dados inválidos.";
    }
  } catch {
    // Fallback to HTTP status text
  }
  return `Erro na requisição (${response.status}).`;
}

export async function refreshAccessToken(): Promise<TokenResponse | null> {
  const response = await fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    return null;
  }

  return (await response.json()) as TokenResponse;
}

async function getRefreshedTokenShared(): Promise<string | null> {
  if (!ongoingRefresh) {
    ongoingRefresh = (async () => {
      try {
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
          authBridge.clearSession();
          return null;
        }
        authBridge.setSession(refreshed);
        return refreshed.access_token;
      } catch {
        authBridge.clearSession();
        return null;
      } finally {
        ongoingRefresh = null;
      }
    })();
  }
  return ongoingRefresh;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  skipAuthRefresh?: boolean;
  signal?: AbortSignal;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, skipAuthRefresh = false, signal } = options;

  const executeFetch = async (tokenOverride?: string | null): Promise<Response> => {
    const headers = new Headers();
    const token = tokenOverride !== undefined ? tokenOverride : authBridge.getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let requestBody: BodyInit | undefined;
    if (body instanceof FormData) {
      requestBody = body;
    } else if (body !== undefined) {
      headers.set("Content-Type", "application/json");
      requestBody = JSON.stringify(body);
    }

    return fetch(path, {
      method,
      headers,
      body: requestBody,
      credentials: "include",
      signal,
    });
  };

  let response = await executeFetch();

  if (response.status === 401 && !skipAuthRefresh) {
    const newToken = await getRefreshedTokenShared();
    if (newToken) {
      response = await executeFetch(newToken);
    }
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
