'use client';

import { ShieldCheck, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useId } from 'react';
import type { Payment } from '@/services/types';
import { ReceiptUploadForm } from './ReceiptUploadForm';

interface QrCodeModelProps {
  payment: Payment;
  onClose: () => void;
  onReceiptSubmitted: (payment: Payment) => void;
}

const QrCodeModel = ({
  payment,
  onClose,
  onReceiptSubmitted,
}: QrCodeModelProps) => {
  const titleId = useId();
  const formattedAmount = payment.amount.toFixed(2);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        aria-labelledby={titleId}
        aria-modal="true"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-4xl overflow-y-auto rounded-md border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
        role="dialog"
      >
        <button
          aria-label="Close payment instructions"
          className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          onClick={onClose}
          type="button"
        >
          <X size={18} strokeWidth={2} />
        </button>

        <div className="grid gap-6 sm:grid-cols-[320px_minmax(0,1fr)] sm:items-start sm:gap-8">
          {/* Static ABA KHQR Image */}
          <div className="mx-auto w-full max-w-80 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <Image
              src="/assets/khqr/aba-khqr.jpg"
              alt="ABA KHQR Static Payment Code"
              width={640}
              height={860}
              priority
              className="h-auto w-full object-contain"
            />
          </div>

          {/* Payment Instructions & Receipt Submission Section */}
          <section className="flex min-w-0 flex-col py-1 sm:py-0">
            <h2 id={titleId} className="text-2xl font-bold leading-tight text-slate-800">
              How to make payment?
            </h2>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-slate-600">
              <span>
                Amount:{' '}
                <strong className="text-slate-900">
                  ${formattedAmount} {payment.currency}
                </strong>
              </span>
              <span className="font-mono">Bill: {payment.bill_number}</span>
            </div>

            <ol className="mt-4 list-inside list-decimal space-y-2 text-base leading-relaxed text-slate-700">
              <li>Open ABA Mobile or any Banking App that supports KHQR</li>
              <li>Scan the static KHQR code on the left</li>
              <li>
                Enter the exact amount:{' '}
                <strong className="text-slate-900">
                  ${formattedAmount} {payment.currency}
                </strong>
              </li>
              <li>Complete the transfer and save your receipt screenshot</li>
            </ol>

            <div className="mt-5">
              <ReceiptUploadForm
                transactionId={payment.transaction_id}
                status={payment.status}
                hasReceipt={payment.has_receipt}
                onSubmitted={onReceiptSubmitted}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-base text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-brand" aria-hidden />
                Manual admin verification after upload
              </span>
              <span className="font-medium text-slate-600">KHQR | Scan, Pay, Upload</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default QrCodeModel;
