'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, FileText, MailCheck, MessageSquarePlus } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/axios';
import { submissionService } from '@/services/submissionService';
import type { Submission } from '@/services/types';
import { DataTableToolbar } from '@/components/admin/DataTableToolbar';
import { KpiCard } from '@/components/admin/KpiCard';
import { RowActionsMenu } from '@/components/admin/RowActionsMenu';

const STATUS_OPTIONS = [
  { label: 'Submitted', value: 'submitted' },
  { label: 'Screening', value: 'screening' },
  { label: 'Under Review', value: 'under_review' },
  { label: 'Revision Required', value: 'revision_required' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Published', value: 'published' },
  { label: 'Rejected', value: 'rejected' },
];

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'published':
    case 'accepted':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'rejected':
      return 'border-red-200 bg-red-50 text-red-700';
    case 'revision_required':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    default:
      return 'border-line bg-surface text-ink';
  }
}

export default function AdminSubmissionsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Submission[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await submissionService.getAll({
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setItems(res.items);
      setTotal(res.meta.total);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadSubmissions();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadSubmissions]);

  async function handleStatusUpdate(submission: Submission, nextStatus: string) {
    setFeedback(null);
    setError(null);
    try {
      await submissionService.status(submission.id, nextStatus);
      setFeedback(`Updated ${submission.paper_code} to "${nextStatus.replace(/_/g, ' ')}" and notified the author.`);
      await loadSubmissions();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Submissions &amp; Peer Review</h1>
        <p className="text-base text-muted">
          Screen manuscripts, open the review workspace, and publish accepted papers.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Matching Submissions" value={total} icon={FileText} />
        <KpiCard
          label="In Review"
          value={items.filter((i) => ['submitted', 'screening', 'under_review'].includes(i.status)).length}
          icon={MessageSquarePlus}
        />
        <KpiCard label="Published" value={items.filter((i) => i.status === 'published').length} icon={CheckCircle2} />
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
          searchPlaceholder="Search by title or paper code..."
          filters={[
            {
              label: 'Status',
              value: statusFilter,
              onChange: setStatusFilter,
              options: STATUS_OPTIONS,
            },
          ]}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="border-b border-line bg-surface text-base uppercase text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Paper Code</th>
                <th className="px-4 py-3 font-medium">Manuscript</th>
                <th className="px-4 py-3 font-medium">Journal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line *:even:bg-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    Loading submissions...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    No submissions found.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const corresponding =
                    item.authors?.find((a) => a.is_corresponding)?.full_name ?? item.authors?.[0]?.full_name;
                  return (
                    <tr key={item.id} className="hover:bg-surface/60">
                      <td className="px-4 py-3 font-mono text-base font-medium text-brand">
                        <Link href={`/admin/submissions/${item.id}`} className="hover:underline">
                          {item.paper_code}
                        </Link>
                      </td>
                      <td className="max-w-md px-4 py-3">
                        <Link
                          href={`/admin/submissions/${item.id}`}
                          className="block truncate font-medium text-ink hover:text-brand"
                        >
                          {item.title}
                        </Link>
                        <span className="block truncate text-base text-muted">
                          {corresponding ?? 'Author'} · {item.discipline?.name ?? 'Research'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">{item.journal?.name ?? '—'}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-md border px-2.5 py-0.5 text-base capitalize ${getStatusBadgeClass(
                            item.status,
                          )}`}
                        >
                          {item.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <RowActionsMenu
                          actions={[
                            {
                              label: 'Open Review Page',
                              icon: Eye,
                              onClick: () => router.push(`/admin/submissions/${item.id}`),
                            },
                            {
                              label: 'Accept & Notify Author',
                              icon: MailCheck,
                              onClick: () => void handleStatusUpdate(item, 'accepted'),
                            },
                            {
                              label: 'Publish & Email Author',
                              icon: CheckCircle2,
                              onClick: () => void handleStatusUpdate(item, 'published'),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
