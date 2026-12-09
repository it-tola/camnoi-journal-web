"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Quote, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ResearchPaperActionsProps {
  slug: string;
  title: string;
  authors: string;
  journal: string;
  publishedOn: string;
  doi: string;
  hasPdf?: boolean;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export function ResearchPaperActions({
  slug,
  title,
  authors,
  journal,
  publishedOn,
  doi,
  hasPdf = false,
}: ResearchPaperActionsProps) {
  const [showCiteModal, setShowCiteModal] = useState(false);
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const year = publishedOn.match(/\d{4}/)?.[0] ?? "2026";
  const apa = `${authors} (${year}). ${title}. ${journal}. https://doi.org/${doi}`;
  const ieee = `${authors}, "${title}," ${journal}, ${year}, doi: ${doi}.`;
  const bibtex = `@article{camnoi_${year},\n  title={${title}},\n  author={${authors}},\n  journal={${journal}},\n  year={${year}},\n  doi={${doi}}\n}`;

  const pdfUrl = `${API_BASE_URL}/publications/${slug}/pdf`;

  function handleViewPdf() {
    if (hasPdf) {
      window.open(pdfUrl, "_blank", "noopener,noreferrer");
      return;
    }
    window.print();
  }

  async function copyCitation(format: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2000);
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="button" onClick={handleViewPdf}>
          <ExternalLink className="size-4" aria-hidden />
          {hasPdf ? "View PDF" : "Print / Save PDF"}
        </Button>
        <Button type="button" variant="outline" onClick={() => setShowCiteModal(true)}>
          <Quote className="size-4" aria-hidden />
          Cite this paper
        </Button>
      </div>

      {showCiteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-xl rounded-md border border-line bg-white p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-semibold text-ink">Cite this paper</h2>
              <button
                type="button"
                aria-label="Close citation dialog"
                onClick={() => setShowCiteModal(false)}
                className="rounded-md p-1 text-muted hover:bg-surface"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {[
                { label: "APA", text: apa },
                { label: "IEEE", text: ieee },
                { label: "BibTeX", text: bibtex },
              ].map((item) => (
                <div key={item.label} className="rounded-md border border-line bg-surface p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-ink">{item.label}</span>
                    <button
                      type="button"
                      onClick={() => void copyCitation(item.label, item.text)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-base font-medium text-brand hover:bg-brand-soft"
                    >
                      {copiedFormat === item.label ? (
                        <>
                          <Check className="size-4" aria-hidden />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-4" aria-hidden />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap wrap-break-word font-mono text-base text-muted">{item.text}</pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
