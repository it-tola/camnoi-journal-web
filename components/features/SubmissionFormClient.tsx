'use client';

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  BookMarked,
  BookOpen,
  Building2,
  CheckCircle2,
  FileText,
  FileType,
  GraduationCap,
  Mail,
  Plus,
  Tag,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePlatform } from '@/context/PlatformContext';
import { getApiErrorMessage } from '@/lib/axios';
import { submissionService } from '@/services/submissionService';
import { Input, Select, TextArea } from '@/components/forms/Field';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const ARTICLE_TYPE_MAP: Record<string, string> = {
  'Research article': 'research_article',
  'Review article': 'review_article',
  'Case study': 'case_study',
  'Short communication': 'short_communication',
};

const FALLBACK_CATEGORIES = [
  'Computer science',
  'Engineering & technology',
  'Medicine & health',
  'Environmental science',
  'Social sciences',
  'Business & management',
];

const FALLBACK_JOURNALS = [
  'CAMNOI Journal of Science & Technology',
  'CAMNOI Journal of Social Sciences',
  'CAMNOI Journal of Health & Environment',
];

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB (matches API max:20480)
const MAX_SUPPLEMENTARY_FILES = 5;

interface CoAuthorDraft {
  full_name: string;
  email: string;
  institution: string;
  department: string;
  orcid: string;
}

interface SubmissionDraft {
  title: string;
  abstract: string;
  keywords: string;
  category: string;
  authorName: string;
  authorEmail: string;
  institution: string;
  department: string;
  orcid: string;
  coAuthors: CoAuthorDraft[];
  journal: string;
  articleType: string;
  funding: string;
  conflicts: string;
  ethics: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-1">
      <h2 className="text-xl font-semibold tracking-tight text-ink">{title}</h2>
      <p className="text-sm text-muted">{description}</p>
    </div>
  );
}

