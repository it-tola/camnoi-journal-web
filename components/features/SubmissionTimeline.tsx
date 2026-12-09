import { Check, Clock, FileCheck2, FileSearch, FileText, Globe, AlertCircle, XCircle } from "lucide-react";

interface SubmissionTimelineProps {
  status: string;
  submittedAt?: string | null;
}

const TIMELINE_STEPS = [
  {
    key: "submitted",
    title: "Manuscript Submitted",
    description: "Your manuscript and declarations have been received.",
    icon: FileText,
  },
  {
    key: "screening",
    title: "Editorial Screening",
    description: "Initial scope, formatting, and similarity check.",
    icon: FileSearch,
  },
  {
    key: "under_review",
    title: "Peer Review",
    description: "Independent evaluation by domain reviewers.",
    icon: Clock,
  },
  {
    key: "accepted",
    title: "Accepted",
    description: "Approved for publication by the editorial board.",
    icon: FileCheck2,
  },
  {
    key: "published",
    title: "Published",
    description: "Assigned a DOI and published open access.",
    icon: Globe,
  },
];

const ORDER_MAP: Record<string, number> = {
  draft: -1,
  submitted: 0,
  screening: 1,
  under_review: 2,
  revision_required: 2,
  accepted: 3,
  published: 4,
  rejected: 2,
};

export function SubmissionTimeline({ status, submittedAt }: SubmissionTimelineProps) {
  const currentStepIndex = ORDER_MAP[status] ?? 0;
  const isRejected = status === "rejected";
  const isRevisionRequired = status === "revision_required";

  return (
    <div className="space-y-4">
      {isRevisionRequired && (
        <div className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 p-3.5 text-base text-amber-800">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">Revision Required</p>
            <p>Review the feedback below and update your manuscript to resubmit.</p>
          </div>
        </div>
      )}

      {isRejected && (
        <div className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-3.5 text-base text-red-700">
          <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">Manuscript Declined</p>
            <p>This submission was not accepted for publication.</p>
          </div>
        </div>
      )}

      <ol className="relative space-y-5 pl-2">
        {TIMELINE_STEPS.map((step, index) => {
          const isCompleted = !isRejected && (currentStepIndex > index || (status === "published" && index === 4));
          const isCurrent = !isRejected && currentStepIndex === index && status !== "published";
          const Icon = isCompleted ? Check : step.icon;

          return (
            <li key={step.key} className="relative flex gap-4">
              {index < TIMELINE_STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute top-9 left-4 h-[calc(100%-0.75rem)] w-0.5 ${
                    isCompleted ? "bg-brand" : "bg-line"
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-md border ${
                  isCompleted
                    ? "border-brand bg-brand text-white"
                    : isCurrent
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-line bg-white text-muted"
                }`}
              >
                <Icon className="size-4" aria-hidden />
              </span>

              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={`font-semibold ${isCompleted || isCurrent ? "text-ink" : "text-muted"}`}>
                    {step.title}
                  </p>
                  {isCurrent && (
                    <span className="rounded-md bg-brand-soft px-2 py-0.5 text-base font-medium text-brand">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-muted">{step.description}</p>
                {index === 0 && submittedAt && (
                  <p className="mt-0.5 text-muted">Submitted on {new Date(submittedAt).toLocaleDateString()}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
