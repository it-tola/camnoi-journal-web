export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Institution {
  id: number;
  name: string;
  country?: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  orcid?: string | null;
  department?: string | null;
  role: "researcher" | "reviewer" | "editor" | "admin";
  institution?: Institution | null;
  has_active_subscription: boolean;
  subscription_plan?: string | null;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface Journal {
  id: number;
  slug: string;
  name: string;
  description?: string | null;
  publications_count?: number;
}

export interface Discipline {
  id: number;
  slug: string;
  name: string;
  focus?: string | null;
}

export interface PublicationItem {
  id: number;
  slug: string;
  title: string;
  category?: string | null;
  authors: string;
  affiliation: string;
  published_on?: string | null;
  abstract: string;
  tags?: string[];
  citations: number;
  journal?: string | null;
  doi: string;
  open_access: boolean;
  has_pdf?: boolean;
}

export interface PaginatedPublications {
  items: PublicationItem[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface SubscriptionPlanItem {
  id: "basic" | "professional" | "institutional";
  label: string;
  price_usd: number;
  duration_years: number;
  can_submit_papers?: boolean;
}

export interface Payment {
  id: number;
  transaction_id: string;
  bill_number: string;
  amount: number;
  currency: string;
  status: "pending" | "awaiting_verification" | "paid" | "failed" | "cancelled" | "expired";
  has_receipt?: boolean;
  receipt_submitted_at?: string | null;
  expires_at?: string | null;
  paid_at?: string | null;
  verified_at?: string | null;
}

export interface Subscription {
  id: number;
  plan: string;
  plan_label: string;
  amount: number;
  status: "pending" | "active" | "expired" | "cancelled";
  starts_at?: string | null;
  expires_at?: string | null;
  latest_payment?: Payment | null;
}

export interface SubmissionAuthorItem {
  id: number;
  full_name: string;
  email: string;
  institution: string;
  department?: string | null;
  orcid?: string | null;
  is_corresponding: boolean;
  author_order: number;
}

export interface SubmissionFileItem {
  id: number;
  file_kind: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
}

export interface ReviewItem {
  id: number;
  status: string;
  recommendation?: string | null;
  comments_to_author?: string | null;
  completed_at?: string | null;
}

export interface Submission {
  id: number;
  paper_code: string;
  title: string;
  abstract: string;
  keywords: string;
  article_type: string;
  status: string;
  submitted_at?: string | null;
  publication_slug?: string | null;
  journal?: Journal;
  discipline?: Discipline;
  authors?: SubmissionAuthorItem[];
  files?: SubmissionFileItem[];
  reviews?: ReviewItem[];
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  total: number;
}

export interface PaginatedList<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface AdminPaymentItem extends Payment {
  payable_type: string;
  payable_id: number;
}

export interface AdminOverviewData {
  kpis: {
    total_submissions: number;
    pending_review: number;
    published_papers: number;
    active_subscriptions: number;
    total_revenue_usd: number;
    conference_registrations: number;
    total_users: number;
  };
  monthly_series: {
    month: string;
    submissions: number;
    revenue_usd: number;
  }[];
  status_breakdown: {
    status: string;
    count: number;
  }[];
  recent_submissions: Submission[];
}

export interface ConferenceData {
  id: number;
  slug: string;
  name: string;
  full_name: string;
  tagline?: string | null;
  venue: string;
  format: string;
  start_date: string;
  end_date: string;
  registration_closes_at?: string | null;
  important_dates?: { label: string; date: string; status: string; description?: string | null }[];
  program_days?: {
    id: string;
    label: string;
    sessions: { time: string; title: string; speaker: string; type: string }[];
  }[];
  committees?: {
    id: string;
    people: { name: string; role: string; affiliation: string }[];
  }[];
}

export interface ConferenceRegistration {
  id: number;
  conference_id: number;
  full_name: string;
  email: string;
  institution: string;
  country: string;
  participant_category: string;
  attendance_mode: string;
  fee_amount: number;
  payment_status: string;
  registered_at?: string | null;
  latest_payment?: Payment | null;
}

export interface NewsArticleItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  published_on?: string | null;
  summary: string;
  body: string[];
}
