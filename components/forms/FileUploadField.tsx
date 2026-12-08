'use client';

import { useRef, useState, type DragEvent } from 'react';
import { CheckCircle2, FileText, UploadCloud, X } from 'lucide-react';

interface FileUploadFieldProps {
  id: string;
  label: string;
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  hint?: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
  uploadProgress?: number | null;
  error?: string | null;
  disabled?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileUploadField({
  id,
  label,
  accept,
  multiple = false,
  required = false,
  hint,
  files,
  onFilesChange,
  uploadProgress = null,
  error = null,
  disabled = false,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function addFiles(incoming: FileList | null) {
    if (!incoming || incoming.length === 0) return;
    const list = Array.from(incoming);
    if (multiple) {
      const existingKeys = new Set(files.map((f) => `${f.name}-${f.size}`));
      const next = [...files, ...list.filter((f) => !existingKeys.has(`${f.name}-${f.size}`))];
      onFilesChange(next);
    } else {
      onFilesChange([list[0]]);
    }
    if (inputRef.current) inputRef.current.value = '';
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    addFiles(event.dataTransfer.files);
  }

  function removeFile(index: number) {
    onFilesChange(files.filter((_, i) => i !== index));
  }

  const isUploading = uploadProgress !== null && files.length > 0;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-brand">*</span>}
      </label>

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-6 text-center transition-colors ${
          error
            ? 'border-red-400 bg-red-50/40'
            : isDragging
              ? 'border-brand bg-brand-soft/60'
              : 'border-line bg-surface/60 hover:border-brand/60 hover:bg-brand-soft/30'
        } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => addFiles(e.target.files)}
          className="sr-only"
        />

        <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
          <UploadCloud className="size-5" aria-hidden />
        </span>
        <p className="text-sm font-medium text-ink">
          <span className="text-brand">Click to upload</span> or drag and drop
        </p>
        <p className="mt-1 text-xs text-muted">
          {accept ? `Accepted formats: ${accept.replaceAll(',', ', ')}` : 'Any supporting document or dataset'}
          {multiple ? ' (multiple files allowed)' : ''}
        </p>
      </div>

      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="rounded-lg border border-line bg-white px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                    <FileText className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                    <p className="text-xs text-muted">{formatBytes(file.size)}</p>
                  </div>
                </div>

                {isUploading ? (
                  <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-brand">
                    {uploadProgress >= 100 ? (
                      <>
                        <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />
                        <span className="text-emerald-700">Uploaded</span>
                      </>
                    ) : (
                      <span>{uploadProgress}%</span>
                    )}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    aria-label={`Remove ${file.name}`}
                    disabled={disabled}
                    className="rounded p-1 text-muted transition-colors hover:bg-surface hover:text-ink"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                )}
              </div>

              {isUploading && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    className={`h-full transition-all duration-200 ${
                      uploadProgress >= 100 ? 'bg-emerald-600' : 'bg-brand'
                    }`}
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
