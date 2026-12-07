export type FieldKind = "text" | "email" | "textarea" | "select" | "file" | "checkbox";

export interface FieldDefinition {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  options?: string[];
  pattern?: string;
  accept?: string;
  isMultiple?: boolean;
  isFullWidth?: boolean;
}

export interface FormStep {
  id: string;
  title: string;
  description: string;
  fields: FieldDefinition[];
}
