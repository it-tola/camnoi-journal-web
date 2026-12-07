export interface NavLink {
  label: string;
  href: string;
}

export const primaryNavigation: NavLink[] = [
  { label: "Explore research", href: "/#featured-research" },
  { label: "Journals", href: "/#disciplines" },
  { label: "Conference", href: "/conference" },
  { label: "Pricing", href: "/#pricing" },
];

export const conferenceNavigation: NavLink[] = [
  { label: "Home", href: "/conference" },
  { label: "About", href: "/conference/about" },
  { label: "Call for papers", href: "/conference/call-for-papers" },
  { label: "Important dates", href: "/conference/important-dates" },
  { label: "Program", href: "/conference/program" },
  { label: "Committees", href: "/conference/committees" },
  { label: "News", href: "/conference/news" },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  { title: "Discover", links: [{ label: "Explore research", href: "/#featured-research" }, { label: "Journals", href: "/#disciplines" }, { label: "Conference", href: "/conference" }] },
  { title: "For researchers", links: [{ label: "Submit a paper", href: "/submit" }, { label: "Call for papers", href: "/conference/call-for-papers" }, { label: "Registration", href: "/conference/registration" }] },
];
