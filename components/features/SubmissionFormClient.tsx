"use client";

import { useAuth } from "@/context/AuthContext";
import { usePlatform } from "@/context/PlatformContext";
import { submissionSteps } from "@/lib/forms/submission";
import { submissionService } from "@/services/submissionService";
import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const ARTICLE_TYPE_MAP: Record<string, string> = {
  "Research article": "research_article",
  "Review article": "review_article",
  "Case study": "case_study",
  "Short communication": "short_communication",
};

export function SubmissionFormClient() {
  const { isAuthenticated, hasActiveSubscription, isLoading } = useAuth();
  const { journals, disciplines } = usePlatform();

  if (!isLoading && !isAuthenticated) {
    return (
      <Card className="space-y-4 p-8">
        <h2 className="text-xl font-semibold">Sign in required</h2>
        <p className="text-muted">Please sign in to your researcher account before submitting a manuscript.</p>
        <div>
          <Button href="/login">Sign in to continue</Button>
        </div>
      </Card>
    );
  }

  if (!isLoading && !hasActiveSubscription) {
    return (
      <Card className="space-y-4 p-8">
        <h2 className="text-xl font-semibold">1-Year Submission Subscription Required</h2>
        <p className="text-muted">
          An active 1-year subscription is required to submit research papers for peer review.
        </p>
        <div>
          <Button href="/subscriptions">Activate 1-year subscription</Button>
        </div>
      </Card>
    );
  }

  async function handleSubmission(rawFormData: FormData) {
    const payload = new FormData();

    const journalName = String(rawFormData.get("journal") ?? "");
    const disciplineName = String(rawFormData.get("category") ?? "");
    const journalId = journals.find((j) => j.name === journalName)?.id ?? journals[0]?.id ?? 1;
    const disciplineId = disciplines.find((d) => d.name === disciplineName)?.id ?? disciplines[0]?.id ?? 1;

    payload.append("journal_id", String(journalId));
    payload.append("discipline_id", String(disciplineId));
    payload.append("title", String(rawFormData.get("title") ?? ""));
    payload.append("abstract", String(rawFormData.get("abstract") ?? ""));
    payload.append("keywords", String(rawFormData.get("keywords") ?? ""));
    payload.append(
      "article_type",
      ARTICLE_TYPE_MAP[String(rawFormData.get("articleType") ?? "")] ?? "research_article"
    );

    payload.append("author_name", String(rawFormData.get("authorName") ?? ""));
    payload.append("author_email", String(rawFormData.get("authorEmail") ?? ""));
    payload.append("institution", String(rawFormData.get("institution") ?? ""));
    payload.append("department", String(rawFormData.get("department") ?? ""));

    const orcid = String(rawFormData.get("orcid") ?? "").trim();
    if (orcid) payload.append("orcid", orcid);

    const coAuthorsRaw = String(rawFormData.get("coAuthors") ?? "").trim();
    if (coAuthorsRaw) {
      coAuthorsRaw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line, index) => {
          const [fullName = "", email = "", institution = ""] = line.split(",").map((part) => part.trim());
          if (fullName && email && institution) {
            payload.append(`co_authors[${index}][full_name]`, fullName);
            payload.append(`co_authors[${index}][email]`, email);
            payload.append(`co_authors[${index}][institution]`, institution);
          }
        });
    }

    const manuscript = rawFormData.get("manuscript");
    if (manuscript instanceof File && manuscript.size > 0) {
      payload.append("manuscript", manuscript);
    }

    rawFormData.getAll("supplementary").forEach((item) => {
      if (item instanceof File && item.size > 0) {
        payload.append("supplementary[]", item);
      }
    });

    payload.append("funding_declaration", String(rawFormData.get("funding") ?? ""));
    payload.append("conflict_declaration", String(rawFormData.get("conflicts") ?? ""));
    payload.append("ethics_declaration", String(rawFormData.get("ethics") ?? ""));
    payload.append("originality_confirmed", rawFormData.get("originality") ? "1" : "0");
    payload.append("author_approval_confirmed", rawFormData.get("authorApproval") ? "1" : "0");
    payload.append("ethics_confirmed", rawFormData.get("ethicsCompliance") ? "1" : "0");

    const submission = await submissionService.create(payload);

    return (
      <div className="rounded-md border border-line bg-surface p-4 text-sm">
        <span className="font-medium text-ink">Paper Code:</span>{" "}
        <code className="font-semibold text-brand">{submission.paper_code}</code>
      </div>
    );
  }

  return (
    <MultiStepForm
      steps={submissionSteps}
      submitLabel="Submit paper"
      agreementLabel="I have reviewed my submission and agree to the author guidelines and publishing policies."
      successTitle="Paper submitted"
      successMessage="Your manuscript is now with the editorial team. Submission is not a guarantee of publication."
      onSubmitForm={handleSubmission}
    />
  );
}
