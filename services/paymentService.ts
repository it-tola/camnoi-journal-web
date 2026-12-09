import { apiClient } from "@/lib/axios";
import type { ApiResponse, Payment } from "./types";

export const paymentService = {
  async submitReceipt(transactionId: string, receipt: File): Promise<Payment> {
    const formData = new FormData();
    formData.append("receipt", receipt);

    const { data } = await apiClient.post<ApiResponse<Payment>>(
      `/payments/${transactionId}/receipt`,
      formData
    );
    return data.data;
  },
};
