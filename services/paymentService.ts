import { apiClient } from "@/lib/axios";
import type { ApiResponse, Payment } from "./types";

export const paymentService = {
  async check(transactionId: string): Promise<Pick<Payment, "id" | "transaction_id" | "status">> {
    const { data } = await apiClient.get<ApiResponse<Pick<Payment, "id" | "transaction_id" | "status">>>(
      `/payments/${transactionId}/check`
    );
    return data.data;
  },
};
