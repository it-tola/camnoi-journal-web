import type { FormStep } from "./types";

export const registrationSteps: FormStep[] = [
  { id: "participant", title: "Participant details", description: "Tell us who is attending.", fields: [
    { name: "fullName", label: "Full name", kind: "text", required: true },
    { name: "email", label: "Email address", kind: "email", required: true },
    { name: "institution", label: "Institution / organization", kind: "text", required: true },
    { name: "country", label: "Country", kind: "text", required: true },
  ] },
  { id: "attendance", title: "Attendance", description: "Choose how you will join the conference.", fields: [
    { name: "participantCategory", label: "Participant category", kind: "select", required: true, options: ["Student", "Academic", "Industry", "Online participant"] },
    { name: "attendanceMode", label: "Attendance mode", kind: "select", required: true, options: ["On-site in Phnom Penh", "Online"] },
    { name: "paperId", label: "Paper ID (if presenting)", kind: "text", placeholder: "e.g., CN-1042" },
    { name: "privacyConsent", label: "I agree to the conference privacy and publishing policies.", kind: "checkbox", required: true },
  ] },
];
