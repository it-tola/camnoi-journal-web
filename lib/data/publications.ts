export interface Publication {
  slug: string;
  title: string;
  category: string;
  authors: string;
  affiliation: string;
  publishedOn: string;
  abstract: string;
  tags: string[];
  citations: number;
  journal: string;
  doi: string;
  openAccess: boolean;
}

export const publications: Publication[] = [
  { slug: "explainable-ai-clinical-decision-making", title: "Explainable AI for trustworthy clinical decision-making", category: "Computer science", authors: "S. Chen, M. Rahman & L. Sok", affiliation: "National University of Singapore", publishedOn: "24 Nov 2026", abstract: "A human-centered framework that makes clinical AI predictions more transparent, reliable, and actionable for healthcare professionals. We evaluate the framework with clinicians across three hospitals and report gains in trust and decision speed.", tags: ["Artificial intelligence", "Digital health"], citations: 128, journal: "CAMNOI Journal of Science & Technology", doi: "10.0000/camnoi.2026.0128", openAccess: true },
  { slug: "climate-resilience-mekong-river-basin", title: "Building climate resilience in the Mekong River Basin", category: "Environmental science", authors: "D. Phan, R. Lim & A. Nguyen", affiliation: "Royal University of Phnom Penh", publishedOn: "22 Nov 2026", abstract: "An integrated assessment of community-led adaptation and water governance across a rapidly changing transboundary ecosystem, drawing on field data from four provinces.", tags: ["Climate resilience", "Sustainability"], citations: 86, journal: "CAMNOI Journal of Health & Environment", doi: "10.0000/camnoi.2026.0086", openAccess: true },
  { slug: "materials-sustainable-energy-storage", title: "Next-generation materials for sustainable energy storage", category: "Engineering", authors: "A. Kumar, Y. Tan & E. Wilson", affiliation: "Nanyang Technological University", publishedOn: "20 Nov 2026", abstract: "New electrode architectures improve energy density and cycling stability while reducing reliance on critical raw materials.", tags: ["Energy storage", "Materials science"], citations: 214, journal: "CAMNOI Journal of Science & Technology", doi: "10.0000/camnoi.2026.0214", openAccess: true },
  { slug: "digital-inclusion-learning-outcomes", title: "Digital inclusion and learning outcomes in Southeast Asia", category: "Social sciences", authors: "N. Dara & J. Park", affiliation: "Royal University of Phnom Penh", publishedOn: "26 Nov 2026", abstract: "Evidence from rural learning communities on how equitable digital access can strengthen student engagement and educational outcomes.", tags: ["Education", "Digital inclusion"], citations: 12, journal: "CAMNOI Journal of Social Sciences", doi: "10.0000/camnoi.2026.0012", openAccess: true },
  { slug: "low-cost-air-quality-sensors", title: "Low-cost sensors for urban air quality monitoring", category: "Engineering", authors: "T. Nguyen, M. Ali & K. Tan", affiliation: "Vietnam National University", publishedOn: "25 Nov 2026", abstract: "A distributed sensing approach delivers reliable neighborhood-scale air quality data for more informed public health interventions.", tags: ["Smart cities", "Public health"], citations: 18, journal: "CAMNOI Journal of Health & Environment", doi: "10.0000/camnoi.2026.0018", openAccess: true },
  { slug: "large-language-models-scientific-discovery", title: "A review of large language models in scientific discovery", category: "Computer science", authors: "E. Wilson & A. Kumar", affiliation: "University of Oxford", publishedOn: "12 Oct 2026", abstract: "Mapping the opportunities and limitations of language models across the scientific workflow, from literature review to hypothesis generation.", tags: ["Machine learning", "Research methods"], citations: 342, journal: "CAMNOI Journal of Science & Technology", doi: "10.0000/camnoi.2026.0342", openAccess: false },
  { slug: "community-led-conservation-tropical-ecosystems", title: "Community-led conservation in tropical ecosystems", category: "Environmental science", authors: "L. Sok & R. Lim", affiliation: "Royal University of Phnom Penh", publishedOn: "08 Oct 2026", abstract: "Local knowledge and participatory governance support more durable conservation outcomes in tropical ecosystems.", tags: ["Biodiversity", "Conservation"], citations: 267, journal: "CAMNOI Journal of Health & Environment", doi: "10.0000/camnoi.2026.0267", openAccess: false },
];

export const featuredPublications = publications.slice(0, 3);
export const latestPublications = publications.slice(3, 5);
export const popularPublications = publications.slice(5, 7);

export function getPublicationBySlug(slug: string): Publication | undefined {
  return publications.find((publication) => publication.slug === slug);
}