export function SubmissionFormClient() {
  const { user, isAuthenticated, hasActiveSubscription, isLoading } = useAuth();
  const { journals, disciplines } = usePlatform();

  const formRef = useRef<HTMLFormElement>(null);
  const manuscriptInputRef = useRef<HTMLInputElement>(null);
  const supplementaryInputRef = useRef<HTMLInputElement>(null);

  const [manuscriptFile, setManuscriptFile] = useState<File | null>(null);
  const [supplementaryFiles, setSupplementaryFiles] = useState<File[]>([]);
  const [isDraggingManuscript, setIsDraggingManuscript] = useState(false);
  const [manuscriptError, setManuscriptError] = useState<string | null>(null);
  const [supplementaryError, setSupplementaryError] = useState<string | null>(null);

  const [coAuthors, setCoAuthors] = useState<CoAuthorDraft[]>([]);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [draftKeySuffix, setDraftKeySuffix] = useState(0);
  const [loadedDraft, setLoadedDraft] = useState<SubmissionDraft | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedPaperCode, setSubmittedPaperCode] = useState<string | null>(null);

  const draftStorageKey = `camnoi_submission_draft_${user?.id ?? 'guest'}`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(draftStorageKey);
        if (!saved) return;
        const parsed = JSON.parse(saved) as SubmissionDraft;
        setLoadedDraft(parsed);
        if (Array.isArray(parsed.coAuthors)) {
          setCoAuthors(parsed.coAuthors);
        }
        setDraftKeySuffix((prev) => prev + 1);
      } catch {
        // Ignore malformed draft
      }
    });
  }, [draftStorageKey]);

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
        <h2 className="text-xl font-semibold">Researcher Plan Required</h2>
        <p className="text-muted">
          An active Researcher ($1/yr) or Institutional ($5/yr) plan is required to submit research papers for peer review.
        </p>
        <div>
          <Button href="/subscriptions">Activate Researcher plan</Button>
        </div>
      </Card>
    );
  }

  if (submittedPaperCode !== null) {
    return (
      <Card className="space-y-4 p-8">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="size-7 shrink-0 text-emerald-600" aria-hidden />
          <div role="status">
            <h2 className="text-xl font-semibold">Paper submitted</h2>
            <p className="mt-1 text-muted">
              Your manuscript is now with the editorial team. Submission is not a guarantee of publication.
            </p>
          </div>
        </div>
        <div className="rounded-md border border-line bg-surface p-4 text-sm">
          <span className="font-medium text-ink">Paper Code:</span>{' '}
          <code className="font-semibold text-brand">{submittedPaperCode}</code>
        </div>
      </Card>
    );
  }

  const categoryOptions = disciplines.length > 0 ? disciplines.map((d) => d.name) : FALLBACK_CATEGORIES;
  const journalOptions = journals.length > 0 ? journals.map((j) => j.name) : FALLBACK_JOURNALS;

  function handleSelectManuscript(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'pdf' && ext !== 'docx') {
      setManuscriptError('Only PDF or DOCX files are accepted.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setManuscriptError('Manuscript file must not exceed 20 MB.');
      return;
    }
    setManuscriptError(null);
    setManuscriptFile(file);
    if (manuscriptInputRef.current) manuscriptInputRef.current.value = '';
  }

  function handleDropManuscript(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDraggingManuscript(false);
    if (isSubmitting) return;
    handleSelectManuscript(event.dataTransfer.files);
  }

  function handleAddSupplementary(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setSupplementaryError(null);
    const incoming = Array.from(fileList);

    const oversized = incoming.find((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (oversized) {
      setSupplementaryError(`"${oversized.name}" exceeds the 20 MB limit per file.`);
      return;
    }

    const existingKeys = new Set(supplementaryFiles.map((f) => `${f.name}-${f.size}`));
    const merged = [...supplementaryFiles, ...incoming.filter((f) => !existingKeys.has(`${f.name}-${f.size}`))];

    if (merged.length > MAX_SUPPLEMENTARY_FILES) {
      setSupplementaryError(`You can attach at most ${MAX_SUPPLEMENTARY_FILES} supplementary files.`);
      setSupplementaryFiles(merged.slice(0, MAX_SUPPLEMENTARY_FILES));
    } else {
      setSupplementaryFiles(merged);
    }

    if (supplementaryInputRef.current) supplementaryInputRef.current.value = '';
  }

  function addCoAuthor() {
    setCoAuthors((prev) => [...prev, { full_name: '', email: '', institution: '', department: '', orcid: '' }]);
  }

  function updateCoAuthor(index: number, field: keyof CoAuthorDraft, value: string) {
    setCoAuthors((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  function removeCoAuthor(index: number) {
    setCoAuthors((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSaveDraft() {
    if (!formRef.current || typeof window === 'undefined') return;
    const raw = new FormData(formRef.current);
    const draft: SubmissionDraft = {
      title: String(raw.get('title') ?? ''),
      abstract: String(raw.get('abstract') ?? ''),
      keywords: String(raw.get('keywords') ?? ''),
      category: String(raw.get('category') ?? ''),
      authorName: String(raw.get('authorName') ?? ''),
      authorEmail: String(raw.get('authorEmail') ?? ''),
      institution: String(raw.get('institution') ?? ''),
      department: String(raw.get('department') ?? ''),
      orcid: String(raw.get('orcid') ?? ''),
      coAuthors,
      journal: String(raw.get('journal') ?? ''),
      articleType: String(raw.get('articleType') ?? ''),
      funding: String(raw.get('funding') ?? ''),
      conflicts: String(raw.get('conflicts') ?? ''),
      ethics: String(raw.get('ethics') ?? ''),
    };
    window.localStorage.setItem(draftStorageKey, JSON.stringify(draft));
    setDraftNotice('Draft saved locally. Note: attached files must be re-selected if you leave this page.');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setManuscriptError(null);
    setDraftNotice(null);

    if (!manuscriptFile) {
      setManuscriptError('Please upload your manuscript file (PDF or DOCX).');
      document.getElementById('manuscript-dropzone')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const rawFormData = new FormData(event.currentTarget);
    const payload = new FormData();

    const journalName = String(rawFormData.get('journal') ?? '');
    const disciplineName = String(rawFormData.get('category') ?? '');
    const journalId = journals.find((j) => j.name === journalName)?.id ?? journals[0]?.id ?? 1;
    const disciplineId = disciplines.find((d) => d.name === disciplineName)?.id ?? disciplines[0]?.id ?? 1;

    payload.append('journal_id', String(journalId));
    payload.append('discipline_id', String(disciplineId));
    payload.append('title', String(rawFormData.get('title') ?? ''));
    payload.append('abstract', String(rawFormData.get('abstract') ?? ''));
    payload.append('keywords', String(rawFormData.get('keywords') ?? ''));
    payload.append(
      'article_type',
      ARTICLE_TYPE_MAP[String(rawFormData.get('articleType') ?? '')] ?? 'research_article',
    );

    payload.append('author_name', String(rawFormData.get('authorName') ?? ''));
    payload.append('author_email', String(rawFormData.get('authorEmail') ?? ''));
    payload.append('institution', String(rawFormData.get('institution') ?? ''));
    payload.append('department', String(rawFormData.get('department') ?? ''));

    const orcid = String(rawFormData.get('orcid') ?? '').trim();
    if (orcid) payload.append('orcid', orcid);

    coAuthors.forEach((coAuthor, index) => {
      if (coAuthor.full_name.trim() && coAuthor.email.trim() && coAuthor.institution.trim()) {
        payload.append(`co_authors[${index}][full_name]`, coAuthor.full_name.trim());
        payload.append(`co_authors[${index}][email]`, coAuthor.email.trim());
        payload.append(`co_authors[${index}][institution]`, coAuthor.institution.trim());
        if (coAuthor.department.trim()) {
          payload.append(`co_authors[${index}][department]`, coAuthor.department.trim());
        }
        if (coAuthor.orcid.trim()) {
          payload.append(`co_authors[${index}][orcid]`, coAuthor.orcid.trim());
        }
      }
    });

    payload.append('manuscript', manuscriptFile);
    supplementaryFiles.forEach((file) => {
      payload.append('supplementary[]', file);
    });

    payload.append('funding_declaration', String(rawFormData.get('funding') ?? ''));
    payload.append('conflict_declaration', String(rawFormData.get('conflicts') ?? ''));
    payload.append('ethics_declaration', String(rawFormData.get('ethics') ?? ''));
    payload.append('originality_confirmed', rawFormData.get('originality') ? '1' : '0');
    payload.append('author_approval_confirmed', rawFormData.get('authorApproval') ? '1' : '0');
    payload.append('ethics_confirmed', rawFormData.get('ethicsCompliance') ? '1' : '0');

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      const submission = await submissionService.create(payload, (percent) => {
        setUploadProgress(percent);
      });
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(draftStorageKey);
      }
      setSubmittedPaperCode(submission.paper_code);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
      setUploadProgress(null);
    }
  }

  return (
    <form ref={formRef} key={draftKeySuffix} onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      <div className="rounded-lg border border-line bg-white px-4 py-3 text-sm text-muted">
        All sections are on this page. Fields marked <span className="font-medium text-rose-500">*</span> are required.
      </div>

      {errorMessage && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {/* 1. Manuscript details */}
      <Card className="space-y-5 p-6 sm:p-8">
        <SectionHeader
          title="Manuscript details"
          description="Tell us about your work and help the right readers discover it."
        />
        <div className="space-y-5">
          <Input
            name="title"
            label="Paper title"
            icon={BookOpen}
            required
            defaultValue={loadedDraft?.title ?? ''}
            placeholder="Enter the full title of your research paper"
          />
          <TextArea
            name="abstract"
            label="Abstract"
            required
            rows={5}
            defaultValue={loadedDraft?.abstract ?? ''}
            placeholder="Summarize your research question, methods, key findings, and contribution."
            hint="Provide a concise, self-contained summary of your work."
          />
          <Input
            name="keywords"
            label="Keywords"
            icon={Tag}
            required
            defaultValue={loadedDraft?.keywords ?? ''}
            placeholder="e.g., machine learning, public health, sustainability"
            hint="Separate keywords with commas."
          />
          <Select
            name="category"
            label="Research category"
            icon={Tag}
            required
            defaultValue={loadedDraft?.category ?? ''}
            placeholder="Select a research discipline"
            options={categoryOptions}
          />
        </div>
      </Card>

      {/* 2. Author information */}
      <Card className="space-y-5 p-6 sm:p-8">
        <SectionHeader
          title="Author information"
          description="Add the corresponding author's details exactly as they should appear in your publication."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            name="authorName"
            label="Author name"
            icon={User}
            required
            defaultValue={loadedDraft?.authorName || user?.name || ''}
            placeholder="Full name"
          />
          <Input
            name="authorEmail"
            label="Email address"
            icon={Mail}
            type="email"
            required
            defaultValue={loadedDraft?.authorEmail || user?.email || ''}
            placeholder="name@university.edu"
          />
          <Input
            name="institution"
            label="University / institution"
            icon={Building2}
            required
            defaultValue={loadedDraft?.institution ?? ''}
            placeholder="Your institution"
          />
          <Input
            name="department"
            label="Department"
            icon={GraduationCap}
            required
            defaultValue={loadedDraft?.department ?? ''}
            placeholder="Your department"
          />
          <Input
            name="orcid"
            label="ORCID iD"
            icon={BadgeCheck}
            defaultValue={loadedDraft?.orcid ?? ''}
            placeholder="0000-0000-0000-0000"
            pattern="\d{4}-\d{4}-\d{4}-\d{3}[\dX]"
            hint="Your ORCID iD connects your research to your unique researcher identity."
            wrapperClassName="sm:col-span-2"
          />
        </div>

        {coAuthors.length > 0 && (
          <div className="space-y-4 border-t border-line pt-4">
            {coAuthors.map((coAuthor, index) => (
              <div key={index} className="space-y-4 rounded-lg border border-line bg-surface/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink">Co-author {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeCoAuthor(index)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                    Remove
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full name"
                    icon={User}
                    required
                    value={coAuthor.full_name}
                    onChange={(e) => updateCoAuthor(index, 'full_name', e.target.value)}
                    placeholder="Full name"
                  />
                  <Input
                    label="Email address"
                    icon={Mail}
                    type="email"
                    required
                    value={coAuthor.email}
                    onChange={(e) => updateCoAuthor(index, 'email', e.target.value)}
                    placeholder="name@university.edu"
                  />
                  <Input
                    label="University / institution"
                    icon={Building2}
                    required
                    value={coAuthor.institution}
                    onChange={(e) => updateCoAuthor(index, 'institution', e.target.value)}
                    placeholder="Institution"
                  />
                  <Input
                    label="Department"
                    icon={GraduationCap}
                    value={coAuthor.department}
                    onChange={(e) => updateCoAuthor(index, 'department', e.target.value)}
                    placeholder="Department (optional)"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={addCoAuthor}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark"
          >
            <Plus className="size-4" aria-hidden />
            Add co-author
          </button>
        </div>
      </Card>

      {/* 3. Manuscript & supplementary files */}
      <Card className="space-y-5 p-6 sm:p-8">
        <SectionHeader
          title="Manuscript & supplementary files"
          description="Upload a complete, readable manuscript and any supporting research materials."
        />

        <div
          id="manuscript-dropzone"
          onDragOver={(e) => {
            e.preventDefault();
            if (!isSubmitting) setIsDraggingManuscript(true);
          }}
          onDragLeave={() => setIsDraggingManuscript(false)}
          onDrop={handleDropManuscript}
          className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center transition-colors ${
            manuscriptError
              ? 'border-red-400 bg-red-50/40'
              : isDraggingManuscript
                ? 'border-brand bg-brand-soft/60'
                : 'border-line bg-surface/50'
          }`}
        >
          <input
            ref={manuscriptInputRef}
            type="file"
            accept=".pdf,.docx"
            disabled={isSubmitting}
            onChange={(e) => handleSelectManuscript(e.target.files)}
            className="sr-only"
          />
          <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
            <Upload className="size-5" aria-hidden />
          </span>
          <p className="text-sm font-semibold text-ink">
            Upload your manuscript <span className="text-rose-500 text-[18px]">*</span>
          </p>
          <p className="mt-1 text-xs text-muted">Drag and drop a PDF or DOCX, or browse files (max 20 MB)</p>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => manuscriptInputRef.current?.click()}
            className="mt-4 px-4 py-2 text-sm"
          >
            Browse files
          </Button>
        </div>

        {manuscriptError && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {manuscriptError}
          </p>
        )}

        {manuscriptFile && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                <FileText className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{manuscriptFile.name}</p>
                <p className="text-xs text-muted">{formatBytes(manuscriptFile.size)}</p>
              </div>
            </div>
            {!isSubmitting && (
              <button
                type="button"
                onClick={() => setManuscriptFile(null)}
                className="rounded p-1 text-muted hover:bg-surface hover:text-ink"
                aria-label="Remove manuscript file"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
        )}

        <div className="rounded-lg border border-line bg-surface/50 px-4 py-3.5">
          <input
            ref={supplementaryInputRef}
            type="file"
            multiple
            disabled={isSubmitting}
            onChange={(e) => handleAddSupplementary(e.target.files)}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">Supplementary files (optional)</p>
              <p className="text-xs text-muted">Datasets, figures, appendices, or supporting documents.</p>
            </div>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => supplementaryInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark disabled:opacity-60"
            >
              <Plus className="size-4" aria-hidden />
              Add files
            </button>
          </div>

          {supplementaryError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {supplementaryError}
            </p>
          )}

          {supplementaryFiles.length > 0 && (
            <ul className="mt-3 space-y-2 border-t border-line pt-3">
              {supplementaryFiles.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-md border border-line bg-white px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="size-4 shrink-0 text-brand" aria-hidden />
                    <span className="truncate text-sm text-ink">{file.name}</span>
                    <span className="shrink-0 text-xs text-muted">({formatBytes(file.size)})</span>
                  </div>
                  {!isSubmitting && (
                    <button
                      type="button"
                      onClick={() => setSupplementaryFiles((prev) => prev.filter((_, i) => i !== index))}
                      className="rounded p-1 text-muted hover:bg-surface hover:text-ink"
                      aria-label={`Remove ${file.name}`}
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      {/* 4. Publication preferences */}
      <Card className="space-y-5 p-6 sm:p-8">
        <SectionHeader
          title="Publication preferences"
          description="Choose the destination and format that best fit your research."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            name="journal"
            label="Target journal"
            icon={BookMarked}
            required
            defaultValue={loadedDraft?.journal ?? ''}
            placeholder="Select a journal"
            options={journalOptions}
          />
          <Select
            name="articleType"
            label="Publication type"
            icon={FileType}
            required
            defaultValue={loadedDraft?.articleType ?? ''}
            placeholder="Select an article type"
            options={Object.keys(ARTICLE_TYPE_MAP)}
          />
        </div>
      </Card>

      {/* 5. Funding, interests & ethics */}
      <Card className="space-y-5 p-6 sm:p-8">
        <SectionHeader
          title="Funding, interests & ethics"
          description="Transparency supports the credibility and integrity of your research."
        />
        <div className="space-y-5">
          <TextArea
            name="funding"
            label="Research funding"
            required
            rows={4}
            defaultValue={loadedDraft?.funding ?? ''}
            placeholder='List funding organizations and grant numbers, or enter "No external funding".'
          />
          <TextArea
            name="conflicts"
            label="Conflict of interest"
            required
            rows={4}
            defaultValue={loadedDraft?.conflicts ?? ''}
            placeholder='Declare any competing interests, or enter "The authors declare no competing interests".'
          />
          <TextArea
            name="ethics"
            label="Ethical approval / declaration"
            required
            rows={4}
            defaultValue={loadedDraft?.ethics ?? ''}
            placeholder="Provide the ethics committee name, approval reference, and consent details where applicable."
            hint="If approval was not required, explain why your research is exempt."
          />
        </div>

        <div className="space-y-3 pt-1">
          <label className="flex items-start gap-3 text-sm text-ink">
            <input type="checkbox" name="originality" required className="mt-0.5 size-4 shrink-0 accent-brand" />
            <span>
              I confirm that this work is original and is not under consideration by another journal.{' '}
              <span className="text-rose-500 text-[18px]">*</span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input type="checkbox" name="authorApproval" required className="mt-0.5 size-4 shrink-0 accent-brand" />
            <span>
              All authors have approved this submission and their listed contributions and affiliations.{' '}
              <span className="text-rose-500 text-[18px]">*</span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input type="checkbox" name="ethicsCompliance" required className="mt-0.5 size-4 shrink-0 accent-brand" />
            <span>
              Applicable ethical standards, informed consent, and research permissions have been met.{' '}
              <span className="text-rose-500 text-[18px]">*</span>
            </span>
          </label>
        </div>
      </Card>

      {/* 6. Final review */}
      <Card className="space-y-5 p-6 sm:p-8">
        <SectionHeader
          title="Final review"
          description="Take a moment to check your submission before sending it to the editorial team."
        />

        <div className="rounded-lg border border-line bg-surface/70 p-4 text-sm">
          <p className="font-semibold text-ink">Please confirm that you have:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            <li>Reviewed your title, abstract, and keywords</li>
            <li>Verified author details and publication preferences</li>
            <li>Attached the correct manuscript and supporting files</li>
            <li>Completed funding, competing interests, and ethical declarations</li>
          </ul>
        </div>

        <label className="flex items-start gap-3 text-sm font-medium text-ink">
          <input type="checkbox" name="agreement" required className="mt-0.5 size-4 shrink-0 accent-brand" />
          <span>
            I have reviewed my submission and agree to the author guidelines and publishing policies.{' '}
            <span className="text-rose-500 text-[18px]">*</span>
          </span>
        </label>

        <div className="rounded-lg border border-line bg-surface/70 p-4 text-sm">
          <p className="font-semibold text-ink">Submission is not a guarantee of publication.</p>
          <p className="mt-1 text-muted">
            Your manuscript will undergo independent editorial assessment and, where appropriate, peer review. Payment
            does not influence the acceptance decision.
          </p>
        </div>

        {isSubmitting && uploadProgress !== null && (
          <div className="rounded-lg border border-line bg-surface p-4" role="status" aria-live="polite">
            <div className="mb-2 flex items-center justify-between text-sm font-medium">
              <span className="text-ink">
                {uploadProgress < 100 ? 'Uploading manuscript & documents...' : 'Finalizing submission...'}
              </span>
              <span className="text-rose-500 text-[18px]">{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full ovDataTableToolbarPropserflow-hidden rounded-full bg-white">
              <div
                className="h-full bg-rose-500 text-[18px] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {draftNotice && (
          <p role="status" className="text-sm text-emerald-700">
            {draftNotice}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <p className="text-sm text-muted">You can save your work and return later.</p>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={handleSaveDraft}>
              Save draft
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting paper...' : 'Submit paper'}
              <ArrowUpRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </Card>
    </form>
  );
}
