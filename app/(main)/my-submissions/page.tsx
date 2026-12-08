'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Eye, FileText, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/lib/axios';
import { submissionService } from '@/services/submissionService';
import type { Submission } from '@/services/types';
import { DataTableToolbar } from '@/components/admin/DataTableToolbar';
import { KpiCard } from '@/components/admin/KpiCard';
import { RowActionsMenu } from '@/components/admin/RowActionsMenu';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/ui/PageHero';
import { Section } from '@/components/ui/Section';

const PROGRESS_STAGES = ['submitted', 'screening', 'under_review', 'accepted', 'published'];

export default function MySubmissionsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<Submission[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMySubmissions = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await submissionService.getAll({
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setItems(res.items);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, search, statusFilter]);

  useEffect(() => {
    if (authLoading) return;
    const timer = setTimeout(() => {
      void loadMySubmissions();
    }, 200);
    return () => clearTimeout(timer);
  }, [authLoading, loadMySubmissions]);

  async function handleViewDetails(submission: Submission) {
    try {
      const full = await submissionService.get(submission.id);
      setSelected(full);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <>
      <PageHero
        title="My Submissions"
        description="Track the editorial screening, peer-review status, and publication progress of your manuscripts."
      />
      <Section tone="surface">
        {!authLoading && !isAuthenticated ? (
          <div className="rounded-md border border-line bg-white p-8 text-center">
            <h2 className="text-lg font-semibold text-ink">Sign in to track your papers</h2>
            <p className="mt-1 text-base text-muted">View real-time peer review progress and editorial decisions.</p>
            <div className="mt-4">
              <Button href="/login">Sign in</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard label="Total Submitted" value={items.length} icon={FileText} />
              <KpiCard
                label="Under Review"
                value={items.filter((i) => ['submitted', 'screening', 'under_review'].includes(i.status)).length}
                icon={Clock}
              />
              <KpiCard
                label="Published"
                value={items.filter((i) => i.status === 'published').length}
                icon={CheckCircle2}
              />
            </div>

            <Button href="/submit">New Submission</Button>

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
                    options: [
                      { label: 'Submitted', value: 'submitted' },
                      { label: 'Screening', value: 'screening' },
                      { label: 'Under Review', value: 'under_review' },
                      { label: 'Revision Required', value: 'revision_required' },
                      { label: 'Accepted', value: 'accepted' },
                      { label: 'Published', value: 'published' },
                      { label: 'Rejected', value: 'rejected' },
                    ],
                  },
                ]}
              />

              <div className="overflow-x-auto">
                <table className="w-full text-left text-base">
                  <thead className="border-b border-line bg-surface text-base uppercase text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Paper Code</th>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Progress</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {isLoading ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-muted">
                          Loading your submissions...
                        </td>
                      </tr>
                    ) : items.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-muted">
                          You have not submitted any manuscripts yet.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => {
                        const stageIndex = PROGRESS_STAGES.indexOf(item.status);
                        return (
                          <tr key={item.id} className="hover:bg-surface/60">
                            <td className="px-4 py-3 font-mono text-base text-brand">{item.paper_code}</td>
                            <td className="max-w-sm truncate px-4 py-3 font-medium text-ink">{item.title}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1">
                                {PROGRESS_STAGES.map((stage, idx) => (
                                  <span
                                    key={stage}
                                    title={stage.replace(/_/g, ' ')}
                                    className={`h-2 w-6 rounded-sm ${
                                      item.status === 'rejected'
                                        ? 'bg-red-200'
                                        : stageIndex >= idx
                                          ? 'bg-brand'
                                          : 'bg-line'
                                    }`}
                                  />
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 text-base capitalize text-ink">
                                {item.status.replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <RowActionsMenu
                                actions={[
                                  {
                                    label: 'View Progress & Reviews',
                                    icon: Eye,
                                    onClick: () => void handleViewDetails(item),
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
        )}

        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-md border border-line bg-white p-6">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="font-mono text-base text-brand">{selected.paper_code}</span>
                  <h2 className="mt-1 text-lg font-semibold text-ink">{selected.title}</h2>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSelected(null)}
                  className="rounded-md p-1 text-muted hover:bg-surface"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-base">
                <p className="text-muted">
                  Current status: <strong className="capitalize text-ink">{selected.status.replace(/_/g, ' ')}</strong>
                </p>

                <div>
                  <h3 className="font-medium text-ink">Reviewer Feedback</h3>
                  {selected.reviews && selected.reviews.length > 0 ? (
                    <ul className="mt-2 space-y-3">
                      {selected.reviews.map((review) => (
                        <li key={review.id} className="rounded-md border border-line bg-surface p-3">
                          <span className="text-base font-semibold uppercase text-brand">
                            {review.recommendation?.replace(/_/g, ' ') ?? review.status}
                          </span>
                          <p className="mt-1 text-ink">{review.comments_to_author}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-muted">No completed reviews yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Section>
    </>
  );
}
