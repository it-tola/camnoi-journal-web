'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, CheckCircle2, ChevronDown, Clock, DollarSign, Eye, FileText, X, ZoomIn } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/axios';
import { adminService } from '@/services/adminService';
import type { AdminPaymentItem, Payment } from '@/services/types';
import { DataTableToolbar } from '@/components/admin/DataTableToolbar';
import { KpiCard } from '@/components/admin/KpiCard';
import { RowActionsMenu } from '@/components/admin/RowActionsMenu';
import { Button } from '@/components/ui/Button';
import { ImageLightBox } from '@/components/ui/ImageLightBox';
import { formatCurrency, formatRelativeDate } from '@/utils';

const PAYMENT_STATUS_OPTIONS: { value: Payment['status']; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'awaiting_verification', label: 'Awaiting Verification' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'expired', label: 'Expired' },
];

interface StatusDropDownProps {
  item: AdminPaymentItem;
  onSelectStatus: (item: AdminPaymentItem, status: Payment['status']) => Promise<void>;
}

function StatusDropdownCell({ item, onSelectStatus }: StatusDropDownProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  function toggleMenu() {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const estimatedHeight = PAYMENT_STATUS_OPTIONS.length * 40 + 12;
    const fitsBelow = rect.bottom + 4 + estimatedHeight <= window.innerHeight;
    setCoords({
      top: fitsBelow ? rect.bottom + 4 : Math.max(8, rect.top - estimatedHeight - 4),
      left: rect.left,
    });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleScrollOrResize = () => setOpen(false);
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open]);

  async function handleChoose(status: Payment['status']) {
    setOpen(false);
    if (status === item.status) return;
    setIsUpdating(true);
    try {
      await onSelectStatus(item, status);
    } finally {
      setIsUpdating(false);
    }
  }

  const badgeTone =
    item.status === 'paid'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : item.status === 'awaiting_verification'
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : item.status === 'cancelled' || item.status === 'failed'
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-line bg-surface text-ink';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={isUpdating}
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-base font-medium uppercase transition-colors hover:border-brand disabled:opacity-60 ${badgeTone}`}
      >
        <span>{isUpdating ? 'Updating...' : item.status.replace(/_/g, ' ')}</span>
        <ChevronDown className="size-4" aria-hidden />
      </button>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="menu"
            onMouseDown={(e) => e.stopPropagation()}
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
            className="fixed z-50 w-44 rounded-md border border-line bg-white py-1 shadow-sm"
          >
            {PAYMENT_STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="menuitem"
                onClick={() => void handleChoose(option.value)}
                className="flex w-full items-center justify-between px-3.5 py-2 text-left text-base text-ink transition-colors hover:bg-surface"
              >
                <span>{option.label}</span>
                {item.status === option.value && <Check className="size-4 text-brand" aria-hidden />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

export default function AdminPaymentsPage() {
  const [items, setItems] = useState<AdminPaymentItem[]>([]);
  const [kpis, setKpis] = useState({
    total_paid_usd: 0,
    paid_count: 0,
    awaiting_verification_count: 0,
    pending_count: 0,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [invoiceItem, setInvoiceItem] = useState<AdminPaymentItem | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getPayments({
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setItems(res.items);
      setKpis(res.kpis);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPayments();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadPayments]);

  const closeInvoiceModal = useCallback(() => {
    setInvoiceItem(null);
    setReceiptUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setReceiptError(null);
    setReceiptLoading(false);
    setIsLightboxOpen(false);
  }, []);

  const openInvoiceModal = useCallback(async (item: AdminPaymentItem) => {
    setInvoiceItem(item);
    setReceiptUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setReceiptError(null);

    if (!item.has_receipt) {
      setReceiptLoading(false);
      return;
    }

    setReceiptLoading(true);
    try {
      const url = await adminService.getPaymentReceiptUrl(item.id);
      setReceiptUrl(url);
    } catch (err) {
      setReceiptError(getApiErrorMessage(err));
    } finally {
      setReceiptLoading(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (receiptUrl) URL.revokeObjectURL(receiptUrl);
    };
  }, [receiptUrl]);

  async function handleUpdateStatus(item: AdminPaymentItem, status: Payment['status']) {
    setFeedback(null);
    setError(null);
    setIsVerifying(true);
    try {
      const updated = await adminService.updatePaymentStatus(item.id, status);
      setFeedback(`Updated ${item.bill_number} status to ${status.replace(/_/g, ' ').toUpperCase()}.`);
      if (invoiceItem?.id === item.id) {
        setInvoiceItem({ ...item, ...updated });
      }
      await loadPayments();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Payments &amp; Subscriptions</h1>
        <p className="text-base text-muted">
          Review static KHQR payment receipts and verify Researcher/Institutional plans and conference fees.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total Paid (USD)" value={`$${kpis.total_paid_usd.toFixed(2)}`} icon={DollarSign} />
        <KpiCard label="Confirmed Payments" value={kpis.paid_count} icon={CheckCircle2} />
        <KpiCard label="Awaiting Verification" value={kpis.awaiting_verification_count} icon={Clock} />
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-emerald-800">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">{error}</div>
      )}

      <div className="overflow-hidden rounded-md border border-line bg-white">
        <DataTableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search bill number or transaction ID..."
          filters={[
            {
              label: 'Status',
              value: statusFilter,
              onChange: setStatusFilter,
              options: PAYMENT_STATUS_OPTIONS,
            },
          ]}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="border-b border-line bg-surface text-base uppercase text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Bill #</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Receipt</th>
                <th className="px-4 py-3 font-medium">Paid At</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line *:even:bg-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-muted">
                    Loading payments...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-muted">
                    No payment transactions found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3 font-mono text-base text-brand">{item.bill_number}</td>
                    <td className="px-4 py-3 text-ink">{item.payable_type}</td>
                    <td className="px-4 py-3 font-medium text-ink">{formatCurrency(item.amount)}</td>
                    <td className="px-4 py-3">
                      <StatusDropdownCell item={item} onSelectStatus={handleUpdateStatus} />
                    </td>
                    <td className="px-4 py-3">
                      {item.has_receipt ? (
                        <button
                          type="button"
                          onClick={() => void openInvoiceModal(item)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-3 py-1 text-base font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                        >
                          <Eye className="size-4" aria-hidden />
                          Inspect Receipt
                        </button>
                      ) : (
                        <span className="text-base text-muted">No receipt</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink">{formatRelativeDate(item.paid_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          {
                            label: 'Review & Invoice',
                            icon: FileText,
                            onClick: () => void openInvoiceModal(item),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {invoiceItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-md border border-line bg-white p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-semibold text-ink">Payment Review &amp; Invoice</h2>
              <button
                type="button"
                aria-label="Close invoice"
                onClick={closeInvoiceModal}
                className="rounded-md p-1 text-muted hover:bg-surface"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <dl className="mt-4 space-y-2 text-base">
              <div className="flex justify-between">
                <dt className="text-muted">Bill Number</dt>
                <dd className="font-mono text-ink">{invoiceItem.bill_number}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Transaction ID</dt>
                <dd className="font-mono text-base text-ink">{invoiceItem.transaction_id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Payable</dt>
                <dd className="text-ink">
                  {invoiceItem.payable_type} #{invoiceItem.payable_id}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Amount</dt>
                <dd className="font-semibold text-ink">
                  ${Number(invoiceItem.amount).toFixed(2)} {invoiceItem.currency}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Status</dt>
                <dd className="uppercase text-brand">{invoiceItem.status.replace(/_/g, ' ')}</dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-line pt-4">
              <h3 className="text-base font-semibold text-ink">Submitted Receipt</h3>
              {!invoiceItem.has_receipt ? (
                <p className="mt-2 text-base text-muted">No receipt has been uploaded for this payment yet.</p>
              ) : receiptLoading ? (
                <p className="mt-2 text-base text-muted">Loading receipt image...</p>
              ) : receiptError ? (
                <p className="mt-2 text-base text-red-600">{receiptError}</p>
              ) : receiptUrl ? (
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="group relative mt-2 block w-full overflow-hidden rounded-md border border-line bg-surface"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={receiptUrl}
                    alt={`Receipt for ${invoiceItem.bill_number}`}
                    className="mx-auto max-h-80 w-full object-contain"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-md bg-slate-900/75 px-3 py-1.5 text-base font-medium text-white transition-opacity group-hover:bg-slate-900">
                    <ZoomIn className="size-4" aria-hidden />
                    Click to zoom
                  </span>
                </button>
              ) : null}
            </div>

            {invoiceItem.status !== 'paid' && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  disabled={isVerifying}
                  onClick={() => void handleUpdateStatus(invoiceItem, 'paid')}
                >
                  Approve (Mark Paid)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isVerifying}
                  onClick={() => void handleUpdateStatus(invoiceItem, 'failed')}
                >
                  Reject
                </Button>
                {invoiceItem.status !== 'pending' && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isVerifying}
                    onClick={() => void handleUpdateStatus(invoiceItem, 'pending')}
                  >
                    Keep Pending
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {isLightboxOpen && receiptUrl && invoiceItem && (
        <ImageLightBox
          src={receiptUrl}
          alt={`Payment receipt for ${invoiceItem.bill_number}`}
          title={`Receipt — ${invoiceItem.bill_number} ($${Number(invoiceItem.amount).toFixed(2)} ${invoiceItem.currency})`}
          onClose={() => setIsLightboxOpen(false)}
        />
      )}
    </div>
  );
}
