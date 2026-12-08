"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, DollarSign, FileText, RefreshCw, X } from "lucide-react";
import { getApiErrorMessage } from "@/lib/axios";
import { adminService } from "@/services/adminService";
import { paymentService } from "@/services/paymentService";
import type { AdminPaymentItem } from "@/services/types";
import { DataTableToolbar } from "@/components/admin/DataTableToolbar";
import { KpiCard } from "@/components/admin/KpiCard";
import { RowActionsMenu } from "@/components/admin/RowActionsMenu";

export default function AdminPaymentsPage() {
  const [items, setItems] = useState<AdminPaymentItem[]>([]);
  const [kpis, setKpis] = useState({ total_paid_usd: 0, paid_count: 0, pending_count: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [invoiceItem, setInvoiceItem] = useState<AdminPaymentItem | null>(null);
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

  async function handleCheckBakong(item: AdminPaymentItem) {
    setFeedback(null);
    setError(null);
    try {
      const result = await paymentService.check(item.transaction_id);
      setFeedback(`Transaction ${item.bill_number} status: ${result.status.toUpperCase()}`);
      await loadPayments();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Payments &amp; Subscriptions</h1>
        <p className="text-base text-muted">Monitor Bakong KHQR transactions for 1-year plans and conference fees.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total Paid (USD)" value={`$${kpis.total_paid_usd.toFixed(2)}`} icon={DollarSign} />
        <KpiCard label="Confirmed Payments" value={kpis.paid_count} icon={CheckCircle2} />
        <KpiCard label="Pending KHQR" value={kpis.pending_count} icon={Clock} />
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
              label: "Status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { label: "Pending", value: "pending" },
                { label: "Paid", value: "paid" },
                { label: "Cancelled", value: "cancelled" },
              ],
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
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    Loading payments...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    No payment transactions found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3 font-mono text-base text-brand">{item.bill_number}</td>
                    <td className="px-4 py-3 text-ink">{item.payable_type}</td>
                    <td className="px-4 py-3 font-medium text-ink">
                      ${Number(item.amount).toFixed(2)} {item.currency}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 text-base uppercase text-ink">
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          {
                            label: "View Invoice",
                            icon: FileText,
                            onClick: () => setInvoiceItem(item),
                          },
                          {
                            label: "Check Bakong Status",
                            icon: RefreshCw,
                            onClick: () => void handleCheckBakong(item),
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
          <div className="w-full max-w-md rounded-md border border-line bg-white p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-semibold text-ink">Payment Invoice</h2>
              <button
                type="button"
                aria-label="Close invoice"
                onClick={() => setInvoiceItem(null)}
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
                <dd className="uppercase text-brand">{invoiceItem.status}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
