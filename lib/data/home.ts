import { BookOpenCheck, Briefcase, Cog, Cpu, Globe2, HeartPulse, Leaf, Scale, Users } from 'lucide-react';
import type { FeatureItem } from '@/components/ui/FeatureCard';

export const trustPoints: FeatureItem[] = [
  { icon: BookOpenCheck, title: 'Rigorous peer review', description: 'Quality at the heart of every publication.' },
  { icon: Globe2, title: 'Research without borders', description: 'Connecting ideas across disciplines.' },
  { icon: Scale, title: 'Integrity in publishing', description: 'Transparent, independent editorial decisions.' },
];

export const disciplines: { icon: FeatureItem['icon']; name: string; focus: string }[] = [
  { icon: Cpu, name: 'Computer science', focus: 'AI, data science & computing' },
  { icon: Cog, name: 'Engineering & technology', focus: 'Systems, materials & innovation' },
  { icon: HeartPulse, name: 'Medicine & health', focus: 'Clinical research & public health' },
  { icon: Leaf, name: 'Environmental science', focus: 'Climate, ecology & sustainability' },
  { icon: Users, name: 'Social sciences', focus: 'Society, education & economics' },
  { icon: Briefcase, name: 'Business & management', focus: 'Organizations, markets & strategy' },
];

export const pricingPlans = [
  {
    name: 'Basic',
    price: 'Free',
    period: 'No subscription fee',
    description: 'Read, download, and explore journals & conferences.',
    features: ['Browse & download research papers', 'View journals & proceedings', 'Conference schedule & registration'],
    cta: 'Browse papers free',
    isHighlighted: false,
  },
  {
    name: 'Researcher',
    price: '$1',
    period: 'per researcher / year',
    description: 'Unlock research paper submission & peer review for 1 year.',
    features: [
      'Everything in Basic',
      'Submit & publish research papers (1 year)',
      'Real-time submission tracking',
      'Editorial & peer-review feedback',
    ],
    cta: 'Activate $1 / year',
    isHighlighted: true,
  },
  {
    name: 'Institutional',
    price: '$5',
    period: 'per institution / year',
    description: 'One connected home for your university or research team.',
    features: [
      'Everything in Researcher',
      'Multiple researcher accounts covered',
      'Institution profile & branding',
      'Centralized submission management',
    ],
    cta: 'Activate $5 / year',
    isHighlighted: false,
  },
];
