import { apiClient } from "@/lib/axios";
import type { ApiResponse, ConferenceData, ConferenceRegistration, NewsArticleItem } from "./types";

export interface ConferenceRegisterPayload {
  full_name: string;
  email: string;
  institution: string;
  country: string;
  participant_category: "student" | "academic" | "industry" | "online_participant";
  attendance_mode: "onsite" | "online";
  paper_code?: string;
  privacy_consent: boolean;
}

export const conferenceService = {
  async get(slug?: string): Promise<ConferenceData> {
    const path = slug ? `/conference/${slug}` : "/conference";
    const { data } = await apiClient.get<ApiResponse<ConferenceData>>(path);
    return data.data;
  },

  async getNews(): Promise<NewsArticleItem[]> {
    const { data } = await apiClient.get<ApiResponse<NewsArticleItem[]>>("/news");
    return data.data;
  },

  async getNewsArticle(slug: string): Promise<NewsArticleItem> {
    const { data } = await apiClient.get<ApiResponse<NewsArticleItem>>(`/news/${slug}`);
    return data.data;
  },

  async register(payload: ConferenceRegisterPayload, slug?: string): Promise<ConferenceRegistration> {
    const path = slug ? `/conference/${slug}/register` : "/conference/register";
    const { data } = await apiClient.post<ApiResponse<ConferenceRegistration>>(path, payload);
    return data.data;
  },
};
