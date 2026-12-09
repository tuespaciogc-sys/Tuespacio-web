export type ServiceCategory = 'Estrategia' | 'Branding' | 'Audiovisual' | 'Digitalización';
export type VideoOrientation = 'vertical' | 'horizontal';
export type LeadStatus = 'nuevo' | 'contactado' | 'propuesta' | 'cerrado';

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Estrategia',
  'Branding',
  'Audiovisual',
  'Digitalización',
];

export const LEAD_STATUSES: { value: LeadStatus; label: string }[] = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'contactado', label: 'En contacto' },
  { value: 'propuesta', label: 'Propuesta enviada' },
  { value: 'cerrado', label: 'Cerrado' },
];

export const SCHEMA_LIMITS = {
  siteConfig: {
    heroTitle: 140,
    heroSubtitle: 360,
    heroCtaLabel: 40,
    metricValue: 20,
    metricLabel: 80,
    whatsappNumber: 20,
    contactEmail: 120,
    location: 100,
    instagramHandle: 60,
  },
  service: {
    title: 100,
    summary: 420,
    maxDeliverables: 8,
    deliverableItem: 120,
    timeline: 60,
  },
  project: {
    clientName: 100,
    industry: 80,
    headlineMetric: 90,
    summary: 480,
    challenge: 420,
    solution: 420,
    imageUrl: 500,
  },
  testimonial: {
    clientName: 100,
    role: 100,
    company: 100,
    quote: 360,
    outcomeMetric: 90,
    videoUrl: 500,
    posterUrl: 500,
    duration: 20,
  },
  lead: {
    fullName: 100,
    businessName: 120,
    email: 120,
    phone: 25,
    maxServices: 6,
    budgetRange: 80,
    timeline: 80,
    currentPresence: 200,
    projectDetails: 1200,
    adminNotes: 800,
  },
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const WHATSAPP_REGEX = /^[0-9+\s-]{10,20}$/;

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  clientsMetricValue: string;
  clientsMetricLabel: string;
  yearsMetricValue: string;
  yearsMetricLabel: string;
  productionsMetricValue: string;
  productionsMetricLabel: string;
  whatsappNumber: string;
  contactEmail: string;
  location: string;
  instagramHandle: string;
  seeded: boolean;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  order: number;
  title: string;
  category: ServiceCategory;
  summary: string;
  deliverables: string[];
  timeline: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  order: number;
  clientName: string;
  industry: string;
  category: ServiceCategory;
  headlineMetric: string;
  summary: string;
  challenge: string;
  solution: string;
  imageUrl: string;
  featured: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  order: number;
  clientName: string;
  role: string;
  company: string;
  quote: string;
  outcomeMetric: string;
  videoUrl: string;
  posterUrl: string;
  orientation: VideoOrientation;
  duration: string;
  published: boolean;
  updatedAt?: unknown;
}

export type CesLeadStatus =
  | 'nuevo'
  | 'contactado'
  | 'propuesta_enviada'
  | 'cerrado'
  | 'descartado';

export const CES_LEAD_STATUSES: { value: CesLeadStatus; label: string }[] = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'propuesta_enviada', label: 'Propuesta enviada' },
  { value: 'cerrado', label: 'Cerrado' },
  { value: 'descartado', label: 'Descartado' },
];

export const CES_POSTING_FREQUENCIES = [
  'No publico',
  'Ocasionalmente',
  '1 a 2 veces por semana',
  '3 o más por semana',
] as const;

export const CES_PAID_ADS_OPTIONS = [
  'Sí',
  'No',
  'Lo intenté sin buenos resultados',
] as const;

export const CES_PREFERRED_SCHEDULES = ['Mañana', 'Tarde', 'Noche'] as const;

export const CES_LEAD_LIMITS = {
  specialty: 100,
  city: 80,
  socialLink: 240,
  primaryGoal: 180,
  contactName: 100,
  whatsapp: 10,
  email: 120,
  adminNotes: 1000,
} as const;

export interface CesSocialLinks {
  facebook: string;
  instagram: string;
  tiktok: string;
  googleMaps: string;
  website: string;
}

export interface LeadItem {
  id: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  services: string[];
  budgetRange: string;
  timeline: string;
  currentPresence: string;
  projectDetails: string;
  status: LeadStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CesLeadItem {
  id: string;
  specialty: string;
  city: string;
  hasNoSocials: boolean;
  socials: CesSocialLinks;
  postingFrequency: (typeof CES_POSTING_FREQUENCIES)[number];
  primaryGoal: string;
  paidAdsExperience: (typeof CES_PAID_ADS_OPTIONS)[number];
  contactName: string;
  whatsapp: string;
  email: string;
  preferredSchedule: (typeof CES_PREFERRED_SCHEDULES)[number];
  privacyAccepted: boolean;
  source: '/ces';
  status: CesLeadStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
