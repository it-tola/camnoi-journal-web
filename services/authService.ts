import { apiClient, clearAuthToken, setAuthToken } from '@/lib/axios';
import type { ApiResponse, AuthPayload, Institution, User } from './types';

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

export interface UpdateProfilePayload {
  name: string;
  institution_id?: number | null;
  department?: string;
  orcid?: string;
}

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthPayload> {
    const { data } = await apiClient.post<ApiResponse<AuthPayload>>('/auth/register', payload);
    setAuthToken(data.data.token);
    return data.data;
  },

  async login(payload: LoginPayload): Promise<AuthPayload> {
    const { data } = await apiClient.post<ApiResponse<AuthPayload>>('/auth/login', payload);
    setAuthToken(data.data.token);
    return data.data;
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      clearAuthToken();
    }
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const { data } = await apiClient.patch<ApiResponse<User>>('/auth/profile', payload);
    return data.data;
  },

  async updatePassword(payload: UpdatePasswordPayload): Promise<void> {
    await apiClient.patch('/auth/password', payload);
  },

  async getInstitutions(): Promise<Institution[]> {
    const { data } = await apiClient.get<ApiResponse<Institution[]>>('/institutions');
    return data.data;
  },
};
