"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Eye, FileText, MailCheck, MessageSquarePlus, X } from "lucide-react";
import { getApiErrorMessage } from "@/lib/axios";
import { submissionService, type CreateReviewPayload } from "@/services/submissionService";
import type { Submission } from "@/services/types";
import { DataTableToolbar } from "@/components/admin/DataTableToolbar";
import { KpiCard } from "@/components/admin/KpiCard";
import { RowActionsMenu } from "@/components/admin/RowActionsMenu";
import { Button } from "@/components/ui/Button";

const STATUS_OPTIONS = [
  { label: "Submitted", value: "submitted" },
  { label: "Screening", value: "screening" },
  { label: "Under Review", value: "under_review" },
  { label: "Revision Required", value: "revision_required" },
  { label: "Accepted", value: "accepted" },
  { label: "Published", value: "published" },
  { label: "Rejected", value: "rejected" },
];

export default function AdminSubmissionsPage() {
  const [items, setItems] = useState<Submission[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [modalMode, setModalMode] = useState<"detail" | "review" | null>(null);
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
      setFeedback(`Updated ${submission.paper_code} to "${nextStatus.replace(/_/g, " ")}" and notified the author.`);
      await loadSubmissions();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleOpenDetail(submission: Submission, mode: "detail" | "review") {
    try {
      const full = await submissionService.get(submission.id);
      setSelected(full);
      setModalMode(mode);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleSubmitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;

    const formData = new FormData(event.currentTarget);
    const payload: CreateReviewPayload = {
      recommendation: String(formData.get("recommendation")) as CreateReviewPayload["recommendation"],
      comments_to_author: String(formData.get("comments_to_author") ?? ""),
      confidential_notes: String(formData.get("confidential_notes") ?? "").trim() || undefined,
    };

    try {
      await submissionService.createReview(selected.id, payload);
      setFeedback(`Peer review saved for ${selected.paper_code}.`);
      setModalMode(null);
      await loadSubmissions();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Submissions &amp; Peer Review</h1>
        <p className="text-base text-muted">Screen manuscripts, record peer reviews, and publish accepted papers.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Matching Submissions" value={total} icon={FileText} />
        <KpiCard
          label="In Review"
          value={items.filter((i) => ["submitted", "screening", "under_review"].includes(i.status)).length}
          icon={MessageSquarePlus}
        />
        <KpiCard
          label="Published"
          value={items.filter((i) => i.status === "published").length}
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
              label: "Status",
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
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Journal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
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
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3 font-mono text-base text-brand">{item.paper_code}</td>
                    <td className="max-w-sm truncate px-4 py-3 font-medium text-ink">{item.title}</td>
                    <td className="px-4 py-3 text-muted">{item.journal?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 text-base capitalize text-ink">
                        {item.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          {
                            label: "View Details & Files",
                            icon: Eye,
                            onClick: () => void handleOpenDetail(item, "detail"),
                          },
                          {
                            label: "Add Peer Review",
                            icon: MessageSquarePlus,
                            onClick: () => void handleOpenDetail(item, "review"),
                          },
                          {
                            label: "Accept & Notify Author",
                            icon: MailCheck,
                            onClick: () => void handleStatusUpdate(item, "accepted"),
                          },
                          {
                            label: "Publish & Email Author",
                            icon: CheckCircle2,
                            onClick: () => void handleStatusUpdate(item, "published"),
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

      {/* Detail / Review Modal */}
      {selected && modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-line bg-white p-6">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <span className="font-mono text-base text-brand">{selected.paper_code}</span>
                <h2 className="mt-1 text-lg font-semibold text-ink">{selected.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalMode(null)}
                className="rounded-md p-1 text-muted hover:bg-surface hover:text-ink"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            {modalMode === "detail" ? (
              <div className="mt-4 space-y-4 text-base">
                <div>
                  <h3 className="font-medium text-ink">Abstract</h3>
                  <p className="mt-1 text-muted">{selected.abstract}</p>
                </div>

                <div>
                  <h3 className="font-medium text-ink">Authors</h3>
                  <ul className="mt-1 space-y-1 text-muted">
                    {selected.authors?.map((author) => (
                      <li key={author.id}>
                        {author.full_name} ({author.email}) — {author.institution}
                        {author.is_corresponding ? " [Corresponding]" : ""}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-medium text-ink">Files</h3>
                  <ul className="mt-1 space-y-1 text-muted">
                    {selected.files?.map((file) => (
                      <li key={file.id}>
                        {file.file_name} ({file.file_kind}) — {Math.round(file.size_bytes / 1024)} KB
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <span className="text-base font-medium text-muted">Change status:</span>
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => void handleStatusUpdate(selected, opt.value)}
                      className="rounded-md border border-line bg-surface px-2.5 py-1 text-base font-medium text-ink hover:border-brand hover:text-brand"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmitReview(e)} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-base font-medium text-ink">Recommendation</label>
                  <select
                    name="recommendation"
                    required
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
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
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                    placeholder="Provide constructive peer-review feedback..."
                  />
                </div>

                <div>
                  <label className="mb-1 block text-base font-medium text-ink">Confidential Notes (optional)</label>
                  <textarea
                    name="confidential_notes"
                    rows={2}
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setModalMode(null)}>
                    Cancel
                  </Button>
                  <Button type="submit">Submit Review</Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
