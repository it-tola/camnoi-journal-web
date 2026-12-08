import type { FormStep } from "./types";

export const submissionSteps: FormStep[] = [
  { id: "manuscript", title: "Manuscript details", description: "Tell us about your work so the right readers can discover it.", fields: [
    { name: "title", label: "Paper title", kind: "text", required: true, placeholder: "Enter the full title of your research paper", isFullWidth: true },
    { name: "abstract", label: "Abstract", kind: "textarea", required: true, placeholder: "Summarize your question, methods, key findings, and contribution.", hint: "A concise, self-contained summary of your work.", isFullWidth: true },
    { name: "keywords", label: "Keywords", kind: "text", required: true, placeholder: "e.g., machine learning, public health", hint: "Separate keywords with commas." },
    { name: "category", label: "Research category", kind: "select", required: true, options: ["Computer science", "Engineering & technology", "Medicine & health", "Environmental science", "Social sciences", "Business & management"] },
  ] },
  { id: "authors", title: "Author information", description: "Add the corresponding author exactly as they should appear in the publication.", fields: [
    { name: "authorName", label: "Author name", kind: "text", required: true, placeholder: "Full name" },
    { name: "authorEmail", label: "Email address", kind: "email", required: true, placeholder: "name@university.edu" },
    { name: "institution", label: "University / institution", kind: "text", required: true },
    { name: "department", label: "Department", kind: "text", required: true },
    { name: "orcid", label: "ORCID iD", kind: "text", placeholder: "0000-0000-0000-0000", pattern: "\\d{4}-\\d{4}-\\d{4}-\\d{3}[\\dX]", hint: "Connects your research to your researcher identity." },
    { name: "coAuthors", label: "Co-authors (optional)", kind: "textarea", placeholder: "One per line: name, email, institution", isFullWidth: true },
  ] },
  { id: "files", title: "Manuscript & files", description: "Upload a complete, readable manuscript and any supporting materials.", fields: [
    { name: "manuscript", label: "Manuscript (PDF or DOCX)", kind: "file", required: true, accept: ".pdf,.docx", isFullWidth: true },
    { name: "supplementary", label: "Supplementary files (optional)", kind: "file", isMultiple: true, hint: "Datasets, figures, appendices, or supporting documents.", isFullWidth: true },
  ] },
  { id: "declarations", title: "Publication, funding & ethics", description: "Transparency supports the credibility and integrity of your research.", fields: [
    { name: "journal", label: "Target journal", kind: "select", required: true, options: [
      "CAMNOI Journal of Science & Technology",
      "CAMNOI Journal of Engineering & Energy",
      "CAMNOI Journal of Medicine & Public Health",
      "CAMNOI Journal of Health & Environment",
      "CAMNOI Journal of Social Sciences & Education",
      "CAMNOI Journal of Business & Innovation",
    ] },
    { name: "articleType", label: "Publication type", kind: "select", required: true, options: ["Research article", "Review article", "Case study", "Short communication"] },
    { name: "funding", label: "Research funding", kind: "textarea", required: true, placeholder: 'List funders and grant numbers, or enter "No external funding".', isFullWidth: true },
    { name: "conflicts", label: "Conflict of interest", kind: "textarea", required: true, placeholder: 'Declare competing interests, or enter "None declared".', isFullWidth: true },
    { name: "ethics", label: "Ethical approval / declaration", kind: "textarea", required: true, hint: "If approval was not required, explain why your research is exempt.", isFullWidth: true },
    { name: "originality", label: "This work is original and not under consideration by another journal.", kind: "checkbox", required: true },
    { name: "authorApproval", label: "All authors have approved this submission and their affiliations.", kind: "checkbox", required: true },
    { name: "ethicsCompliance", label: "Applicable ethical standards and research permissions have been met.", kind: "checkbox", required: true },
  ] },
];
