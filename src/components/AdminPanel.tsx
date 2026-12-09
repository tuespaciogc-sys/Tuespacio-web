import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  ExternalLink,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  BRAND_LOGO_PATH,
  DEFAULT_SITE_CONFIG,
  EDITORIAL_IMAGES,
} from '../data/defaultContent';
import {
  deleteCesLeadItem,
  deleteLeadItem,
  deleteProjectItem,
  deleteServiceItem,
  deleteTestimonialItem,
  fetchAdminDashboardData,
  saveProjectItem,
  saveServiceItem,
  saveSiteConfig,
  saveTestimonialItem,
  seedInitialCatalogToCloud,
  updateCesLeadStatusAndNotes,
  updateLeadStatusAndNotes,
} from '../services/firestoreService';
import {
  CES_LEAD_LIMITS,
  CES_LEAD_STATUSES,
  CesLeadItem,
  CesLeadStatus,
  CesSocialLinks,
  EMAIL_REGEX,
  LEAD_STATUSES,
  LeadItem,
  LeadStatus,
  ProjectItem,
  SCHEMA_LIMITS,
  SERVICE_CATEGORIES,
  ServiceCategory,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
  VideoOrientation,
  WHATSAPP_REGEX,
} from '../types';

type AdminTab = 'cesLeads' | 'leads' | 'services' | 'projects' | 'testimonials' | 'settings';

function formatFirestoreDate(value: unknown): string {
  if (!value) return 'Recién registrado';
  let date: Date | null = null;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    date = (value as { toDate: () => Date }).toDate();
  } else if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  }
  if (!date) return 'Recién registrado';
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Mexico_City',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function buildSafeSocialHref(platform: keyof CesSocialLinks, rawValue: string): string | null {
  const val = rawValue.trim();
  if (!val) return null;
  if (/^(javascript|data|vbscript):/i.test(val)) return null;
  if (/^https?:\/\//i.test(val)) return val;

  if (val.startsWith('@')) {
    const handle = val.slice(1).replace(/\s+/g, '');
    if (platform === 'instagram') return `https://instagram.com/${handle}`;
    if (platform === 'tiktok') return `https://www.tiktok.com/@${handle}`;
    if (platform === 'facebook') return `https://www.facebook.com/${handle}`;
    return null;
  }

  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(val)) {
    return `https://${val}`;
  }

  const cleanHandle = val.replace(/^\/+/, '').replace(/\s+/g, '');
  if (platform === 'instagram') return `https://instagram.com/${cleanHandle}`;
  if (platform === 'tiktok') return `https://www.tiktok.com/@${cleanHandle}`;
  if (platform === 'facebook') return `https://www.facebook.com/${cleanHandle}`;
  return null;
}

const CES_SOCIAL_LABELS: { key: keyof CesSocialLinks; label: string }[] = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'googleMaps', label: 'Google Maps' },
  { key: 'website', label: 'Sitio web' },
];

interface AdminPanelProps {
  onBackToSite: () => void;
}

const IMAGE_PRESETS = [
  { label: 'Estudio Audiovisual', url: EDITORIAL_IMAGES.heroStudio },
  { label: 'Gastronomía Sushi', url: EDITORIAL_IMAGES.portfolioSushi },
  { label: 'Branding Pizza & Café', url: EDITORIAL_IMAGES.portfolioPizza },
  { label: 'Rodaje Parrilla', url: EDITORIAL_IMAGES.portfolioGrill },
  { label: 'Retrato Vertical', url: EDITORIAL_IMAGES.testimonialVertical },
  { label: 'Retrato Horizontal', url: EDITORIAL_IMAGES.testimonialHorizontal },
];

