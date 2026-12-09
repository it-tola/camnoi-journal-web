import { apiClient } from '@/lib/axios';
import type {
  AdminOverviewData,
  AdminPaymentItem,
  ApiResponse,
  ConferenceRegistration,
  NewsArticleItem,
  PaginatedList,
  Payment,
  Subscription,
  User,
} from './types';

export interface AdminUsersResponse extends PaginatedList<User> {
  kpis: {
    total_users: number;
    active_subscriptions: number;
  };
}

export interface AdminPaymentsResponse extends PaginatedList<AdminPaymentItem> {
  kpis: {
    total_paid_usd: number;
    paid_count: number;
    awaiting_verification_count: number;
    pending_count: number;
  };
}

export interface AdminRegistrationsResponse extends PaginatedList<ConferenceRegistration> {
  kpis: {
    total_registrations: number;
    paid_registrations: number;
    pending_registrations: number;
  };
}

export interface NewsPayload {
  conference_id?: number;
  title: string;
  category: string;
  summary: string;
  body: string[];
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: User['role'];
  department?: string;
  orcid?: string;
}

export const adminService = {
  async getOverview(): Promise<AdminOverviewData> {
    const { data } = await apiClient.get<ApiResponse<AdminOverviewData>>('/admin/overview');
    return data.data;
  },

  async getUsers(params?: { search?: string; role?: string; page?: number }): Promise<AdminUsersResponse> {
    const { data } = await apiClient.get<ApiResponse<AdminUsersResponse>>('/admin/users', { params });
    return data.data;
  },

  async createUser(payload: CreateUserPayload): Promise<User> {
    const { data } = await apiClient.post<ApiResponse<User>>('/admin/users', payload);
    return data.data;
  },

  async updateUser(id: number, payload: Partial<Pick<User, 'name' | 'role' | 'department' | 'orcid'>>): Promise<User> {
    const { data } = await apiClient.patch<ApiResponse<User>>(`/admin/users/${id}`, payload);
    return data.data;
  },

  async deleteUser(id: number): Promise<void> {
    await apiClient.delete(`/admin/users/${id}`);
  },

  async getPayments(params?: { status?: string; search?: string; page?: number }): Promise<AdminPaymentsResponse> {
    const { data } = await apiClient.get<ApiResponse<AdminPaymentsResponse>>('/admin/payments', { params });
    return data.data;
  },

  async updatePaymentStatus(id: number, status: Payment['status']): Promise<Payment> {
    const { data } = await apiClient.patch<ApiResponse<Payment>>(`/admin/payments/${id}/status`, { status });
    return data.data;
  },

  async getPaymentReceiptUrl(id: number): Promise<string> {
    const response = await apiClient.get<Blob>(`/admin/payments/${id}/receipt`, {
      responseType: 'blob',
    });
    return URL.createObjectURL(response.data);
  },

  async getSubscriptions(params?: {
    status?: string;
    plan?: string;
    page?: number;
  }): Promise<PaginatedList<Subscription>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedList<Subscription>>>('/admin/subscriptions', { params });
    return data.data;
  },

  async getRegistrations(params?: {
    category?: string;
    mode?: string;
    payment_status?: string;
    search?: string;
    page?: number;
  }): Promise<AdminRegistrationsResponse> {
    const { data } = await apiClient.get<ApiResponse<AdminRegistrationsResponse>>('/admin/conference/registrations', {
      params,
    });
    return data.data;
  },

  async createNews(payload: NewsPayload): Promise<NewsArticleItem> {
    const { data } = await apiClient.post<ApiResponse<NewsArticleItem>>('/admin/news', payload);
    return data.data;
  },

  async updateNews(id: number, payload: NewsPayload): Promise<NewsArticleItem> {
    const { data } = await apiClient.patch<ApiResponse<NewsArticleItem>>(`/admin/news/${id}`, payload);
    return data.data;
  },

  async deleteNews(id: number): Promise<void> {
    await apiClient.delete(`/admin/news/${id}`);
  },
};
