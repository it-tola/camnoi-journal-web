import { apiClient } from "@/lib/axios";
import type { ApiResponse, Subscription, SubscriptionPlanItem } from "./types";

export interface CreateSubscriptionPayload {
  plan: "basic" | "professional" | "institutional";
  institution_id?: number;
}

export const subscriptionService = {
  async getPlans(): Promise<SubscriptionPlanItem[]> {
    const { data } = await apiClient.get<ApiResponse<SubscriptionPlanItem[]>>("/subscription-plans");
    return data.data;
  },

  async getAll(): Promise<Subscription[]> {
    const { data } = await apiClient.get<ApiResponse<Subscription[]>>("/subscriptions");
    return data.data;
  },

  async create(payload: CreateSubscriptionPayload): Promise<Subscription> {
    const { data } = await apiClient.post<ApiResponse<Subscription>>("/subscriptions", payload);
    return data.data;
  },
};