export function AdminPanel({ onBackToSite }: AdminPanelProps) {
  const { user, authReady, isAdmin, checkingAdmin, authError, signInWithGoogle, signOutUser } =
    useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('cesLeads');
  const [loading, setLoading] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [hasCloudData, setHasCloudData] = useState(true);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [cesLeads, setCesLeads] = useState<CesLeadItem[]>([]);

  // Inline confirmation states (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Lead filter & per-lead editable draft
  const [leadStatusFilter, setLeadStatusFilter] = useState<'todos' | LeadStatus>('todos');
  const [leadEdits, setLeadEdits] = useState<
    Record<string, { status: LeadStatus; adminNotes: string }>
  >({});

  // CES Lead filter & per-lead editable draft
  const [cesStatusFilter, setCesStatusFilter] = useState<'todos' | CesLeadStatus>('todos');
  const [cesLeadEdits, setCesLeadEdits] = useState<
    Record<string, { status: CesLeadStatus; adminNotes: string }>
  >({});

  // Service editor state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState({
    order: 1,
    title: '',
    category: 'Estrategia' as ServiceCategory,
    summary: '',
    deliverablesText: '',
    timeline: '',
    published: true,
  });

  // Project editor state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState({
    order: 1,
    clientName: '',
    industry: '',
    category: 'Audiovisual' as ServiceCategory,
    headlineMetric: '',
    summary: '',
    challenge: '',
    solution: '',
    imageUrl: '',
    featured: false,
    published: true,
  });

  // Testimonial editor state
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [testimonialForm, setTestimonialForm] = useState({
    order: 1,
    clientName: '',
    role: '',
    company: '',
    quote: '',
    outcomeMetric: '',
    videoUrl: '',
    posterUrl: '',
    orientation: 'vertical' as VideoOrientation,
    duration: '0:45',
    published: true,
  });

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  };

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDashboardData();
      setSiteConfig(data.siteConfig);
      setServices(data.services);
      setProjects(data.projects);
      setTestimonials(data.testimonials);
      setLeads(data.leads);
      setCesLeads(data.cesLeads);
      setHasCloudData(data.hasCloudData);

      const drafts: Record<string, { status: LeadStatus; adminNotes: string }> = {};
      for (const lead of data.leads) {
        drafts[lead.id] = { status: lead.status, adminNotes: lead.adminNotes || '' };
      }
      setLeadEdits(drafts);

      const cesDrafts: Record<string, { status: CesLeadStatus; adminNotes: string }> = {};
      for (const item of data.cesLeads) {
        cesDrafts[item.id] = { status: item.status, adminNotes: item.adminNotes || '' };
      }
      setCesLeadEdits(cesDrafts);
    } catch {
      showNotice('error', 'No se pudieron cargar los datos de Firebase. Revisa tus permisos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadDashboard();
    }
  }, [authReady, isAdmin, loadDashboard]);

  const handleSeedCatalog = async () => {
    setBusyAction(true);
    setNotice(null);
    try {
      await seedInitialCatalogToCloud();
      await loadDashboard();
      showNotice('success', 'Catálogo base de Tuespacio publicado en Firebase correctamente.');
    } catch {
      showNotice('error', 'No se pudo inicializar el catálogo en Firebase.');
    } finally {
      setBusyAction(false);
    }
  };

  // --- Lead Actions ---
  const handleSaveLead = async (leadId: string) => {
    const draft = leadEdits[leadId];
    if (!draft) return;
    setBusyAction(true);
    setNotice(null);
    try {
      await updateLeadStatusAndNotes(leadId, draft.status, draft.adminNotes);
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId ? { ...l, status: draft.status, adminNotes: draft.adminNotes } : l
        )
      );
      showNotice('success', 'Seguimiento del prospecto guardado.');
    } catch {
      showNotice('error', 'No se pudo actualizar el prospecto.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    setBusyAction(true);
    setNotice(null);
    try {
      await deleteLeadItem(leadId);
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      setConfirmDeleteId(null);
      showNotice('success', 'Prospecto eliminado.');
    } catch {
      showNotice('error', 'No se pudo eliminar el prospecto.');
    } finally {
      setBusyAction(false);
    }
  };

  // --- CES Lead Actions ---
  const handleSaveCesLead = async (cesLeadId: string) => {
    const draft = cesLeadEdits[cesLeadId];
    if (!draft) return;
    setBusyAction(true);
    setNotice(null);
    try {
      await updateCesLeadStatusAndNotes(cesLeadId, draft.status, draft.adminNotes);
      setCesLeads((prev) =>
        prev.map((l) =>
          l.id === cesLeadId
            ? { ...l, status: draft.status, adminNotes: draft.adminNotes }
            : l
        )
      );
      showNotice('success', 'Seguimiento de solicitud CES guardado.');
    } catch {
      showNotice('error', 'No se pudo actualizar la solicitud CES.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteCesLead = async (cesLeadId: string) => {
    setBusyAction(true);
    setNotice(null);
    try {
      await deleteCesLeadItem(cesLeadId);
      setCesLeads((prev) => prev.filter((l) => l.id !== cesLeadId));
      setConfirmDeleteId(null);
      showNotice('success', 'Solicitud CES eliminada.');
    } catch {
      showNotice('error', 'No se pudo eliminar la solicitud CES.');
    } finally {
      setBusyAction(false);
    }
  };

  // --- Service CRUD ---
  const resetServiceForm = () => {
    setEditingServiceId(null);
    setServiceForm({
      order: services.length + 1,
      title: '',
      category: 'Estrategia',
      summary: '',
      deliverablesText: '',
      timeline: '',
      published: true,
    });
  };

  const handleSubmitService = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const deliverables = serviceForm.deliverablesText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length >= 2)
      .slice(0, SCHEMA_LIMITS.service.maxDeliverables);

    if (serviceForm.title.trim().length < 2 || serviceForm.summary.trim().length < 10) {
      showNotice('error', 'Completa título (mín. 2) y resumen (mín. 10 caracteres).');
      return;
    }
    if (deliverables.length === 0) {
      showNotice('error', 'Agrega al menos un entregable (uno por línea).');
      return;
    }

    setBusyAction(true);
    try {
      await saveServiceItem(
        {
          order: Number(serviceForm.order) || 1,
          title: serviceForm.title,
          category: serviceForm.category,
          summary: serviceForm.summary,
          deliverables,
          timeline: serviceForm.timeline || 'A definir',
          published: serviceForm.published,
        },
        editingServiceId || undefined
      );
      await loadDashboard();
      resetServiceForm();
      showNotice('success', editingServiceId ? 'Servicio actualizado.' : 'Servicio creado.');
    } catch {
      showNotice('error', 'No se pudo guardar el servicio. Verifica la longitud de los campos.');
    } finally {
      setBusyAction(false);
    }
  };

  // --- Project CRUD ---
  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjectForm({
      order: projects.length + 1,
      clientName: '',
      industry: '',
      category: 'Audiovisual',
      headlineMetric: '',
      summary: '',
      challenge: '',
      solution: '',
      imageUrl: '',
      featured: false,
      published: true,
    });
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (
      projectForm.clientName.trim().length < 2 ||
      projectForm.summary.trim().length < 10 ||
      projectForm.challenge.trim().length < 4 ||
      projectForm.solution.trim().length < 4
    ) {
      showNotice('error', 'Completa todos los campos obligatorios del caso de éxito.');
      return;
    }

    setBusyAction(true);
    try {
      await saveProjectItem(
        {
          order: Number(projectForm.order) || 1,
          clientName: projectForm.clientName,
          industry: projectForm.industry || 'Comercio local',
          category: projectForm.category,
          headlineMetric: projectForm.headlineMetric || 'Resultados medibles',
          summary: projectForm.summary,
          challenge: projectForm.challenge,
          solution: projectForm.solution,
          imageUrl: projectForm.imageUrl,
          featured: projectForm.featured,
          published: projectForm.published,
        },
        editingProjectId || undefined
      );
      await loadDashboard();
      resetProjectForm();
      showNotice('success', editingProjectId ? 'Caso actualizado.' : 'Caso agregado al portafolio.');
    } catch {
      showNotice('error', 'No se pudo guardar el proyecto.');
    } finally {
      setBusyAction(false);
    }
  };

  // --- Testimonial CRUD ---
  const resetTestimonialForm = () => {
    setEditingTestimonialId(null);
    setTestimonialForm({
      order: testimonials.length + 1,
      clientName: '',
      role: '',
      company: '',
      quote: '',
      outcomeMetric: '',
      videoUrl: '',
      posterUrl: '',
      orientation: 'vertical',
      duration: '0:45',
      published: true,
    });
  };

  const handleSubmitTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (
      testimonialForm.clientName.trim().length < 2 ||
      testimonialForm.quote.trim().length < 10 ||
      testimonialForm.videoUrl.trim().length < 5
    ) {
      showNotice(
        'error',
        'Completa nombre, cita (mín. 10 caracteres) y URL del video (YouTube, Shorts, Vimeo o MP4).'
      );
      return;
    }

    setBusyAction(true);
    try {
      await saveTestimonialItem(
        {
          order: Number(testimonialForm.order) || 1,
          clientName: testimonialForm.clientName,
          role: testimonialForm.role || 'Dirección',
          company: testimonialForm.company || 'Cliente Tuespacio',
          quote: testimonialForm.quote,
          outcomeMetric: testimonialForm.outcomeMetric || 'Impacto verificado',
          videoUrl: testimonialForm.videoUrl,
          posterUrl: testimonialForm.posterUrl,
          orientation: testimonialForm.orientation,
          duration: testimonialForm.duration || '0:45',
          published: testimonialForm.published,
        },
        editingTestimonialId || undefined
      );
      await loadDashboard();
      resetTestimonialForm();
      showNotice(
        'success',
        editingTestimonialId ? 'Testimonio actualizado.' : 'Testimonio en video publicado.'
      );
    } catch {
      showNotice('error', 'No se pudo guardar el testimonio.');
    } finally {
      setBusyAction(false);
    }
  };

  // --- Site Config Save ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!EMAIL_REGEX.test(siteConfig.contactEmail.trim())) {
      showNotice('error', 'El correo de contacto no tiene un formato válido.');
      return;
    }
    if (!WHATSAPP_REGEX.test(siteConfig.whatsappNumber.trim())) {
      showNotice('error', 'El número de WhatsApp debe tener entre 10 y 20 dígitos/caracteres.');
      return;
    }

    setBusyAction(true);
    try {
      await saveSiteConfig(siteConfig);
      showNotice('success', 'Configuración general actualizada en la nube.');
    } catch {
      showNotice('error', 'No se pudo guardar la configuración general.');
    } finally {
      setBusyAction(false);
    }
  };

  // --- Gate 1: Auth Loading ---
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-screen bg-[#F6F6F5] flex items-center justify-center p-6">
        <p className="text-sm text-neutral-600">Verificando sesión de administrador...</p>
      </div>
    );
  }

  // --- Gate 2: Not Signed In ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0B0B0D] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#141416] border border-white/10 rounded-xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_LOGO_PATH}
              alt="Logo Tuespacio"
              width={32}
              height={32}
              className="w-8 h-8 object-contain"
            />
            <span className="font-display text-xl font-semibold tracking-tight">
              Tuespacio Admin
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              Acceso al panel de contenido
            </h1>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Inicia sesión con tu cuenta de Google autorizada para actualizar servicios,
              portafolio, testimonios en video y gestionar prospectos.
            </p>
          </div>

          {authError && (
            <p
              role="alert"
              className="text-xs text-red-300 bg-red-950/50 border border-red-800/60 rounded-lg px-3.5 py-2.5"
            >
              {authError}
            </p>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full min-h-[46px] px-4 py-3 text-sm font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] rounded-lg transition-colors"
            >
              Iniciar sesión con Google
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-neutral-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al sitio público</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Gate 3: Signed In But Not Admin ---
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F6F6F5] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl p-8 space-y-5">
          <h1 className="font-display text-xl font-semibold text-[#111113]">
            Cuenta sin permisos de administración
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Iniciaste sesión como <span className="font-medium text-[#111113]">{user.email}</span>,
            pero esta cuenta no figura como administradora verificada de Agencia Tuespacio.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-[#111113] hover:bg-neutral-800 rounded-lg transition-colors"
            >
              Cambiar de cuenta
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-neutral-700 hover:text-[#111113] transition-colors"
            >
              Volver al sitio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredLeads =
    leadStatusFilter === 'todos' ? leads : leads.filter((l) => l.status === leadStatusFilter);
  const filteredCesLeads =
    cesStatusFilter === 'todos'
      ? cesLeads
      : cesLeads.filter((l) => l.status === cesStatusFilter);
  const newCesLeadsCount = cesLeads.filter((l) => l.status === 'nuevo').length;

  return (
    <div className="min-h-screen bg-[#F6F6F5] text-[#111113]">
      {/* Compact Admin Header */}
      <header className="sticky top-0 z-30 bg-[#0B0B0D] text-white border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={BRAND_LOGO_PATH}
              alt="Logo Tuespacio"
              width={26}
              height={26}
              className="w-6 h-6 object-contain shrink-0"
            />
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight whitespace-nowrap">
              Panel Tuespacio
            </span>
            <span className="hidden md:inline text-xs text-neutral-400 truncate">
              · {user.email}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-neutral-200 hover:text-white border border-white/15 rounded-lg transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ver sitio</span>
            </button>

            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm text-neutral-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* One-Click Starter Catalog Seed Banner */}
        {!loading && !hasCloudData && (
          <div className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-display text-base font-semibold text-[#111113]">
                Tu base de datos en Firebase está lista para inicializarse
              </p>
              <p className="text-sm text-neutral-600">
                Publica en 1 clic los servicios, casos de Tabasco, testimonios y textos base de
                Tuespacio para editarlos libremente.
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction}
              onClick={() => void handleSeedCatalog()}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Database className="w-4 h-4" />
              <span>{busyAction ? 'Publicando...' : 'Cargar catálogo base'}</span>
            </button>
          </div>
        )}

        {/* Feedback Notice */}
        {notice && (
          <div
            role="status"
            className={`px-4 py-3 rounded-lg border text-sm flex items-center justify-between gap-4 ${
              notice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {notice.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{notice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs underline underline-offset-2 shrink-0"
            >
              Ocultar
            </button>
          </div>
        )}

        {/* Navigation Tabs + Refresh */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            className="flex items-center gap-1 p-1 bg-[#F2F2F0] rounded-lg overflow-x-auto max-w-full"
          >
            {(
              [
                {
                  id: 'cesLeads',
                  label: `Solicitudes CES (${cesLeads.length})`,
                  badge: newCesLeadsCount,
                },
                { id: 'leads', label: `Prospectos (${leads.length})`, badge: 0 },
                { id: 'services', label: `Servicios (${services.length})`, badge: 0 },
                { id: 'projects', label: `Portafolio (${projects.length})`, badge: 0 },
                { id: 'testimonials', label: `Testimonios (${testimonials.length})`, badge: 0 },
                { id: 'settings', label: 'Configuración', badge: 0 },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 font-sans inline-flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-white text-[#111113] shadow-xs'
                    : 'text-neutral-600 hover:text-[#111113]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold text-white bg-[#E11D2E] rounded-full tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadDashboard()}
            className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-700 bg-white border border-neutral-200 hover:border-neutral-300 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>

        {/* =============================================================
            TAB 0: SOLICITUDES CES (PRE-CONSULTA ESPECIALISTAS)
        ============================================================= */}
        {activeTab === 'cesLeads' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-semibold">Solicitudes CES</h2>
                {newCesLeadsCount > 0 && (
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 bg-[#E11D2E]/10 text-[#C81424] font-semibold rounded">
                    {newCesLeadsCount} {newCesLeadsCount === 1 ? 'nueva' : 'nuevas'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F2F2F0] rounded-lg overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setCesStatusFilter('todos')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                    cesStatusFilter === 'todos' ? 'bg-white text-[#111113]' : 'text-neutral-600'
                  }`}
                >
                  Todos
                </button>
                {CES_LEAD_STATUSES.map((st) => (
                  <button
                    key={st.value}
                    type="button"
                    onClick={() => setCesStatusFilter(st.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                      cesStatusFilter === st.value ? 'bg-white text-[#111113]' : 'text-neutral-600'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-neutral-500 py-8">Cargando solicitudes CES...</p>
            ) : filteredCesLeads.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center">
                <p className="text-sm text-neutral-600">
                  No hay solicitudes de Campaña CES en esta vista. Cuando un especialista complete
                  el cuestionario de pre-consulta en /ces, aparecerá aquí automáticamente.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredCesLeads.map((item) => {
                  const draft = cesLeadEdits[item.id] || {
                    status: item.status,
                    adminNotes: item.adminNotes || '',
                  };
                  const folio = `CES-${item.id.slice(0, 4).toUpperCase()}`;
                  const digits = (item.whatsapp || '').replace(/\D/g, '');
                  const waNumber = digits.length === 10 ? `52${digits}` : digits;
                  const greeting = `Hola ${item.contactName}, te escribimos de Agencia Tuespacio en seguimiento a tu pre-consulta de Campaña CES (${folio}) para ${item.specialty}. Ya revisamos tu expediente y nos encantaría compartirte tu propuesta personalizada.`;
                  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(greeting)}`;

                  const socialEntries = CES_SOCIAL_LABELS.map((entry) => ({
                    ...entry,
                    raw: item.socials?.[entry.key] || '',
                    href: buildSafeSocialHref(entry.key, item.socials?.[entry.key] || ''),
                  })).filter((e) => e.raw.trim().length > 0);

                  return (
                    <article
                      key={item.id}
                      className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-neutral-100 pb-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                            <span className="text-[#E11D2E] font-semibold">{folio}</span>
                            <span>·</span>
                            <span>{formatFirestoreDate(item.createdAt)}</span>
                            {item.status === 'nuevo' && (
                              <span className="px-2 py-0.5 bg-[#E11D2E] text-white text-[10px] font-bold rounded-sm">
                                NUEVO
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-lg font-semibold text-[#111113]">
                            {item.contactName}
                            <span className="font-normal text-neutral-500">
                              {' '}
                              · {item.specialty}
                            </span>
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-600">
                            {item.city}
                            <span aria-hidden="true" className="mx-2 text-neutral-300">
                              ·
                            </span>
                            <span className="font-sans tabular-nums">+52 {item.whatsapp}</span>
                            {item.email && (
                              <>
                                <span aria-hidden="true" className="mx-2 text-neutral-300">
                                  ·
                                </span>
                                <span>{item.email}</span>
                              </>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] rounded-lg transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Escribir por WhatsApp</span>
                          </a>

                          {confirmDeleteId === `ces-${item.id}` ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void handleDeleteCesLead(item.id)}
                                className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[40px] px-2.5 py-1.5 text-xs text-neutral-600"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(`ces-${item.id}`)}
                              aria-label={`Eliminar solicitud CES de ${item.contactName}`}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Diagnostic Answers Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-neutral-500 mb-0.5">Frecuencia actual</p>
                          <p className="text-[#111113] font-medium">{item.postingFrequency}</p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500 mb-0.5">Objetivo principal</p>
                          <p className="text-[#111113] font-medium">{item.primaryGoal}</p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500 mb-0.5">Publicidad / Pauta</p>
                          <p className="text-[#111113] font-medium">{item.paidAdsExperience}</p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500 mb-0.5">Horario preferido</p>
                          <p className="text-[#111113] font-medium">{item.preferredSchedule}</p>
                        </div>
                      </div>

                      {/* Clickable Social Profiles */}
                      <div className="bg-[#F6F6F5] border border-neutral-200/80 rounded-lg p-4 space-y-2">
                        <p className="text-xs text-neutral-500">Redes y presencia digital</p>
                        {item.hasNoSocials || socialEntries.length === 0 ? (
                          <p className="text-sm text-neutral-700">Aún no cuenta con redes.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {socialEntries.map((entry) =>
                              entry.href ? (
                                <a
                                  key={`${item.id}-${entry.key}`}
                                  href={entry.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-300 hover:border-[#E11D2E] hover:text-[#E11D2E] rounded-md text-xs font-medium text-[#111113] transition-colors"
                                >
                                  <span className="font-semibold">{entry.label}:</span>
                                  <span className="max-w-[200px] truncate">{entry.raw}</span>
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                </a>
                              ) : (
                                <span
                                  key={`${item.id}-${entry.key}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-200 rounded-md text-xs text-neutral-700"
                                >
                                  <span className="font-semibold">{entry.label}:</span>
                                  <span>{entry.raw}</span>
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      {/* Status Selector + Notes + Save */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-medium text-neutral-600 mb-1">
                            Estado
                          </label>
                          <select
                            value={draft.status}
                            onChange={(e) =>
                              setCesLeadEdits((prev) => ({
                                ...prev,
                                [item.id]: {
                                  ...draft,
                                  status: e.target.value as CesLeadStatus,
                                },
                              }))
                            }
                            className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-neutral-300 rounded-lg"
                          >
                            {CES_LEAD_STATUSES.map((st) => (
                              <option key={st.value} value={st.value}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-6">
                          <label className="block text-xs font-medium text-neutral-600 mb-1">
                            Notas internas del expediente
                          </label>
                          <input
                            type="text"
                            maxLength={CES_LEAD_LIMITS.adminNotes}
                            value={draft.adminNotes}
                            onChange={(e) =>
                              setCesLeadEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...draft, adminNotes: e.target.value },
                              }))
                            }
                            placeholder="Ej. Auditoría de IG lista, propuesta enviada por WhatsApp"
                            className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-neutral-300 rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => void handleSaveCesLead(item.id)}
                            className="w-full min-h-[42px] px-4 py-2 text-sm font-medium text-white bg-[#111113] hover:bg-neutral-800 disabled:opacity-60 rounded-lg transition-colors"
                          >
                            Guardar cambios
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* =============================================================
            TAB 1: LEADS / PROSPECTOS
        ============================================================= */}
        {activeTab === 'leads' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">Prospectos recibidos</h2>
              <div className="flex items-center gap-1 p-1 bg-[#F2F2F0] rounded-lg overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setLeadStatusFilter('todos')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                    leadStatusFilter === 'todos' ? 'bg-white text-[#111113]' : 'text-neutral-600'
                  }`}
                >
                  Todos
                </button>
                {LEAD_STATUSES.map((st) => (
                  <button
                    key={st.value}
                    type="button"
                    onClick={() => setLeadStatusFilter(st.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                      leadStatusFilter === st.value ? 'bg-white text-[#111113]' : 'text-neutral-600'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-neutral-500 py-8">Cargando prospectos...</p>
            ) : filteredLeads.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center">
                <p className="text-sm text-neutral-600">
                  No hay prospectos en esta vista. Cuando un visitante complete el formulario de
                  contacto, aparecerá aquí al instante.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLeads.map((lead) => {
                  const draft = leadEdits[lead.id] || {
                    status: lead.status,
                    adminNotes: lead.adminNotes || '',
                  };
                  const phoneDigits = lead.phone.replace(/\D/g, '');
                  const replyUrl = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                    `Hola ${lead.fullName}, te escribimos de Agencia Tuespacio en seguimiento a tu solicitud para ${lead.businessName}.`
                  )}`;

                  return (
                    <article
                      key={lead.id}
                      className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-neutral-100 pb-4">
                        <div>
                          <h3 className="font-display text-lg font-semibold text-[#111113]">
                            {lead.fullName}
                            <span className="font-normal text-neutral-500">
                              {' '}
                              · {lead.businessName}
                            </span>
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-600 mt-1">
                            {lead.email}
                            <span aria-hidden="true" className="mx-2 text-neutral-300">
                              ·
                            </span>
                            <span className="font-sans tabular-nums">{lead.phone}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={replyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] rounded-lg transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          {confirmDeleteId === lead.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void handleDeleteLead(lead.id)}
                                className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[40px] px-2.5 py-1.5 text-xs text-neutral-600"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(lead.id)}
                              aria-label={`Eliminar prospecto ${lead.fullName}`}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-neutral-500 mb-0.5">Servicios solicitados</p>
                          <p className="text-[#111113]">{lead.services.join(' · ')}</p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500 mb-0.5">Presupuesto y plazo</p>
                          <p className="text-[#111113]">
                            {lead.budgetRange} · {lead.timeline}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500 mb-0.5">Presencia / ubicación</p>
                          <p className="text-[#111113]">{lead.currentPresence || 'No indicada'}</p>
                        </div>
                      </div>

                      <div className="bg-[#F6F6F5] border border-neutral-200/80 rounded-lg p-4">
                        <p className="text-xs text-neutral-500 mb-1">Objetivo del cliente</p>
                        <p className="text-sm text-neutral-800 leading-relaxed">
                          {lead.projectDetails}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-medium text-neutral-600 mb-1">
                            Estado
                          </label>
                          <select
                            value={draft.status}
                            onChange={(e) =>
                              setLeadEdits((prev) => ({
                                ...prev,
                                [lead.id]: { ...draft, status: e.target.value as LeadStatus },
                              }))
                            }
                            className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-neutral-300 rounded-lg"
                          >
                            {LEAD_STATUSES.map((st) => (
                              <option key={st.value} value={st.value}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-6">
                          <label className="block text-xs font-medium text-neutral-600 mb-1">
                            Notas internas del equipo
                          </label>
                          <input
                            type="text"
                            maxLength={SCHEMA_LIMITS.lead.adminNotes}
                            value={draft.adminNotes}
                            onChange={(e) =>
                              setLeadEdits((prev) => ({
                                ...prev,
                                [lead.id]: { ...draft, adminNotes: e.target.value },
                              }))
                            }
                            placeholder="Ej. Llamada agendada para el jueves 11:00 h"
                            className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-neutral-300 rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => void handleSaveLead(lead.id)}
                            className="w-full min-h-[42px] px-4 py-2 text-sm font-medium text-white bg-[#111113] hover:bg-neutral-800 disabled:opacity-60 rounded-lg transition-colors"
                          >
                            Guardar seguimiento
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* =============================================================
            TAB 2: SERVICES
        ============================================================= */}
        {activeTab === 'services' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSubmitService}
              className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">
                  {editingServiceId ? 'Editar servicio' : 'Nuevo servicio'}
                </h2>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className="text-xs text-neutral-500 hover:text-[#111113]"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Orden</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={serviceForm.order}
                    onChange={(e) =>
                      setServiceForm((f) => ({ ...f, order: Number(e.target.value) }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Categoría
                  </label>
                  <select
                    value={serviceForm.category}
                    onChange={(e) =>
                      setServiceForm((f) => ({
                        ...f,
                        category: e.target.value as ServiceCategory,
                      }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Título *</label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.service.title}
                  value={serviceForm.title}
                  onChange={(e) => setServiceForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Ej. Producción Audiovisual en Sitio"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Tiempo estimado *
                </label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.service.timeline}
                  value={serviceForm.timeline}
                  onChange={(e) => setServiceForm((f) => ({ ...f, timeline: e.target.value }))}
                  placeholder="Ej. Entregas mensuales"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Resumen *</label>
                <textarea
                  rows={3}
                  required
                  maxLength={SCHEMA_LIMITS.service.summary}
                  value={serviceForm.summary}
                  onChange={(e) => setServiceForm((f) => ({ ...f, summary: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Entregables (uno por línea, máx. 8) *
                </label>
                <textarea
                  rows={4}
                  required
                  value={serviceForm.deliverablesText}
                  onChange={(e) =>
                    setServiceForm((f) => ({ ...f, deliverablesText: e.target.value }))
                  }
                  placeholder={'Auditoría comercial\nGuiones mensuales\nReporte de métricas'}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={serviceForm.published}
                  onChange={(e) => setServiceForm((f) => ({ ...f, published: e.target.checked }))}
                  className="w-4 h-4 rounded border-neutral-300"
                />
                <span>Visible en el sitio público</span>
              </label>

              <button
                type="submit"
                disabled={busyAction}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] disabled:opacity-60 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{editingServiceId ? 'Guardar cambios' : 'Agregar servicio'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {services.length === 0 ? (
                <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-sm text-neutral-600">
                  No hay servicios guardados en Firebase todavía.
                </div>
              ) : (
                services.map((srv) => (
                  <div
                    key={srv.id}
                    className="bg-white border border-neutral-200 rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-neutral-500">
                        <span className="font-sans tabular-nums">#{srv.order}</span>
                        <span className="mx-2">·</span>
                        {srv.category}
                        <span className="mx-2">·</span>
                        {srv.published ? 'Publicado' : 'Borrador'}
                      </p>
                      <h3 className="font-display text-base font-semibold text-[#111113]">
                        {srv.title}
                      </h3>
                      <p className="text-sm text-neutral-600">{srv.summary}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(srv.id);
                          setServiceForm({
                            order: srv.order,
                            title: srv.title,
                            category: srv.category,
                            summary: srv.summary,
                            deliverablesText: srv.deliverables.join('\n'),
                            timeline: srv.timeline,
                            published: srv.published,
                          });
                        }}
                        aria-label={`Editar ${srv.title}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setBusyAction(true);
                          try {
                            await deleteServiceItem(srv.id);
                            await loadDashboard();
                            showNotice('success', 'Servicio eliminado.');
                          } catch {
                            showNotice('error', 'Error al eliminar servicio.');
                          } finally {
                            setBusyAction(false);
                          }
                        }}
                        aria-label={`Eliminar ${srv.title}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* =============================================================
            TAB 3: PROJECTS / PORTAFOLIO
        ============================================================= */}
        {activeTab === 'projects' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSubmitProject}
              className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">
                  {editingProjectId ? 'Editar caso' : 'Nuevo caso de éxito'}
                </h2>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="text-xs text-neutral-500 hover:text-[#111113]"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Orden</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={projectForm.order}
                    onChange={(e) =>
                      setProjectForm((f) => ({ ...f, order: Number(e.target.value) }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Categoría
                  </label>
                  <select
                    value={projectForm.category}
                    onChange={(e) =>
                      setProjectForm((f) => ({
                        ...f,
                        category: e.target.value as ServiceCategory,
                      }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.project.clientName}
                    value={projectForm.clientName}
                    onChange={(e) =>
                      setProjectForm((f) => ({ ...f, clientName: e.target.value }))
                    }
                    placeholder="Ej. Karukay Sushi"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Giro *</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.project.industry}
                    value={projectForm.industry}
                    onChange={(e) => setProjectForm((f) => ({ ...f, industry: e.target.value }))}
                    placeholder="Ej. Gastronomía"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Métrica de resultado *
                </label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.project.headlineMetric}
                  value={projectForm.headlineMetric}
                  onChange={(e) =>
                    setProjectForm((f) => ({ ...f, headlineMetric: e.target.value }))
                  }
                  placeholder="Ej. +140% reservas en 90 días"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Resumen *</label>
                <textarea
                  rows={2}
                  required
                  maxLength={SCHEMA_LIMITS.project.summary}
                  value={projectForm.summary}
                  onChange={(e) => setProjectForm((f) => ({ ...f, summary: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Reto *</label>
                <textarea
                  rows={2}
                  required
                  maxLength={SCHEMA_LIMITS.project.challenge}
                  value={projectForm.challenge}
                  onChange={(e) => setProjectForm((f) => ({ ...f, challenge: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Solución ejecutada *
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={SCHEMA_LIMITS.project.solution}
                  value={projectForm.solution}
                  onChange={(e) => setProjectForm((f) => ({ ...f, solution: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  URL de imagen (opcional — vacío usa tarjeta tipográfica)
                </label>
                <input
                  type="text"
                  maxLength={SCHEMA_LIMITS.project.imageUrl}
                  value={projectForm.imageUrl}
                  onChange={(e) => setProjectForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://... o selecciona una imagen editorial"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {IMAGE_PRESETS.slice(0, 4).map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setProjectForm((f) => ({ ...f, imageUrl: preset.url }))}
                      className="px-2.5 py-1 text-xs bg-[#F2F2F0] hover:bg-neutral-200 rounded text-neutral-700 transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-5">
                <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={projectForm.published}
                    onChange={(e) =>
                      setProjectForm((f) => ({ ...f, published: e.target.checked }))
                    }
                    className="w-4 h-4 rounded"
                  />
                  <span>Publicado</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={projectForm.featured}
                    onChange={(e) => setProjectForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="w-4 h-4 rounded"
                  />
                  <span>Destacado</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={busyAction}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] disabled:opacity-60 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{editingProjectId ? 'Guardar cambios' : 'Agregar caso'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {projects.length === 0 ? (
                <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-sm text-neutral-600">
                  No hay casos guardados en Firebase todavía.
                </div>
              ) : (
                projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-white border border-neutral-200 rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-neutral-500">
                        <span className="font-sans tabular-nums">#{proj.order}</span>
                        <span className="mx-2">·</span>
                        {proj.category}
                        <span className="mx-2">·</span>
                        {proj.published ? 'Publicado' : 'Borrador'}
                      </p>
                      <h3 className="font-display text-base font-semibold text-[#111113]">
                        {proj.clientName}
                      </h3>
                      <p className="font-sans tabular-nums text-xs text-[#E11D2E]">
                        {proj.headlineMetric}
                      </p>
                      <p className="text-sm text-neutral-600">{proj.summary}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjectId(proj.id);
                          setProjectForm({
                            order: proj.order,
                            clientName: proj.clientName,
                            industry: proj.industry,
                            category: proj.category,
                            headlineMetric: proj.headlineMetric,
                            summary: proj.summary,
                            challenge: proj.challenge,
                            solution: proj.solution,
                            imageUrl: proj.imageUrl,
                            featured: proj.featured,
                            published: proj.published,
                          });
                        }}
                        aria-label={`Editar ${proj.clientName}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setBusyAction(true);
                          try {
                            await deleteProjectItem(proj.id);
                            await loadDashboard();
                            showNotice('success', 'Caso eliminado.');
                          } catch {
                            showNotice('error', 'Error al eliminar el caso.');
                          } finally {
                            setBusyAction(false);
                          }
                        }}
                        aria-label={`Eliminar ${proj.clientName}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* =============================================================
            TAB 4: VIDEO TESTIMONIALS
        ============================================================= */}
        {activeTab === 'testimonials' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSubmitTestimonial}
              className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">
                  {editingTestimonialId ? 'Editar testimonio' : 'Nuevo testimonio en video'}
                </h2>
                {editingTestimonialId && (
                  <button
                    type="button"
                    onClick={resetTestimonialForm}
                    className="text-xs text-neutral-500 hover:text-[#111113]"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Orden</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={testimonialForm.order}
                    onChange={(e) =>
                      setTestimonialForm((f) => ({ ...f, order: Number(e.target.value) }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Formato</label>
                  <select
                    value={testimonialForm.orientation}
                    onChange={(e) =>
                      setTestimonialForm((f) => ({
                        ...f,
                        orientation: e.target.value as VideoOrientation,
                      }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                  >
                    <option value="vertical">Vertical 9:16</option>
                    <option value="horizontal">Horizontal 16:9</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Duración
                  </label>
                  <input
                    type="text"
                    maxLength={SCHEMA_LIMITS.testimonial.duration}
                    value={testimonialForm.duration}
                    onChange={(e) =>
                      setTestimonialForm((f) => ({ ...f, duration: e.target.value }))
                    }
                    placeholder="0:48"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Nombre del cliente *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.testimonial.clientName}
                    value={testimonialForm.clientName}
                    onChange={(e) =>
                      setTestimonialForm((f) => ({ ...f, clientName: e.target.value }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Cargo / Rol *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.testimonial.role}
                    value={testimonialForm.role}
                    onChange={(e) => setTestimonialForm((f) => ({ ...f, role: e.target.value }))}
                    placeholder="Fundador / Director"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.testimonial.company}
                    value={testimonialForm.company}
                    onChange={(e) => setTestimonialForm((f) => ({ ...f, company: e.target.value }))}
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Métrica obtenida *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.testimonial.outcomeMetric}
                    value={testimonialForm.outcomeMetric}
                    onChange={(e) =>
                      setTestimonialForm((f) => ({ ...f, outcomeMetric: e.target.value }))
                    }
                    placeholder="Ej. +120% mensajes en 60 días"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  URL del video (YouTube, YouTube Shorts, Vimeo o MP4) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.testimonial.videoUrl}
                  value={testimonialForm.videoUrl}
                  onChange={(e) => setTestimonialForm((f) => ({ ...f, videoUrl: e.target.value }))}
                  placeholder="https://youtube.com/shorts/... o https://vimeo.com/..."
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Miniatura / Póster ligero (carga rápida)
                </label>
                <input
                  type="text"
                  maxLength={SCHEMA_LIMITS.testimonial.posterUrl}
                  value={testimonialForm.posterUrl}
                  onChange={(e) => setTestimonialForm((f) => ({ ...f, posterUrl: e.target.value }))}
                  placeholder="URL de imagen de portada"
                  className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {IMAGE_PRESETS.slice(3).map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setTestimonialForm((f) => ({ ...f, posterUrl: preset.url }))}
                      className="px-2.5 py-1 text-xs bg-[#F2F2F0] hover:bg-neutral-200 rounded text-neutral-700 transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Cita del testimonio *
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={SCHEMA_LIMITS.testimonial.quote}
                  value={testimonialForm.quote}
                  onChange={(e) => setTestimonialForm((f) => ({ ...f, quote: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={testimonialForm.published}
                  onChange={(e) =>
                    setTestimonialForm((f) => ({ ...f, published: e.target.checked }))
                  }
                  className="w-4 h-4 rounded"
                />
                <span>Publicado en el sitio</span>
              </label>

              <button
                type="submit"
                disabled={busyAction}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] disabled:opacity-60 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{editingTestimonialId ? 'Guardar cambios' : 'Agregar testimonio'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {testimonials.length === 0 ? (
                <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-sm text-neutral-600">
                  No hay testimonios guardados en Firebase todavía.
                </div>
              ) : (
                testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white border border-neutral-200 rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-neutral-500">
                        <span className="font-sans tabular-nums">#{t.order}</span>
                        <span className="mx-2">·</span>
                        {t.orientation === 'vertical' ? 'Vertical 9:16' : 'Horizontal 16:9'}
                        <span className="mx-2">·</span>
                        {t.duration}
                        <span className="mx-2">·</span>
                        {t.published ? 'Publicado' : 'Borrador'}
                      </p>
                      <h3 className="font-display text-base font-semibold text-[#111113]">
                        {t.clientName} — {t.company}
                      </h3>
                      <p className="font-sans tabular-nums text-xs text-[#E11D2E]">
                        {t.outcomeMetric}
                      </p>
                      <p className="text-sm text-neutral-600">“{t.quote}”</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTestimonialId(t.id);
                          setTestimonialForm({
                            order: t.order,
                            clientName: t.clientName,
                            role: t.role,
                            company: t.company,
                            quote: t.quote,
                            outcomeMetric: t.outcomeMetric,
                            videoUrl: t.videoUrl,
                            posterUrl: t.posterUrl,
                            orientation: t.orientation,
                            duration: t.duration,
                            published: t.published,
                          });
                        }}
                        aria-label={`Editar testimonio de ${t.clientName}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setBusyAction(true);
                          try {
                            await deleteTestimonialItem(t.id);
                            await loadDashboard();
                            showNotice('success', 'Testimonio eliminado.');
                          } catch {
                            showNotice('error', 'Error al eliminar testimonio.');
                          } finally {
                            setBusyAction(false);
                          }
                        }}
                        aria-label={`Eliminar testimonio de ${t.clientName}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* =============================================================
            TAB 5: SITE CONFIG / CONFIGURACIÓN
        ============================================================= */}
        {activeTab === 'settings' && (
          <section className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 max-w-3xl">
            <h2 className="font-display text-xl font-semibold mb-1">Configuración del sitio</h2>
            <p className="text-sm text-neutral-600 mb-6">
              Actualiza la portada principal, cifras de confianza y el número de WhatsApp destino.
            </p>

            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Titular principal del Hero
                </label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.siteConfig.heroTitle}
                  value={siteConfig.heroTitle}
                  onChange={(e) => setSiteConfig((c) => ({ ...c, heroTitle: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Subtítulo descriptivo del Hero
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={SCHEMA_LIMITS.siteConfig.heroSubtitle}
                  value={siteConfig.heroSubtitle}
                  onChange={(e) => setSiteConfig((c) => ({ ...c, heroSubtitle: e.target.value }))}
                  className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Texto del botón principal (CTA)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.siteConfig.heroCtaLabel}
                    value={siteConfig.heroCtaLabel}
                    onChange={(e) => setSiteConfig((c) => ({ ...c, heroCtaLabel: e.target.value }))}
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Número de WhatsApp destino (con lada, ej. +52 993...)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.siteConfig.whatsappNumber}
                    value={siteConfig.whatsappNumber}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, whatsappNumber: e.target.value }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Correo de contacto
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={SCHEMA_LIMITS.siteConfig.contactEmail}
                    value={siteConfig.contactEmail}
                    onChange={(e) => setSiteConfig((c) => ({ ...c, contactEmail: e.target.value }))}
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Ubicación
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.siteConfig.location}
                    value={siteConfig.location}
                    onChange={(e) => setSiteConfig((c) => ({ ...c, location: e.target.value }))}
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Instagram
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.siteConfig.instagramHandle}
                    value={siteConfig.instagramHandle}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, instagramHandle: e.target.value }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-neutral-100">
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-neutral-600">Métrica 1</label>
                  <input
                    type="text"
                    value={siteConfig.clientsMetricValue}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, clientsMetricValue: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                  <input
                    type="text"
                    value={siteConfig.clientsMetricLabel}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, clientsMetricLabel: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs border border-neutral-300 rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-neutral-600">Métrica 2</label>
                  <input
                    type="text"
                    value={siteConfig.yearsMetricValue}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, yearsMetricValue: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                  <input
                    type="text"
                    value={siteConfig.yearsMetricLabel}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, yearsMetricLabel: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs border border-neutral-300 rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-neutral-600">Métrica 3</label>
                  <input
                    type="text"
                    value={siteConfig.productionsMetricValue}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, productionsMetricValue: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-sm border border-neutral-300 rounded-lg font-sans tabular-nums"
                  />
                  <input
                    type="text"
                    value={siteConfig.productionsMetricLabel}
                    onChange={(e) =>
                      setSiteConfig((c) => ({ ...c, productionsMetricLabel: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs border border-neutral-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={busyAction}
                  className="min-h-[46px] px-6 py-2.5 text-sm font-medium text-white bg-[#E11D2E] hover:bg-[#9F1220] disabled:opacity-60 rounded-lg transition-colors"
                >
                  {busyAction ? 'Guardando...' : 'Guardar configuración'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
