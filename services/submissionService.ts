import { apiClient } from "@/lib/axios";
import type { ApiResponse, PaginatedList, Submission } from "./types";

export interface SubmissionFilters {
  status?: string;
  journal_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CreateReviewPayload {
  recommendation: "accept" | "minor_revision" | "major_revision" | "reject";
  comments_to_author: string;
  confidential_notes?: string;
}

export const submissionService = {
  async getAll(params?: SubmissionFilters): Promise<PaginatedList<Submission>> {
    const { data } = await apiClient.get<ApiResponse<PaginatedList<Submission>>>("/submissions", { params });
    return data.data;
  },

  async get(id: number): Promise<Submission> {
    const { data } = await apiClient.get<ApiResponse<Submission>>(`/submissions/${id}`);
    return data.data;
  },

  async create(formData: FormData, onUploadProgress?: (percent: number) => void): Promise<Submission> {
    const { data } = await apiClient.post<ApiResponse<Submission>>("/submissions", formData, {
      timeout: 120000,
      onUploadProgress: (progressEvent) => {
        if (!onUploadProgress || !progressEvent.total) return;
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percent);
      },
    });
    return data.data;
  },

  async update(id: number, formData: FormData): Promise<Submission> {
    formData.append("_method", "PATCH");
    const { data } = await apiClient.post<ApiResponse<Submission>>(`/submissions/${id}`, formData);
    return data.data;
  },

  async status(id: number, status: string): Promise<Submission> {
    const { data } = await apiClient.patch<ApiResponse<Submission>>(`/submissions/${id}/status`, { status });
    return data.data;
  },

  async createReview(id: number, payload: CreateReviewPayload): Promise<unknown> {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/submissions/${id}/reviews`, payload);
    return data.data;
  },
};
