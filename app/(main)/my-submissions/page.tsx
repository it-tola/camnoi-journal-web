'use client';

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { CheckCircle2, Clock, ExternalLink, FileText, Pencil, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/lib/axios';
import { formatStatusLabel } from '@/lib/formatStatusLabel';
import { submissionService } from '@/services/submissionService';
import type { Submission } from '@/services/types';
import { DataTableToolbar } from '@/components/admin/DataTableToolbar';
import { KpiCard } from '@/components/admin/KpiCard';
import { MySubmissionRow, SUBMISSION_TABLE_COLUMN_COUNT } from '@/components/features/MySubmissionRow';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';
const SEARCH_DEBOUNCE_MS = 200;

const EDITABLE_STATUSES = new Set(['draft', 'submitted', 'revision_required']);
const IN_REVIEW_STATUSES = new Set(['submitted', 'screening', 'under_review']);

const STATUS_FILTER_OPTIONS = [
  { label: 'Submitted', value: 'submitted' },
  { label: 'Screening', value: 'screening' },
  { label: 'Under Review', value: 'under_review' },
  { label: 'Revision Required', value: 'revision_required' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Published', value: 'published' },
  { label: 'Rejected', value: 'rejected' },
];

const INPUT_CLASS_NAME =
  'w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none';

interface ModalShellProps {
  paperCode: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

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
      const response = await submissionService.getAll({
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setItems(response.items);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, search, statusFilter]);

  useEffect(() => {
    if (authLoading) return;
    const timer = setTimeout(() => void loadMySubmissions(), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [authLoading, loadMySubmissions]);

  async function handleViewDetails(submission: Submission) {
    setError(null);
    try {
      setSelected(await submissionService.get(submission.id));
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleOpenEdit(submission: Submission) {
    setError(null);
    try {
      const fullSubmission = await submissionService.get(submission.id);
      setSelected(null);
      setEditing(fullSubmission);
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

  function handleOpenPdf(publicationSlug: string) {
    window.open(`${API_BASE_URL}/publications/${publicationSlug}/pdf`, '_blank', 'noopener,noreferrer');
  }

  const inReviewCount = items.filter((item) => IN_REVIEW_STATUSES.has(item.status)).length;
  const publishedCount = items.filter((item) => item.status === 'published').length;

  return (
    <>
      {/* <PageHero
        title="My Submissions"
        description="Track the editorial screening, peer-review timeline, and edit manuscripts awaiting review or revision."
      /> */}
      <Section tone="surface" className="min-h-[90vh]">
        <div className="flex justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-5xl">
              My Submissions
            </h1>
            <p className="mt-5 text-lg text-black/90">
              Track the editorial screening, peer-review timeline, and edit manuscripts awaiting review or revision.
            </p>
          </div>
          <Button className='h-fit' href="/submit">New Submission</Button>
        </div>
        <div className="mt-5">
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
                <KpiCard label="Under Review" value={inReviewCount} icon={Clock} />
                <KpiCard label="Published" value={publishedCount} icon={CheckCircle2} />
              </div>

              {feedback && (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-emerald-800">
                  {feedback}
                </div>
              )}
              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">
                  {error}
                </div>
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
                      options: STATUS_FILTER_OPTIONS,
                    },
                  ]}
                />

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-base">
                    <thead className="border-b border-line bg-surface text-base uppercase text-muted">
                      <tr>
                        <th className="w-12 px-4 py-3">
                          <span className="sr-only">Timeline</span>
                        </th>
                        <th className="px-4 py-3 font-medium">Paper Code</th>
                        <th className="px-4 py-3 font-medium">Title</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {isLoading ? (
                        <TableMessageRow message="Loading your submissions..." />
                      ) : items.length === 0 ? (
                        <TableMessageRow message="You have not submitted any manuscripts yet." />
                      ) : (
                        items.map((item) => (
                          <MySubmissionRow
                            key={item.id}
                            submission={item}
                            canEdit={EDITABLE_STATUSES.has(item.status)}
                            onViewDetails={handleViewDetails}
                            onEdit={handleOpenEdit}
                          />
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {selected && (
            <ModalWrapper
              paperCode={selected.paper_code}
              title={selected.title}
              closeLabel="Close"
              onClose={() => setSelected(null)}
            >
              <div className="mt-5 space-y-6 text-base">
                <section>
                  <h3 className="font-semibold text-ink">Reviewer Feedback</h3>
                  {selected.reviews && selected.reviews.length > 0 ? (
                    <ul className="mt-2 space-y-3">
                      {selected.reviews.map((review) => (
                        <li key={review.id} className="rounded-md border border-line bg-surface p-3.5">
                          <span className="text-base font-semibold uppercase text-brand">
                            {formatStatusLabel(review.recommendation ?? review.status)}
                          </span>
                          <p className="mt-1 text-ink">{review.comments_to_author}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-muted">No completed reviews yet.</p>
                  )}
                </section>

                {selected.publication_slug && (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
                    <Button href={`/research/${selected.publication_slug}`} variant="outline">
                      <ExternalLink className="size-4" aria-hidden />
                      View Published Article
                    </Button>
                    <Button type="button" onClick={() => handleOpenPdf(selected.publication_slug!)}>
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
            </ModalWrapper>
          )}

          {editing && (
            <ModalWrapper
              paperCode={editing.paper_code}
              title="Edit Manuscript"
              closeLabel="Close edit modal"
              onClose={() => setEditing(null)}
            >
              <form onSubmit={(event) => void handleSaveEdit(event)} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="edit-title" className="mb-1 block text-base font-medium text-ink">
                    Paper Title
                  </label>
                  <input
                    id="edit-title"
                    name="title"
                    type="text"
                    required
                    defaultValue={editing.title}
                    className={INPUT_CLASS_NAME}
                  />
                </div>

                <div>
                  <label htmlFor="edit-abstract" className="mb-1 block text-base font-medium text-ink">
                    Abstract
                  </label>
                  <textarea
                    id="edit-abstract"
                    name="abstract"
                    required
                    minLength={50}
                    rows={5}
                    defaultValue={editing.abstract}
                    className={INPUT_CLASS_NAME}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-keywords" className="mb-1 block text-base font-medium text-ink">
                      Keywords
                    </label>
                    <input
                      id="edit-keywords"
                      name="keywords"
                      type="text"
                      required
                      defaultValue={editing.keywords}
                      className={INPUT_CLASS_NAME}
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-article-type" className="mb-1 block text-base font-medium text-ink">
                      Publication Type
                    </label>
                    <select
                      id="edit-article-type"
                      name="article_type"
                      defaultValue={editing.article_type}
                      className={INPUT_CLASS_NAME}
                    >
                      <option value="research_article">Research article</option>
                      <option value="review_article">Review article</option>
                      <option value="case_study">Case study</option>
                      <option value="short_communication">Short communication</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-manuscript" className="mb-1 block text-base font-medium text-ink">
                    Replace Manuscript File (optional, PDF or DOCX)
                  </label>
                  <input
                    id="edit-manuscript"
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
            </ModalWrapper>
          )}
        </div>
      </Section>
    </>
  );
}

function ModalWrapper({ paperCode, title, closeLabel, onClose, children }: ModalShellProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-line bg-white p-6">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <span className="font-mono text-base font-medium text-brand">{paperCode}</span>
            <h2 className="mt-1 text-lg font-semibold text-ink">{title}</h2>
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="rounded-md p-1 text-muted hover:bg-surface"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function TableMessageRow({ message }: { message: string }) {
  return (
    <tr>
      <td colSpan={SUBMISSION_TABLE_COLUMN_COUNT} className="px-4 py-6 text-center text-muted">
        {message}
      </td>
    </tr>
  );
}
