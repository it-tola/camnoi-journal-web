import { apiClient, clearAuthToken, setAuthToken } from "@/lib/axios";
import type { ApiResponse, AuthPayload, User } from "./types";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  institution_id?: number;
  department?: string;
  orcid?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthPayload> {
    const { data } = await apiClient.post<ApiResponse<AuthPayload>>("/auth/register", payload);
    setAuthToken(data.data.token);
    return data.data;
  },

  async login(payload: LoginPayload): Promise<AuthPayload> {
    const { data } = await apiClient.post<ApiResponse<AuthPayload>>("/auth/login", payload);
    setAuthToken(data.data.token);
    return data.data;
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<ApiResponse<User>>("/auth/me");
    return data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      clearAuthToken();
    }
  },
};
