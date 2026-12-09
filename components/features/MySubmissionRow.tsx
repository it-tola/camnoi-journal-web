'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Edit, MessageCircle } from 'lucide-react';
import { SubmissionTimeline } from '@/components/features/SubmissionTimeline';
import { formatStatusLabel } from '@/lib/formatStatusLabel';
import type { Submission } from '@/services/types';

export const SUBMISSION_TABLE_COLUMN_COUNT = 5;

interface MySubmissionRowProps {
  submission: Submission;
  canEdit: boolean;
  onViewDetails: (submission: Submission) => void | Promise<void>;
  onEdit: (submission: Submission) => void | Promise<void>;
}

export function MySubmissionRow({ submission, canEdit, onViewDetails, onEdit }: MySubmissionRowProps) {
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false);

  const handleToggleTimeline = () => setIsTimelineExpanded((previous) => !previous);

  return (
    <>
      <tr className="hover:bg-surface/60">
        <td className="px-4 py-3">
          <button
            type="button"
            onClick={handleToggleTimeline}
            aria-expanded={isTimelineExpanded}
            aria-label={`${isTimelineExpanded ? 'Hide' : 'Show'} timeline for ${submission.paper_code}`}
            className="rounded-md p-1 text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            {isTimelineExpanded ? (
              <ChevronUp className="size-5" aria-hidden />
            ) : (
              <ChevronDown className="size-5" aria-hidden />
            )}
          </button>
        </td>

        <td className="px-4 py-3 font-mono text-base font-medium text-brand">{submission.paper_code}</td>

        <td className="max-w-sm truncate px-4 py-3 font-medium text-ink">{submission.title}</td>

        <td className="px-4 py-3">
          <span className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 text-base capitalize text-ink">
            {formatStatusLabel(submission.status)}
          </span>
        </td>

        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-4">
            {canEdit && (
              <button
                type="button"
                onClick={() => void onEdit(submission)}
                className="inline-flex text-amber-600 bg-amber-50 items-center gap-1.5 rounded-md px-2 pDeploy Laravel in EC2y-0.5 text-[14px] font-medium transition-colors"
              >
                <Edit className="size-4" aria-hidden />
                Edit
              </button>
            )}
            <button className="flex" onClick={() => void onViewDetails(submission)}>
              <MessageCircle className="size-6 p-1 hover:bg-slate-200 rounded-full" />
              Message
            </button>
          </div>
        </td>
      </tr>

      {isTimelineExpanded && (
        <tr className="bg-surface/40">
          <td colSpan={SUBMISSION_TABLE_COLUMN_COUNT} className="px-4 pb-5 pt-2 sm:pl-16">
            <SubmissionTimeline status={submission.status} submittedAt={submission.submitted_at} />
          </td>
        </tr>
      )}
    </>
  );
}
