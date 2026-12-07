"use client";

import { useState } from "react";
import { CheckCircle2, QrCode, RefreshCw } from "lucide-react";
import { getApiErrorMessage } from "@/lib/axios";
import { paymentService } from "@/services/paymentService";
import type { Payment } from "@/services/types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface BakongPaymentBoxProps {
  payment: Payment;
  onPaid?: () => Promise<void> | void;
}

export function BakongPaymentBox({ payment, onPaid }: BakongPaymentBoxProps) {
  const [status, setStatus] = useState<Payment["status"]>(payment.status);
  const [isChecking, setIsChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleCheckStatus() {
    setIsChecking(true);
    setMessage(null);
    try {
      const result = await paymentService.check(payment.transaction_id);
      setStatus(result.status);
      if (result.status === "paid") {
        setMessage("Payment confirmed!");
        await onPaid?.();
      } else {
        setMessage("Payment is still pending. Please scan the KHQR in your Bakong app and try again.");
      }
    } catch (error) {
      setMessage(getApiErrorMessage(error));
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="mt-4 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <QrCode className="size-5 text-brand" aria-hidden />
          <span>Bakong KHQR Payment</span>
        </div>
        <Badge tone={status === "paid" ? "brand" : "neutral"}>{status.toUpperCase()}</Badge>
      </div>

      <dl className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
        <div>
          <dt className="font-medium text-ink">Bill Number</dt>
          <dd>{payment.bill_number}</dd>
        </div>
        <div>
          <dt className="font-medium text-ink">Amount</dt>
          <dd>${payment.amount.toFixed(2)} {payment.currency}</dd>
        </div>
      </dl>

      {payment.qr_string && status !== "paid" && (
        <div className="mt-3 rounded border border-line bg-white p-3">
          <p className="mb-1 text-xs font-medium text-muted">KHQR Payload</p>
          <code className="block break-all text-xs text-ink">{payment.qr_string}</code>
        </div>
      )}

      {message && (
        <p className={`mt-3 flex items-center gap-2 text-sm ${status === "paid" ? "text-emerald-700" : "text-muted"}`}>
          {status === "paid" && <CheckCircle2 className="size-4 shrink-0" aria-hidden />}
          {message}
        </p>
      )}

      {status !== "paid" && (
        <div className="mt-4">
          <Button type="button" variant="outline" disabled={isChecking} onClick={() => void handleCheckStatus()}>
            <RefreshCw className={`size-4 ${isChecking ? "animate-spin" : ""}`} aria-hidden />
            {isChecking ? "Checking Bakong..." : "Check Payment Status"}
          </Button>
        </div>
      )}
    </div>
  );
}
