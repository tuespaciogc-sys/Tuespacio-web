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
