export interface NewsArticle {
  slug: string;
  title: string;
  category: string;
  publishedOn: string;
  summary: string;
  body: string[];
}

export const newsArticles: NewsArticle[] = [
  { slug: "program-announced", title: "Conference program announced", category: "Program", publishedOn: "5 Dec 2026", summary: "Three days of keynotes, technical sessions, and workshops are now published.", body: ["The full three-day program is now available, with keynote talks, parallel technical sessions, and a closing panel on industry and academia partnerships.", "Each session lists its chair and presenters. Online participants can join every session live and access recordings afterward."] },
  { slug: "registration-deadline-reminder", title: "Registration deadline reminder", category: "Registration", publishedOn: "1 Dec 2026", summary: "Registration closes on 14 December 2026. At least one author must register per accepted paper.", body: ["Registration closes on 14 December 2026. Each accepted paper needs at least one registered author to be included in the proceedings.", "Student, academic, industry, and online participation options are available on the registration page."] },
  { slug: "final-paper-submission-open", title: "Final paper submission is open", category: "Submissions", publishedOn: "21 Nov 2026", summary: "Authors of accepted papers can now upload camera-ready manuscripts.", body: ["Acceptance notifications have been sent. Authors can now upload camera-ready manuscripts and complete the copyright form.", "Please follow the reviewer comments and the official template before the final deadline on 30 November 2026."] },
  { slug: "keynote-speakers-confirmed", title: "Keynote speakers confirmed", category: "Speakers", publishedOn: "10 Nov 2026", summary: "Leading researchers will open each day with a keynote talk.", body: ["We are pleased to confirm three keynote speakers from India, the United Kingdom, and Japan.", "Their talks cover resilient energy systems, trustworthy AI, and the future of connected infrastructure."] },
];

export function getNewsArticleBySlug(slug: string): NewsArticle | undefined {
  return newsArticles.find((article) => article.slug === slug);
}
