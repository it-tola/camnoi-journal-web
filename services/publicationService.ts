import { apiClient } from "@/lib/axios";
import type { ApiResponse, Discipline, Journal, PaginatedPublications, PublicationItem } from "./types";

export interface PublicationFilters {
  category?: string;
  journal?: string;
  search?: string;
  sort?: "latest" | "popular";
  open_access?: boolean;
  page?: number;
  per_page?: number;
}

export const publicationService = {
  async getAll(params?: PublicationFilters): Promise<PaginatedPublications> {
    const { data } = await apiClient.get<ApiResponse<PaginatedPublications>>("/publications", { params });
    return data.data;
  },

  async get(slug: string): Promise<PublicationItem> {
    const { data } = await apiClient.get<ApiResponse<PublicationItem>>(`/publications/${slug}`);
    return data.data;
  },

  async getJournals(): Promise<Journal[]> {
    const { data } = await apiClient.get<ApiResponse<Journal[]>>("/journals");
    return data.data;
  },

  async getDisciplines(): Promise<Discipline[]> {
    const { data } = await apiClient.get<ApiResponse<Discipline[]>>("/disciplines");
    return data.data;
  },
};
