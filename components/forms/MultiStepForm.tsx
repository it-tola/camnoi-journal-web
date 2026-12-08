"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import type { FormStep } from "@/lib/forms/types";
import { getApiErrorMessage } from "@/lib/axios";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DetailList, type DetailItem } from "@/components/ui/DetailList";
import { FieldControl } from "./FieldControl";

interface MultiStepFormProps {
  steps: FormStep[];
  submitLabel: string;
  agreementLabel: string;
  successTitle: string;
  successMessage: string;
  onSubmitForm?: (formData: FormData) => Promise<ReactNode | void>;
}

export function MultiStepForm({
  steps,
  submitLabel,
  agreementLabel,
  successTitle,
  successMessage,
  onSubmitForm,
}: MultiStepFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [reviewItems, setReviewItems] = useState<DetailItem[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successExtra, setSuccessExtra] = useState<ReactNode>(null);

  const reviewStepIndex = steps.length;
  const isReviewStep = activeStepIndex === reviewStepIndex;
  const stepTitles = [...steps.map(({ title }) => title), "Review & submit"];

  function isActiveStepValid(): boolean {
    const stepElement = formRef.current?.querySelector(`[data-step="${activeStepIndex}"]`);
    const controls = Array.from(stepElement?.querySelectorAll<HTMLInputElement>("input, select, textarea") ?? []);
    return controls.every((control) => control.reportValidity());
  }

  function collectReviewItems(): DetailItem[] {
    const formData = new FormData(formRef.current!);
    return steps
      .flatMap(({ fields }) => fields)
      .filter(({ kind }) => kind !== "checkbox")
      .map(({ name, label }) => {
        const value = formData.get(name);
        const text = value instanceof File ? value.name : String(value ?? "");
        return { label, value: text || "Not provided" };
      });
  }

  function goToNextStep() {
    if (!isActiveStepValid()) return;
    if (activeStepIndex + 1 === reviewStepIndex) setReviewItems(collectReviewItems());
    setActiveStepIndex((index) => index + 1);
    formRef.current?.scrollIntoView({ block: "start" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isReviewStep) return goToNextStep();

    setErrorMessage(null);
    if (!onSubmitForm) {
      setIsSubmitted(true);
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData(formRef.current!);
      const extra = await onSubmitForm(formData);
      if (extra) setSuccessExtra(extra);
      setIsSubmitted(true);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <Card className="space-y-4 p-8">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="size-7 shrink-0 text-emerald-600" aria-hidden />
          <div role="status">
            <h2 className="text-xl font-semibold">{successTitle}</h2>
            <p className="mt-1 text-muted">{successMessage}</p>
          </div>
        </div>
        {successExtra}
      </Card>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="scroll-mt-32">
      <ol className="mb-6 flex flex-wrap gap-x-6 gap-y-3">
        {stepTitles.map((title, index) => {
          const isDone = index < activeStepIndex;
          const isCurrent = index === activeStepIndex;
          return (
            <li key={title} aria-current={isCurrent ? "step" : undefined} className={`flex items-center gap-2 ${isCurrent ? "font-semibold text-ink" : "text-muted"}`}>
              <span className={`flex size-7 items-center justify-center rounded-full border ${isDone ? "border-brand bg-brand text-white" : isCurrent ? "border-brand text-brand" : "border-line"}`}>
                {isDone ? <Check className="size-4" aria-hidden /> : index + 1}
              </span>
              {title}
            </li>
          );
        })}
      </ol>

      <Card className="p-6 sm:p-8">
        {errorMessage && (
          <div role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {steps.map(({ id, title, description, fields }, index) => (
          <div key={id} data-step={index} hidden={index !== activeStepIndex}>
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="mt-1 text-muted">{description}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {fields.map((field) => <FieldControl key={field.name} field={field} />)}
            </div>
          </div>
        ))}

        <div data-step={reviewStepIndex} hidden={!isReviewStep}>
          <h2 className="text-2xl font-semibold tracking-tight">Review & submit</h2>
          <p className="mt-1 text-muted">Check your details before sending them.</p>
          <div className="mt-4"><DetailList items={reviewItems} /></div>
          <label className="mt-6 flex items-start gap-3">
            <input type="checkbox" required className="mt-1 size-5 accent-brand" />
            <span>{agreementLabel} <span className="text-brand">*</span></span>
          </label>
        </div>

        <div className="mt-8 flex justify-between gap-3 border-t border-line pt-6">
          {activeStepIndex > 0 ? (
            <Button variant="outline" disabled={isSubmitting} onClick={() => setActiveStepIndex((index) => index - 1)}>
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isReviewStep ? (isSubmitting ? "Submitting..." : submitLabel) : "Continue"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
