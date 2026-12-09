'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, ExternalLink, Eye, FileText, Pencil, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/lib/axios';
import { submissionService } from '@/services/submissionService';
import type { Submission } from '@/services/types';
import { DataTableToolbar } from '@/components/admin/DataTableToolbar';
import { KpiCard } from '@/components/admin/KpiCard';
import { RowActionsMenu } from '@/components/admin/RowActionsMenu';
import { SubmissionTimeline } from '@/components/features/SubmissionTimeline';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/ui/PageHero';
import { Section } from '@/components/ui/Section';

const EDITABLE_STATUSES = new Set(['draft', 'submitted', 'revision_required']);

const PROGRESS_STAGES = ['submitted', 'screening', 'under_review', 'accepted', 'published'];

export default function MySubmissionsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<Submission[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [selected, setSelected] = useState<Submission | null>(null);
  const [editing, setEditing] = useState<Submission | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);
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
    setError(null);
    try {
      const full = await submissionService.get(submission.id);
      setSelected(full);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleOpenEdit(submission: Submission) {
    setError(null);
    try {
      const full = await submissionService.get(submission.id);
      setSelected(null);
      setEditing(full);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    setFeedback(null);
    setError(null);
    setIsSavingEdit(true);

    const formData = new FormData(event.currentTarget);
    const manuscript = formData.get('manuscript');
    if (manuscript instanceof File && manuscript.size === 0) {
      formData.delete('manuscript');
    }

    try {
      const updated = await submissionService.update(editing.id, formData);
      setFeedback(`Updated ${updated.paper_code} successfully.`);
      setEditing(null);
      await loadMySubmissions();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSavingEdit(false);
    }
  }

  return (
    <>
      <PageHero
        title="My Submissions"
        description="Track the editorial screening, peer-review timeline, and edit manuscripts awaiting review or revision."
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
                rightAction={<Button href="/submit">New Submission</Button>}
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
                        const stageIndex = PROGRESS_STAGES.indexOf(
                          item.status === 'revision_required' ? 'under_review' : item.status,
                        );
                        const canEdit = EDITABLE_STATUSES.has(item.status);

                        return (
                          <tr key={item.id} className="hover:bg-surface/60">
                            <td className="px-4 py-3 font-mono text-base font-medium text-brand">{item.paper_code}</td>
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
                                    label: 'Track Timeline & Reviews',
                                    icon: Eye,
                                    onClick: () => void handleViewDetails(item),
                                  },
                                  ...(canEdit
                                    ? [
                                        {
                                          label: 'Edit Manuscript',
                                          icon: Pencil,
                                          onClick: () => void handleOpenEdit(item),
                                        },
                                      ]
                                    : []),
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

        {/* Order-Style Timeline & Reviewer Feedback Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-line bg-white p-6">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="font-mono text-base font-medium text-brand">{selected.paper_code}</span>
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

              <div className="mt-5 space-y-6 text-base">
                <div>
                  <h3 className="mb-3 font-semibold text-ink">Submission Progress</h3>
                  <SubmissionTimeline status={selected.status} submittedAt={selected.submitted_at} />
                </div>

                <div className="border-t border-line pt-4">
                  <h3 className="font-semibold text-ink">Reviewer Feedback</h3>
                  {selected.reviews && selected.reviews.length > 0 ? (
                    <ul className="mt-2 space-y-3">
                      {selected.reviews.map((review) => (
                        <li key={review.id} className="rounded-md border border-line bg-surface p-3.5">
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

                {selected.publication_slug && (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
                    <Button href={`/research/${selected.publication_slug}`} variant="outline">
                      <ExternalLink className="size-4" aria-hidden />
                      View Published Article
                    </Button>
                    <Button
                      type="button"
                      onClick={() =>
                        window.open(
                          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"}/publications/${selected.publication_slug}/pdf`,
                          "_blank",
                          "noopener,noreferrer"
                        )
                      }
                    >
                      <ExternalLink className="size-4" aria-hidden />
                      View PDF
                    </Button>
                  </div>
                )}

                {EDITABLE_STATUSES.has(selected.status) && (
                  <div className="flex justify-end border-t border-line pt-4">
                    <Button type="button" onClick={() => void handleOpenEdit(selected)}>
                      <Pencil className="size-4" aria-hidden />
                      Edit Manuscript
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Edit Manuscript Modal */}
        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-line bg-white p-6">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="font-mono text-base font-medium text-brand">{editing.paper_code}</span>
                  <h2 className="mt-1 text-lg font-semibold text-ink">Edit Manuscript</h2>
                </div>
                <button
                  type="button"
                  aria-label="Close edit modal"
                  onClick={() => setEditing(null)}
                  className="rounded-md p-1 text-muted hover:bg-surface"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>

              <form onSubmit={(e) => void handleSaveEdit(e)} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-base font-medium text-ink">Paper Title</label>
                  <input
                    name="title"
                    type="text"
                    required
                    defaultValue={editing.title}
                    className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-base font-medium text-ink">Abstract</label>
                  <textarea
                    name="abstract"
                    required
                    minLength={50}
                    rows={5}
                    defaultValue={editing.abstract}
                    className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-base font-medium text-ink">Keywords</label>
                    <input
                      name="keywords"
                      type="text"
                      required
                      defaultValue={editing.keywords}
                      className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-base font-medium text-ink">Publication Type</label>
                    <select
                      name="article_type"
                      defaultValue={editing.article_type}
                      className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                    >
                      <option value="research_article">Research article</option>
                      <option value="review_article">Review article</option>
                      <option value="case_study">Case study</option>
                      <option value="short_communication">Short communication</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-base font-medium text-ink">
                    Replace Manuscript File (optional, PDF or DOCX)
                  </label>
                  <input
                    name="manuscript"
                    type="file"
                    accept=".pdf,.docx"
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base text-ink"
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSavingEdit}>
                    {isSavingEdit ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Section>
    </>
  );
}
