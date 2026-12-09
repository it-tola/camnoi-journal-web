'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { CheckCircle2, ImagePlus, Trash2, Upload } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/axios';
import { paymentService } from '@/services/paymentService';
import type { Payment } from '@/services/types';
import { Button } from '@/components/ui/Button';

const MAX_RECEIPT_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ReceiptUploadFormProps {
  transactionId: string;
  status: Payment['status'];
  hasReceipt?: boolean;
  onSubmitted: (payment: Payment) => void;
}

/**
 * Reusable receipt upload, preview, and submission form for manual payment verification.
 */
export function ReceiptUploadForm({
  transactionId,
  status,
  hasReceipt = false,
  onSubmitted,
}: ReceiptUploadFormProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function clearSelection() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSuccessMessage(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setError('Please select a valid image file (JPG, PNG, or WEBP).');
      clearSelection();
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE_BYTES) {
      setError('Receipt image must be smaller than 5 MB.');
      clearSelection();
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit() {
    if (!selectedFile) {
      setError('Please choose a payment receipt image first.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await paymentService.submitReceipt(transactionId, selectedFile);
      clearSelection();
      setSuccessMessage('Receipt submitted! Your payment is now awaiting admin verification.');
      onSubmitted(updated);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status === 'paid' || status === 'cancelled') {
    return null;
  }

  return (
    <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-base font-semibold text-slate-700">
          Upload Payment Receipt
        </label>
        {(status === 'awaiting_verification' || hasReceipt) && !selectedFile && (
          <span className="inline-flex items-center gap-1.5 text-base font-medium text-amber-700">
            <CheckCircle2 className="size-4" aria-hidden />
            Receipt uploaded
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleFileChange}
        className="sr-only"
      />

      {!previewUrl ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-slate-300 bg-white px-4 py-5 text-center transition-colors hover:border-brand hover:bg-slate-50"
        >
          <ImagePlus className="size-7 text-slate-400" aria-hidden />
          <span className="text-base font-medium text-slate-700">
            {hasReceipt ? 'Replace receipt image' : 'Click to select receipt screenshot'}
          </span>
          <span className="text-base text-slate-500">JPG, PNG or WEBP up to 5 MB</span>
        </button>
      ) : (
        <div className="space-y-2.5">
          <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Payment receipt preview"
              className="mx-auto max-h-64 w-full object-contain"
            />
            <button
              type="button"
              onClick={clearSelection}
              aria-label="Remove selected receipt"
              className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-slate-700 shadow-sm hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
          <p className="truncate text-base text-slate-500">Selected: {selectedFile?.name}</p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-base font-medium text-red-600">
          {error}
        </p>
      )}

      {successMessage && (
        <p role="status" className="flex items-start gap-2 text-base font-medium text-emerald-700">
          <CheckCircle2 className="mt-1 size-4 shrink-0" aria-hidden />
          <span>{successMessage}</span>
        </p>
      )}

      {selectedFile && (
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() => void handleSubmit()}
          className="w-full"
        >
          <Upload className="size-4" aria-hidden />
          {isSubmitting ? 'Submitting Receipt...' : 'Submit Receipt for Verification'}
        </Button>
      )}
    </div>
  );
}
