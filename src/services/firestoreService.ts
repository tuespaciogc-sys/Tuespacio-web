import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  DEFAULT_TESTIMONIALS,
} from '../data/defaultContent';
import {
  CES_LEAD_LIMITS,
  CES_PAID_ADS_OPTIONS,
  CES_POSTING_FREQUENCIES,
  CES_PREFERRED_SCHEDULES,
  CesLeadItem,
  CesLeadStatus,
  CesSocialLinks,
  LeadItem,
  LeadStatus,
  ProjectItem,
  SCHEMA_LIMITS,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from '../types';

function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function normalizeServiceTitle(title: string): string {
  const lower = title.trim().toLowerCase();
  if (lower === 'tu marketing plan') return 'BÁSICO';
  if (lower === 'tu negocio plan') return 'IDEAL';
  if (lower === 'tu empresa plan') return 'PLUS';
  return title;
}

function normalizeSiteConfig(raw: SiteConfig): SiteConfig {
  const merged = { ...DEFAULT_SITE_CONFIG, ...raw };
  const clientsLabel = merged.clientsMetricLabel.toLowerCase();
  const yearsLabel = merged.yearsMetricLabel.toLowerCase();
  const likesLabel = merged.productionsMetricLabel.toLowerCase();

  return {
    ...merged,
    clientsMetricValue: clientsLabel.includes('facebook')
      ? merged.clientsMetricValue
      : DEFAULT_SITE_CONFIG.clientsMetricValue,
    clientsMetricLabel: 'Facebook',
    yearsMetricValue:
      yearsLabel.includes('tiktok') && merged.yearsMetricValue.trim().toUpperCase() !== '147 MIL'
        ? merged.yearsMetricValue
        : DEFAULT_SITE_CONFIG.yearsMetricValue,
    yearsMetricLabel: 'TikTok',
    productionsMetricValue: likesLabel.includes('like')
      ? merged.productionsMetricValue
      : DEFAULT_SITE_CONFIG.productionsMetricValue,
    productionsMetricLabel: 'de likes',
  };
}

// ---------------------------------------------------------------------------
// Public Bounded Reads (Quota-efficient one-time getDoc / getDocs with limit)
// ---------------------------------------------------------------------------
export async function fetchPublicContent(): Promise<{
  siteConfig: SiteConfig;
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  fromCloud: boolean;
}> {
  let siteConfig: SiteConfig = DEFAULT_SITE_CONFIG;
  let services: ServiceItem[] = [];
  let projects: ProjectItem[] = [];
  let testimonials: TestimonialItem[] = [];
  let fromCloud = false;

  try {
    const [configSnap, servicesSnap, projectsSnap, testimonialsSnap] = await Promise.all([
      getDoc(doc(db, 'siteConfig', 'main')),
      getDocs(query(collection(db, 'services'), where('published', '==', true), limit(24))),
      getDocs(query(collection(db, 'projects'), where('published', '==', true), limit(24))),
      getDocs(query(collection(db, 'testimonials'), where('published', '==', true), limit(24))),
    ]);

    if (configSnap.exists()) {
      siteConfig = normalizeSiteConfig(configSnap.data() as SiteConfig);
      fromCloud = true;
    }

    if (!servicesSnap.empty) {
      services = servicesSnap.docs
        .map((d) => {
          const data = d.data() as Omit<ServiceItem, 'id'>;
          return { id: d.id, ...data, title: normalizeServiceTitle(data.title) };
        })
        .sort((a, b) => a.order - b.order);
      fromCloud = true;
    }

    if (!projectsSnap.empty) {
      projects = projectsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      fromCloud = true;
    }

    if (!testimonialsSnap.empty) {
      testimonials = testimonialsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      fromCloud = true;
    }
  } catch (error) {
    console.warn('No se pudo cargar contenido remoto; usando respaldo local.', error);
  }

  return {
    siteConfig,
    services: services.length > 0 ? services : DEFAULT_SERVICES,
    projects: projects.length > 0 ? projects : DEFAULT_PROJECTS,
    testimonials: testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS,
    fromCloud,
  };
}

// ---------------------------------------------------------------------------
// Public Lead Creation (Strictly conforms to Lead schema + rules)
// ---------------------------------------------------------------------------
export interface CreateLeadInput {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  services: string[];
  budgetRange: string;
  timeline: string;
  currentPresence: string;
  projectDetails: string;
}

export async function createPublicLead(input: CreateLeadInput): Promise<string> {
  const path = 'leads';
  const cleanServices = input.services
    .map((s) => clampString(s, 100))
    .filter((s) => s.length >= 2)
    .slice(0, SCHEMA_LIMITS.lead.maxServices);

  if (cleanServices.length === 0) {
    cleanServices.push('Estrategia');
  }

  const payload = {
    fullName: clampString(input.fullName, SCHEMA_LIMITS.lead.fullName),
    businessName: clampString(input.businessName, SCHEMA_LIMITS.lead.businessName),
    email: clampString(input.email, SCHEMA_LIMITS.lead.email).toLowerCase(),
    phone: clampString(input.phone, SCHEMA_LIMITS.lead.phone),
    services: cleanServices,
    budgetRange: clampString(input.budgetRange, SCHEMA_LIMITS.lead.budgetRange),
    timeline: clampString(input.timeline, SCHEMA_LIMITS.lead.timeline),
    currentPresence: clampString(input.currentPresence, SCHEMA_LIMITS.lead.currentPresence),
    projectDetails: clampString(input.projectDetails, SCHEMA_LIMITS.lead.projectDetails),
    status: 'nuevo' as LeadStatus,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface CreateCesLeadInput {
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
}

export async function createPublicCesLead(input: CreateCesLeadInput): Promise<string> {
  const path = 'cesLeads';
  const cleanWhatsapp = input.whatsapp.replace(/\D/g, '').slice(0, CES_LEAD_LIMITS.whatsapp);
  const cleanEmail = clampString(input.email, CES_LEAD_LIMITS.email).toLowerCase();

  const payload = {
    specialty: clampString(input.specialty, CES_LEAD_LIMITS.specialty),
    city: clampString(input.city, CES_LEAD_LIMITS.city),
    hasNoSocials: Boolean(input.hasNoSocials),
    socials: {
      facebook: input.hasNoSocials
        ? ''
        : clampString(input.socials.facebook || '', CES_LEAD_LIMITS.socialLink),
      instagram: input.hasNoSocials
        ? ''
        : clampString(input.socials.instagram || '', CES_LEAD_LIMITS.socialLink),
      tiktok: input.hasNoSocials
        ? ''
        : clampString(input.socials.tiktok || '', CES_LEAD_LIMITS.socialLink),
      googleMaps: input.hasNoSocials
        ? ''
        : clampString(input.socials.googleMaps || '', CES_LEAD_LIMITS.socialLink),
      website: input.hasNoSocials
        ? ''
        : clampString(input.socials.website || '', CES_LEAD_LIMITS.socialLink),
    },
    postingFrequency: input.postingFrequency,
    primaryGoal: clampString(input.primaryGoal, CES_LEAD_LIMITS.primaryGoal),
    paidAdsExperience: input.paidAdsExperience,
    contactName: clampString(input.contactName, CES_LEAD_LIMITS.contactName),
    whatsapp: cleanWhatsapp,
    email: cleanEmail,
    preferredSchedule: input.preferredSchedule,
    privacyAccepted: true,
    source: '/ces' as const,
    status: 'nuevo' as CesLeadStatus,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------------------------------------------------------------------------
// Admin Reads (Authenticated & Verified Admins Only)
// ---------------------------------------------------------------------------
export async function fetchAdminDashboardData(): Promise<{
  siteConfig: SiteConfig;
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  leads: LeadItem[];
  cesLeads: CesLeadItem[];
  hasCloudData: boolean;
}> {
  try {
    const [configSnap, servicesSnap, projectsSnap, testimonialsSnap, leadsSnap, cesLeadsSnap] =
      await Promise.all([
        getDoc(doc(db, 'siteConfig', 'main')),
        getDocs(query(collection(db, 'services'), limit(50))),
        getDocs(query(collection(db, 'projects'), limit(50))),
        getDocs(query(collection(db, 'testimonials'), limit(50))),
        getDocs(query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'cesLeads'), orderBy('createdAt', 'desc'), limit(100))),
      ]);

    const siteConfig = configSnap.exists()
      ? normalizeSiteConfig(configSnap.data() as SiteConfig)
      : DEFAULT_SITE_CONFIG;

    const services = servicesSnap.docs
      .map((d) => {
        const data = d.data() as Omit<ServiceItem, 'id'>;
        return { id: d.id, ...data, title: normalizeServiceTitle(data.title) };
      })
      .sort((a, b) => a.order - b.order);

    const projects = projectsSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
      .sort((a, b) => a.order - b.order);

    const testimonials = testimonialsSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }))
      .sort((a, b) => a.order - b.order);

    const leads = leadsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LeadItem, 'id'>),
    }));

    const cesLeads = cesLeadsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CesLeadItem, 'id'>),
    }));

    return {
      siteConfig,
      services,
      projects,
      testimonials,
      leads,
      cesLeads,
      hasCloudData:
        configSnap.exists() ||
        !servicesSnap.empty ||
        !projectsSnap.empty ||
        !testimonialsSnap.empty,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
  }
}

