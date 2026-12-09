'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, QrCode } from 'lucide-react';
import type { Payment } from '@/services/types';
import QrCodeModel from '@/components/features/khqr/QrCodeModel';
import { ReceiptUploadForm } from '@/components/features/khqr/ReceiptUploadForm';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface BakongPaymentBoxProps {
  payment: Payment;
  onSubmitted?: (payment: Payment) => Promise<void> | void;
}

function formatStatusLabel(status: Payment['status']): string {
  return status.replace(/_/g, ' ').toUpperCase();
}

export function BakongPaymentBox({ payment: initialPayment, onSubmitted }: BakongPaymentBoxProps) {
  const [payment, setPayment] = useState<Payment>(initialPayment);
  const [isQrModalOpen, setIsQrModalOpen] = useState(() => initialPayment.status === 'pending');

  async function handleReceiptSubmitted(updated: Payment) {
    setPayment(updated);
    setIsQrModalOpen(false);
    await onSubmitted?.(updated);
  }

  const isPaid = payment.status === 'paid';
  const isAwaiting = payment.status === 'awaiting_verification';

  return (
    <div className="mt-4 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <QrCode className="size-5 text-brand" aria-hidden />
          <span>ABA KHQR Payment</span>
        </div>
        <Badge tone={isPaid ? 'brand' : 'neutral'}>{formatStatusLabel(payment.status)}</Badge>
      </div>

      <dl className="mt-3 grid gap-2 text-base text-muted sm:grid-cols-2">
        <div>
          <dt className="font-medium text-ink">Bill Number</dt>
          <dd className="font-mono">{payment.bill_number}</dd>
        </div>
        <div>
          <dt className="font-medium text-ink">Amount</dt>
          <dd>
            ${payment.amount.toFixed(2)} {payment.currency}
          </dd>
        </div>
      </dl>

      {isPaid && (
        <p className="mt-3 flex items-center gap-2 text-base text-emerald-700">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          Payment verified and confirmed.
        </p>
      )}

      {isAwaiting && (
        <p className="mt-3 flex items-center gap-2 text-base text-amber-700">
          <Clock className="size-4 shrink-0" aria-hidden />
          Receipt submitted. Your payment is awaiting manual admin verification.
        </p>
      )}

      {payment.status === 'failed' && (
        <p className="mt-3 text-base text-red-700">
          Your previous receipt could not be verified. Please upload a valid payment receipt.
        </p>
      )}

      {!isPaid && payment.status !== 'cancelled' && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={() => setIsQrModalOpen(true)}>
              <QrCode className="size-4" aria-hidden />
              {isAwaiting ? 'View QR & Replace Receipt' : 'Show KHQR Code'}
            </Button>
          </div>

          <ReceiptUploadForm
            transactionId={payment.transaction_id}
            status={payment.status}
            hasReceipt={payment.has_receipt}
            onSubmitted={(updated) => void handleReceiptSubmitted(updated)}
          />
        </div>
      )}

      {isQrModalOpen && !isPaid && payment.status !== 'cancelled' && (
        <QrCodeModel
          payment={payment}
          onClose={() => setIsQrModalOpen(false)}
          onReceiptSubmitted={(updated) => void handleReceiptSubmitted(updated)}
        />
      )}
    </div>
  );
}
