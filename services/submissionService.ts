import { apiClient } from "@/lib/axios";
import type { ApiResponse, Submission } from "./types";

export interface CreateReviewPayload {
  recommendation: "accept" | "minor_revision" | "major_revision" | "reject";
  comments_to_author: string;
  confidential_notes?: string;
}

export const submissionService = {
  async getAll(page = 1): Promise<Submission[]> {
    const { data } = await apiClient.get<ApiResponse<Submission[]>>("/submissions", { params: { page } });
    return data.data;
  },

  async get(id: number): Promise<Submission> {
    const { data } = await apiClient.get<ApiResponse<Submission>>(`/submissions/${id}`);
    return data.data;
  },

  async create(formData: FormData): Promise<Submission> {
    const { data } = await apiClient.post<ApiResponse<Submission>>("/submissions", formData);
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