// ---------------------------------------------------------------------------
// Admin Seed Action (Explicit 1-Click Action Only — Never Auto-Runs on Mount)
// ---------------------------------------------------------------------------
export async function seedInitialCatalogToCloud(): Promise<void> {
  const path = 'siteConfig/main';
  try {
    const batch = writeBatch(db);
    const ts = serverTimestamp();

    batch.set(doc(db, 'siteConfig', 'main'), {
      ...DEFAULT_SITE_CONFIG,
      seeded: true,
      updatedAt: ts,
    });

    for (const srv of DEFAULT_SERVICES) {
      const { id, ...rest } = srv;
      batch.set(doc(db, 'services', id), { ...rest, updatedAt: ts });
    }

    for (const proj of DEFAULT_PROJECTS) {
      const { id, ...rest } = proj;
      batch.set(doc(db, 'projects', id), { ...rest, updatedAt: ts });
    }

    for (const item of DEFAULT_TESTIMONIALS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'testimonials', id), { ...rest, updatedAt: ts });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------------------------
// Admin CRUD Mutations
// ---------------------------------------------------------------------------
export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const path = 'siteConfig/main';
  const payload = {
    heroTitle: clampString(config.heroTitle, SCHEMA_LIMITS.siteConfig.heroTitle),
    heroSubtitle: clampString(config.heroSubtitle, SCHEMA_LIMITS.siteConfig.heroSubtitle),
    heroCtaLabel: clampString(config.heroCtaLabel, SCHEMA_LIMITS.siteConfig.heroCtaLabel),
    clientsMetricValue: clampString(config.clientsMetricValue, SCHEMA_LIMITS.siteConfig.metricValue),
    clientsMetricLabel: clampString(config.clientsMetricLabel, SCHEMA_LIMITS.siteConfig.metricLabel),
    yearsMetricValue: clampString(config.yearsMetricValue, SCHEMA_LIMITS.siteConfig.metricValue),
    yearsMetricLabel: clampString(config.yearsMetricLabel, SCHEMA_LIMITS.siteConfig.metricLabel),
    productionsMetricValue: clampString(
      config.productionsMetricValue,
      SCHEMA_LIMITS.siteConfig.metricValue
    ),
    productionsMetricLabel: clampString(
      config.productionsMetricLabel,
      SCHEMA_LIMITS.siteConfig.metricLabel
    ),
    whatsappNumber: clampString(config.whatsappNumber, SCHEMA_LIMITS.siteConfig.whatsappNumber),
    contactEmail: clampString(config.contactEmail, SCHEMA_LIMITS.siteConfig.contactEmail).toLowerCase(),
    location: clampString(config.location, SCHEMA_LIMITS.siteConfig.location),
    instagramHandle: clampString(config.instagramHandle, SCHEMA_LIMITS.siteConfig.instagramHandle),
    seeded: Boolean(config.seeded),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteConfig', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveServiceItem(item: Omit<ServiceItem, 'id'>, id?: string): Promise<string> {
  const deliverables = item.deliverables
    .map((d) => clampString(d, SCHEMA_LIMITS.service.deliverableItem))
    .filter((d) => d.length >= 2)
    .slice(0, SCHEMA_LIMITS.service.maxDeliverables);

  if (deliverables.length === 0) {
    deliverables.push('Diagnóstico inicial');
  }

  const payload = {
    order: Math.max(0, Math.min(1000, Math.round(Number(item.order) || 1))),
    title: clampString(item.title, SCHEMA_LIMITS.service.title),
    category: item.category,
    summary: clampString(item.summary, SCHEMA_LIMITS.service.summary),
    deliverables,
    timeline: clampString(item.timeline, SCHEMA_LIMITS.service.timeline),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (id) {
      await setDoc(doc(db, 'services', id), payload);
      return id;
    }
    const created = await addDoc(collection(db, 'services'), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `services/${id ?? ''}`);
  }
}

export async function deleteServiceItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function saveProjectItem(item: Omit<ProjectItem, 'id'>, id?: string): Promise<string> {
  const payload = {
    order: Math.max(0, Math.min(1000, Math.round(Number(item.order) || 1))),
    clientName: clampString(item.clientName, SCHEMA_LIMITS.project.clientName),
    industry: clampString(item.industry, SCHEMA_LIMITS.project.industry),
    category: item.category,
    headlineMetric: clampString(item.headlineMetric, SCHEMA_LIMITS.project.headlineMetric),
    summary: clampString(item.summary, SCHEMA_LIMITS.project.summary),
    challenge: clampString(item.challenge, SCHEMA_LIMITS.project.challenge),
    solution: clampString(item.solution, SCHEMA_LIMITS.project.solution),
    imageUrl: clampString(item.imageUrl, SCHEMA_LIMITS.project.imageUrl),
    featured: Boolean(item.featured),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (id) {
      await setDoc(doc(db, 'projects', id), payload);
      return id;
    }
    const created = await addDoc(collection(db, 'projects'), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `projects/${id ?? ''}`);
  }
}

export async function deleteProjectItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
  }
}

