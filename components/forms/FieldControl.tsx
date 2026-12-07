import type { FieldDefinition } from "@/lib/forms/types";

function FieldInput({ field }: { field: FieldDefinition }) {
  const { name, kind, required, placeholder, options, pattern, accept, isMultiple } = field;
  switch (kind) {
    case "textarea":
      return <textarea id={name} name={name} required={required} rows={5} placeholder={placeholder} className="input-control" />;
    case "select":
      return (
        <select id={name} name={name} required={required} defaultValue="" className="input-control">
          <option value="" disabled>Select an option</option>
          {options?.map((option) => <option key={option}>{option}</option>)}
        </select>
      );
    case "file":
      return <input id={name} name={name} type="file" required={required} accept={accept} multiple={isMultiple} className="input-control file:mr-4 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:font-medium file:text-brand" />;
    default:
      return <input id={name} name={name} type={kind} required={required} placeholder={placeholder} pattern={pattern} className="input-control" />;
  }
}

export function FieldControl({ field }: { field: FieldDefinition }) {
  const { name, label, kind, required, hint, isFullWidth } = field;

  if (kind === "checkbox") {
    return (
      <label className="flex items-start gap-3 sm:col-span-2">
        <input type="checkbox" name={name} required={required} className="mt-1 size-5 accent-brand" />
        <span>{label}{required && <span className="text-brand"> *</span>}</span>
      </label>
    );
  }

  return (
    <div className={isFullWidth ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}{required && <span className="text-brand"> *</span>}
      </label>
      <FieldInput field={field} />
      {hint && <p className="mt-2 text-muted">{hint}</p>}
    </div>
  );
}
