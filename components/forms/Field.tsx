'use client';

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';

interface FieldWrapperProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}

function FieldWrapper({ id, label, required, hint, className = '', children }: FieldWrapperProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-rose-500 text-[18px]">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}

const baseControlClass =
  'w-full rounded-lg border border-line bg-white py-2.5 pl-11 text-base text-ink placeholder:text-slate-400 transition-colors focus:border-brand focus:outline-none';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  hint?: string;
  wrapperClassName?: string;
}

export function Input({ label, icon: Icon, hint, id, className = '', wrapperClassName = '', ...props }: InputProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <FieldWrapper id={inputId} label={label} required={props.required} hint={hint} className={wrapperClassName}>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
          <Icon className="size-5" aria-hidden />
        </span>
        <input id={inputId} className={`${baseControlClass} pr-4 ${className}`} {...props} />
      </div>
    </FieldWrapper>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  icon: LucideIcon;
  options: string[];
  placeholder?: string;
  hint?: string;
  wrapperClassName?: string;
}

export function Select({
  label,
  icon: Icon,
  options,
  placeholder = 'Select an option',
  hint,
  id,
  className = '',
  wrapperClassName = '',
  ...props
}: SelectProps) {
  const selectId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <FieldWrapper id={selectId} label={label} required={props.required} hint={hint} className={wrapperClassName}>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
          <Icon className="size-5" aria-hidden />
        </span>
        <select
          id={selectId}
          defaultValue=""
          className={`${baseControlClass} appearance-none pr-10 ${className}`}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted">
          <ChevronDown className="size-4" aria-hidden />
        </span>
      </div>
    </FieldWrapper>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  // icon: LucideIcon;
  hint?: string;
  wrapperClassName?: string;
}

export function TextArea({
  label,
  hint,
  id,
  rows = 4,
  className = '',
  wrapperClassName = '',
  ...props
}: TextareaProps) {
  const textareaId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <FieldWrapper id={textareaId} label={label} required={props.required} hint={hint} className={wrapperClassName}>
      <div className="relative">
        <textarea id={textareaId} rows={rows} className={`${baseControlClass} pl-4! pr-4 ${className}`} {...props} />
      </div>
    </FieldWrapper>
  );
}