export async function saveTestimonialItem(
  item: Omit<TestimonialItem, 'id'>,
  id?: string
): Promise<string> {
  const payload = {
    order: Math.max(0, Math.min(1000, Math.round(Number(item.order) || 1))),
    clientName: clampString(item.clientName, SCHEMA_LIMITS.testimonial.clientName),
    role: clampString(item.role, SCHEMA_LIMITS.testimonial.role),
    company: clampString(item.company, SCHEMA_LIMITS.testimonial.company),
    quote: clampString(item.quote, SCHEMA_LIMITS.testimonial.quote),
    outcomeMetric: clampString(item.outcomeMetric, SCHEMA_LIMITS.testimonial.outcomeMetric),
    videoUrl: clampString(item.videoUrl, SCHEMA_LIMITS.testimonial.videoUrl),
    posterUrl: clampString(item.posterUrl, SCHEMA_LIMITS.testimonial.posterUrl),
    orientation: item.orientation,
    duration: clampString(item.duration, SCHEMA_LIMITS.testimonial.duration),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (id) {
      await setDoc(doc(db, 'testimonials', id), payload);
      return id;
    }
    const created = await addDoc(collection(db, 'testimonials'), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      id ? OperationType.UPDATE : OperationType.CREATE,
      `testimonials/${id ?? ''}`
    );
  }
}

export async function deleteTestimonialItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function updateLeadStatusAndNotes(
  id: string,
  status: LeadStatus,
  adminNotes: string
): Promise<void> {
  const path = `leads/${id}`;
  try {
    await updateDoc(doc(db, 'leads', id), {
      status,
      adminNotes: clampString(adminNotes, SCHEMA_LIMITS.lead.adminNotes),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLeadItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leads/${id}`);
  }
}

export async function updateCesLeadStatusAndNotes(
  id: string,
  status: CesLeadStatus,
  adminNotes: string
): Promise<void> {
  const path = `cesLeads/${id}`;
  try {
    await updateDoc(doc(db, 'cesLeads', id), {
      status,
      adminNotes: clampString(adminNotes, CES_LEAD_LIMITS.adminNotes),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCesLeadItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cesLeads', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cesLeads/${id}`);
  }
}
