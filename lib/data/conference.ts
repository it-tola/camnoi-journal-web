import { Bot, BrainCircuit, FlaskConical, Handshake, Leaf, RadioTower, ShieldCheck, Sprout, Zap } from "lucide-react";
import type { FeatureItem } from "@/components/ui/FeatureCard";
import type { DetailItem } from "@/components/ui/DetailList";

export const conference = {
  name: "CAMNOI Conference 2026",
  fullName: "2026 CAMNOI International Conference on Research, Innovation & Sustainable Development",
  tagline: "A peer-reviewed forum in Phnom Penh connecting researchers, industry, and policymakers across Southeast Asia.",
};

export const snapshotItems: DetailItem[] = [
  { label: "Dates", value: "18-20 December 2026" },
  { label: "Venue", value: "Phnom Penh, Cambodia" },
  { label: "Format", value: "Hybrid: on-site and online" },
  { label: "Registration closes", value: "14 December 2026" },
];

export const pillars: FeatureItem[] = [
  { icon: Zap, title: "Engineering & Energy", description: "Power systems, renewable energy, smart grids, and intelligent infrastructure." },
  { icon: BrainCircuit, title: "Computing & AI", description: "Machine learning, data science, cybersecurity, and software engineering." },
  { icon: RadioTower, title: "Communications", description: "Wireless networks, IoT, signal processing, and next-generation connectivity." },
];

export const objectives: FeatureItem[] = [
  { icon: FlaskConical, title: "Research & innovation", description: "High-impact technical tracks vetted by an international program committee." },
  { icon: Handshake, title: "Academic collaboration", description: "Cross-border workshops and keynote panels uniting universities and labs." },
  { icon: Leaf, title: "Sustainable development", description: "Solutions aligned with clean energy, green computing, and smart infrastructure." },
  { icon: Bot, title: "Industry partnerships", description: "Direct dialogue between practitioners, startups, and academic investigators." },
];

export const topicTracks: FeatureItem[] = [
  ...pillars,
  { icon: ShieldCheck, title: "Cybersecurity & Privacy", description: "Secure systems, trustworthy AI, and data protection." },
  { icon: Sprout, title: "Environment & Agriculture", description: "Climate adaptation, food systems, and sustainable resource use." },
  { icon: Handshake, title: "Society & Education", description: "Digital inclusion, learning technologies, and public policy." },
];

export const submissionGuidelines = [
  "Manuscripts must be original, unpublished, and written in English.",
  "Use the official template and keep papers within 6 pages.",
  "Every submission is checked for scope, format, and similarity.",
];

export const reviewProcess = [
  "Editorial screening within 5 working days.",
  "Independent peer review by at least two reviewers.",
  "Accepted papers are presented and published in the proceedings.",
];

export const paperTemplates = ["Microsoft Word template", "LaTeX package"];

export type DateStatus = "Completed" | "Closing soon" | "Upcoming";

export const importantDates: { label: string; date: string; status: DateStatus; description: string }[] = [
  { label: "Paper submission opens", date: "1 October 2026", status: "Completed", description: "Full manuscripts accepted through the submission portal." },
  { label: "Acceptance notification", date: "20 November 2026", status: "Completed", description: "Authors receive reviewer decisions by email." },
  { label: "Final paper submission", date: "30 November 2026", status: "Completed", description: "Camera-ready papers and copyright forms due." },
  { label: "Registration closes", date: "14 December 2026", status: "Closing soon", description: "At least one author must register for each accepted paper." },
  { label: "Conference dates", date: "18-20 December 2026", status: "Upcoming", description: "Three days of keynotes, sessions, and workshops." },
];

export const programDays = [
  { id: "day-1", label: "Day 1 · 18 Dec", sessions: [
    { time: "09:00", title: "Opening ceremony", speaker: "Conference chairs", type: "Ceremony" },
    { time: "10:00", title: "Keynote: Resilient energy grids for Southeast Asia", speaker: "Dr. Elena Vance", type: "Keynote" },
    { time: "13:30", title: "Technical sessions: Power and computing", speaker: "Multiple presenters", type: "Session" },
  ] },
  { id: "day-2", label: "Day 2 · 19 Dec", sessions: [
    { time: "09:00", title: "Keynote: Trustworthy AI in practice", speaker: "Prof. Kenji Takahashi", type: "Keynote" },
    { time: "11:00", title: "Workshop: Open research data", speaker: "Dr. Sokha Chan", type: "Workshop" },
    { time: "14:00", title: "Technical sessions: Communications and IoT", speaker: "Multiple presenters", type: "Session" },
  ] },
  { id: "day-3", label: "Day 3 · 20 Dec", sessions: [
    { time: "09:30", title: "Panel: Industry and academia partnerships", speaker: "Invited panelists", type: "Panel" },
    { time: "11:30", title: "Best paper awards", speaker: "Program committee", type: "Ceremony" },
    { time: "12:30", title: "Closing remarks", speaker: "Conference chairs", type: "Ceremony" },
  ] },
];

export const committeeGroups = [
  { id: "speakers", label: "Keynote speakers", people: [
    { name: "Prof. Rajeev Subramanian", role: "Keynote speaker", affiliation: "IIT Madras" },
    { name: "Dr. Elena Vance", role: "Keynote speaker", affiliation: "University of Surrey" },
    { name: "Prof. Kenji Takahashi", role: "Invited speaker", affiliation: "University of Tokyo" },
  ] },
  { id: "chairs", label: "Conference chairs", people: [
    { name: "Dr. Sokha Chan", role: "General chair", affiliation: "Royal University of Phnom Penh" },
    { name: "Prof. Linh Tran", role: "Program chair", affiliation: "Vietnam National University" },
    { name: "Dr. Amir Rahman", role: "Publication chair", affiliation: "National University of Singapore" },
  ] },
  { id: "program", label: "Technical program", people: [
    { name: "Dr. Vanna Ouk", role: "Track chair, Computing", affiliation: "Institute of Technology of Cambodia" },
    { name: "Prof. Mei Lin", role: "Track chair, Energy", affiliation: "Nanyang Technological University" },
    { name: "Dr. Priya Sundaram", role: "Track chair, Communications", affiliation: "IIT Madras" },
  ] },
];

export const registrationFees: DetailItem[] = [
  { label: "Student", value: "$50" },
  { label: "Academic", value: "$100" },
  { label: "Industry", value: "$150" },
  { label: "Online participant", value: "$30" },
];
