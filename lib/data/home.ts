import { BookOpenCheck, Briefcase, Cog, Cpu, Globe2, HeartPulse, Leaf, Scale, Users } from "lucide-react";
import type { FeatureItem } from "@/components/ui/FeatureCard";

export const trustPoints: FeatureItem[] = [
  { icon: BookOpenCheck, title: "Rigorous peer review", description: "Quality at the heart of every publication." },
  { icon: Globe2, title: "Research without borders", description: "Connecting ideas across disciplines." },
  { icon: Scale, title: "Integrity in publishing", description: "Transparent, independent editorial decisions." },
];

export const disciplines: { icon: FeatureItem["icon"]; name: string; focus: string }[] = [
  { icon: Cpu, name: "Computer science", focus: "AI, data science & computing" },
  { icon: Cog, name: "Engineering & technology", focus: "Systems, materials & innovation" },
  { icon: HeartPulse, name: "Medicine & health", focus: "Clinical research & public health" },
  { icon: Leaf, name: "Environmental science", focus: "Climate, ecology & sustainability" },
  { icon: Users, name: "Social sciences", focus: "Society, education & economics" },
  { icon: Briefcase, name: "Business & management", focus: "Organizations, markets & strategy" },
];

export const pricingPlans = [
  { name: "Basic", price: "Free", period: "No subscription fee", description: "A place to start your research journey.", features: ["Researcher profile", "Paper submission", "Submission tracking"], cta: "Get started free", isHighlighted: false },
  { name: "Professional", price: "$1", period: "per researcher / month", description: "More insight. More visibility. More support.", features: ["Everything in Basic", "Priority administrative handling", "Research analytics", "Enhanced researcher profile"], cta: "Choose Professional", isHighlighted: true },
  { name: "Institutional", price: "$5", period: "per institution / month", description: "One connected home for your research team.", features: ["Everything in Professional", "Multiple researcher accounts", "Institution profile", "Centralized submission management"], cta: "Contact our team", isHighlighted: false },
];
