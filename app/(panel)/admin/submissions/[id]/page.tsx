'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  MailCheck,
  MessageSquarePlus,
  Users,
} from 'lucide-react';
import { getApiErrorMessage } from '@/lib/axios';
import { submissionService, type CreateReviewPayload } from '@/services/submissionService';
import type { Submission } from '@/services/types';
import { Button } from '@/components/ui/Button';

const STATUS_OPTIONS = [
  { label: 'Submitted', value: 'submitted' },
  { label: 'Screening', value: 'screening' },
  { label: 'Under Review', value: 'under_review' },
  { label: 'Revision Required', value: 'revision_required' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Published', value: 'published' },
  { label: 'Rejected', value: 'rejected' },
];

export default function AdminSubmissionReviewPage() {
  const params = useParams<{ id: string }>();
  const submissionId = Number(params.id);

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isSavingReview, setIsSavingReview] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSubmission = useCallback(async () => {
    if (!Number.isFinite(submissionId)) return;
    try {
      const data = await submissionService.get(submissionId);
      setSubmission(data);
      setSelectedStatus(data.status);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [submissionId]);

  useEffect(() => {
    if (!Number.isFinite(submissionId)) return;
    let active = true;
    void submissionService
      .get(submissionId)
      .then((data) => {
        if (!active) return;
        setSubmission(data);
        setSelectedStatus(data.status);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [submissionId]);

  async function handleStatusUpdate(nextStatus: string) {
    if (!submission) return;
    setFeedback(null);
    setError(null);
    setIsUpdatingStatus(true);
    try {
      const updated = await submissionService.status(submission.id, nextStatus);
      setSubmission(updated);
      setSelectedStatus(updated.status);
      setFeedback(
        `Status updated to "${updated.status.replace(/_/g, ' ')}" and notification sent to the corresponding author.`,
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submission) return;

    setFeedback(null);
    setError(null);
    setIsSavingReview(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: CreateReviewPayload = {
      recommendation: String(formData.get('recommendation')) as CreateReviewPayload['recommendation'],
      comments_to_author: String(formData.get('comments_to_author') ?? ''),
      confidential_notes: String(formData.get('confidential_notes') ?? '').trim() || undefined,
    };

    try {
      await submissionService.createReview(submission.id, payload);
      setFeedback(`Peer review saved for ${submission.paper_code}.`);
      form.reset();
      await loadSubmission();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSavingReview(false);
    }
  }

  // const pdfUrl = `${API_BASE_URL}/publications/{}/pdf`;

  // const handleViewPdf = () => {};

  if (isLoading) {
    return <p className="text-base text-muted">Loading manuscript details...</p>;
  }

  if (!submission) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-base text-red-700">
          {error ?? 'Submission not found.'}
        </div>
        <Button href="/admin/submissions" variant="outline">
          <ArrowLeft className="size-4" aria-hidden />
          Back to submissions
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/submissions"
            className="inline-flex items-center gap-1.5 text-base font-medium text-muted transition-colors hover:text-brand"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to submissions
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="rounded-md border border-line bg-white px-2.5 py-0.5 font-mono text-base font-semibold text-brand">
              {submission.paper_code}
            </span>
            <span className="rounded-md border border-line bg-white px-2.5 py-0.5 text-base capitalize text-ink">
              {submission.status.replace(/_/g, ' ')}
            </span>
            {submission.publication_slug && (
              <Link
                href={`/research/${submission.publication_slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-md border border-brand bg-brand-soft px-2.5 py-0.5 text-base font-medium text-brand hover:bg-brand hover:text-white"
              >
                <ExternalLink className="size-4" aria-hidden />
                View Published Paper
              </Link>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">{submission.title}</h1>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-emerald-800">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">{error}</div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        {/* Left Column: Manuscript Details, Authors, Files & Reviews */}
        <div className="space-y-6">
          {/* Metadata & Abstract */}
          <div className="rounded-md border border-line bg-white p-6">
            <div className="flex flex-wrap items-center gap-4 border-b border-line pb-4 text-base text-muted">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="size-4 text-brand" aria-hidden />
                {submission.journal?.name ?? '—'}
              </span>
              <span>·</span>
              <span>{submission.discipline?.name ?? '—'}</span>
              <span>·</span>
              <span className="capitalize">{submission.article_type.replace(/_/g, ' ')}</span>
            </div>

            <h2 className="mt-5 text-lg font-semibold text-ink">Abstract</h2>
            <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-ink">{submission.abstract}</p>

            <div className="mt-5 border-t border-line pt-4">
              <h3 className="text-base font-semibold text-ink">Keywords</h3>
              <p className="mt-1 text-base text-muted">{submission.keywords}</p>
            </div>
          </div>

          {/* Authors */}
          <div className="rounded-md border border-line bg-white p-6">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <Users className="size-5 text-brand={`/" aria-hidden />
              <h2 className="text-lg font-semibold text-ink">Authors &amp; Affiliations</h2>
            </div>

            <ul className="mt-4 divide-y divide-line">
              {submission.authors?.map((author) => (
                <li key={author.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-base">
                  <div>
                    <p className="font-medium text-ink">
                      {author.full_name}{' '}
                      {author.is_corresponding && (
                        <span className="ml-2 rounded-md bg-brand-soft px-2 py-0.5 text-base font-medium text-brand">
                          Corresponding
                        </span>
                      )}
                    </p>
                    <p className="text-muted">
                      {author.email} · {author.institution}
                      {author.department ? ` (${author.department})` : ''}
                    </p>
                  </div>
                  {author.orcid && <span className="font-mono text-base text-muted">{author.orcid}</span>}
                </li>
              ))}
            </ul>
          </div>

          {/* Uploaded Files */}
          <div className="rounded-md border border-line bg-white p-6">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <FileText className="size-5 text-bran d" aria-hidden />
              <h2 className="text-lg font-semibold text-ink">Manuscript &amp; Files</h2>
            </div>

            <ul className="mt-4 divide-y divide-line">
              {submission.files && submission.files.length > 0 ? (
                submission.files.map((file) => (
                  <li key={file.id} className="flex items-center justify-between gap-4 py-3 text-base">
                    <div>
                      <p className="font-medium text-ink">{file.file_name}</p>
                      <p className="capitalize text-muted">{file.file_kind.replace(/_/g, ' ')}</p>
                    </div>
                    <span className="rounded-md border border-line bg-surface px-2.5 py-1 text-base text-muted">
                      {Math.max(1, Math.round(file.size_bytes / 1024))} KB
                    </span>
                  </li>
                ))
              ) : (
                <li className="py-3 text-base text-muted">No files attached.</li>
              )}
            </ul>
          </div>

          {/* Peer Review History */}
          <div className="rounded-md border border-line bg-white p-6">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <MessageSquarePlus className="size-5 text-brand" aria-hidden />
              <h2 className="text-lg font-semibold text-ink">Peer Review History</h2>
            </div>

            {submission.reviews && submission.reviews.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {submission.reviews.map((review) => (
                  <li key={review.id} className="rounded-md border border-line bg-surface p-4 text-base">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold capitalize text-brand">
                        {review.recommendation?.replace(/_/g, ' ') ?? review.status}
                      </span>
                      {review.completed_at && (
                        <span className="text-muted">{new Date(review.completed_at).toLocaleDateString()}</span>
                      )}
                    </div>
                    <p className="mt-2 text-ink">{review.comments_to_author}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-base text-muted">No peer reviews recorded yet.</p>
            )}
          </div>
        </div>

        {/* Right Column: Editorial Decision & Submit Review */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          {/* Editorial Status Decision */}
          <div className="rounded-md border border-line bg-white p-6">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <MailCheck className="size-5 text-brand" aria-hidden />
              <h2 className="text-lg font-semibold text-ink">Editorial Decision</h2>
            </div>
            <p className="mt-2 text-base text-muted">
              Updating status notifies the corresponding author by email. Publishing creates a public article.
            </p>

            <div className="mt-4 space-y-3">
              <select
                aria-label="Submission status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                disabled={isUpdatingStatus || selectedStatus === submission.status}
                onClick={() => void handleStatusUpdate(selectedStatus)}
                className="w-full"
              >
                {isUpdatingStatus ? 'Updating...' : 'Update Status & Notify'}
              </Button>
            </div>
          </div>

          {/* Submit Peer Review Form */}
          <div className="rounded-md border border-line bg-white p-6">
            <h2 className="text-lg font-semibold text-ink">Submit Peer Review</h2>
            <p className="mt-1 text-base text-muted">Record your evaluation and feedback for the author.</p>

            <form onSubmit={(e) => void handleReviewSubmit(e)} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-base font-medium text-ink">Recommendation</label>
                <select
                  name="recommendation"
                  required
                  className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                >
                  <option value="accept">Accept</option>
                  <option value="minor_revision">Minor Revision</option>
                  <option value="major_revision">Major Revision</option>
                  <option value="reject">Reject</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-base font-medium text-ink">Comments to Author</label>
                <textarea
                  name="comments_to_author"
                  required
                  minLength={20}
                  rows={4}
                  className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                  placeholder="Provide constructive peer-review feedback..."
                />
              </div>

              <div>
                <label className="mb-1 block text-base font-medium text-ink">Confidential Notes (optional)</label>
                <textarea
                  name="confidential_notes"
                  rows={2}
                  className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                />
              </div>

              <Button type="submit" disabled={isSavingReview} className="w-full">
                {isSavingReview ? 'Saving Review...' : 'Submit Review'}
              </Button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
