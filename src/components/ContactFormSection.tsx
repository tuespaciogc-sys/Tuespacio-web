import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2 } from 'lucide-react';
import { ADDITIONAL_SERVICES, OFFICIAL_LINKS } from '../data/defaultContent';
import { createPublicLead } from '../services/firestoreService';
import { EMAIL_REGEX, SCHEMA_LIMITS, ServiceItem, SiteConfig } from '../types';
import {
  DiagonalArrowIcon,
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './BrandIcons';
import { PageHeroCover } from './PageHeroCover';

gsap.registerPlugin(ScrollTrigger);

interface ContactFormSectionProps {
  config: SiteConfig;
  services: ServiceItem[];
  preselectedService: string | null;
  onBackHome: () => void;
}

const BUDGET_OPTIONS = [
  '$1,000 semanal · Paquete Básico',
  '$3,500 quincenal · Paquete Ideal',
  '$9,000 mensual · Paquete Plus',
  'Pago único · Servicio Esencial ($1,000–$5,500)',
];

const TIMELINE_OPTIONS = ['Inmediato', '2 a 4 semanas', 'Próximo mes'];

export function ContactFormSection({
  config,
  services,
  preselectedService,
  onBackHome,
}: ContactFormSectionProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const serviceOptions = useMemo(() => {
    const planTitles = services.map((s) => s.title);
    const addonTitles = ADDITIONAL_SERVICES.map((a) => `${a.title} (${a.price})`);
    const base =
      planTitles.length > 0
        ? [...planTitles, ...addonTitles, 'Podcast · Patrocinio / Estudio', 'Top 3 · El Reality']
        : [
            'BÁSICO',
            'IDEAL',
            'PLUS',
            ...addonTitles,
            'Podcast · Patrocinio / Estudio',
            'Top 3 · El Reality',
          ];
    return Array.from(new Set(base));
  }, [services]);

  const [selectedServices, setSelectedServices] = useState<string[]>([serviceOptions[0]]);
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[1]);
  const [timeline, setTimeline] = useState(TIMELINE_OPTIONS[0]);
  const [currentPresence, setCurrentPresence] = useState('');
  const [projectDetails, setProjectDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    leadId: string;
    whatsappUrl: string;
    summaryText: string;
  } | null>(null);

  useEffect(() => {
    if (!preselectedService) return;
    setSelectedServices((prev) =>
      prev.includes(preselectedService) ? prev : [...prev.slice(0, 5), preselectedService]
    );
  }, [preselectedService]);

  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.js-contact-col',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.js-contact-col',
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  const toggleService = (title: string) => {
    setSelectedServices((prev) => {
      if (prev.includes(title)) {
        return prev.length > 1 ? prev.filter((item) => item !== title) : prev;
      }
      if (prev.length >= SCHEMA_LIMITS.lead.maxServices) return prev;
      return [...prev, title];
    });
  };

  const buildWhatsappUrl = (summary: string): string => {
    const digits = (config.whatsappNumber || '529932081074').replace(/\D/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(summary)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError('Ingresa tu nombre.');
      return;
    }
    if (businessName.trim().length < 1) {
      setFormError('Indica el nombre de tu negocio.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setFormError('Ingresa un correo válido.');
      return;
    }
    if (phone.trim().replace(/\D/g, '').length < 7) {
      setFormError('Ingresa tu WhatsApp.');
      return;
    }
    if (projectDetails.trim().length < 5) {
      setFormError('Cuéntanos brevemente tu objetivo.');
      return;
    }

    setSubmitting(true);
    try {
      const leadId = await createPublicLead({
        fullName,
        businessName,
        email,
        phone,
        services: selectedServices,
        budgetRange,
        timeline,
        currentPresence,
        projectDetails,
      });

      const summaryText = [
        `Hola Tuespacio, quiero cotizar:`,
        `• Nombre: ${fullName.trim()}`,
        `• Negocio: ${businessName.trim()}`,
        `• Interés: ${selectedServices.join(', ')}`,
        `• Presupuesto: ${budgetRange}`,
        `• Inicio: ${timeline}`,
        currentPresence.trim() ? `• Red / Ubicación: ${currentPresence.trim()}` : null,
        `• Objetivo: ${projectDetails.trim()}`,
      ]
        .filter(Boolean)
        .join('\n');

      setSubmittedState({
        leadId,
        whatsappUrl: buildWhatsappUrl(summaryText),
        summaryText,
      });

      setFullName('');
      setBusinessName('');
      setEmail('');
      setPhone('');
      setCurrentPresence('');
      setProjectDetails('');
    } catch {
      setFormError('No se pudo enviar. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayOptions = useMemo(() => {
    return Array.from(new Set([...serviceOptions, ...selectedServices]));
  }, [serviceOptions, selectedServices]);

  return (
    <section
      ref={sectionRef}
      id="contacto"
      className="bg-white text-[#0B0B0D] overflow-x-clip"
    >
      {/* Full-Viewport Animated Cover matching Home */}
      <PageHeroCover
        eyebrow="/contacto"
        title="Empecemos"
        accentWord="hoy."
        subtitle="Cuéntanos tu meta y recibe tu propuesta directa en WhatsApp."
        corridorWords={['tuespacio', 'contacto', 'cotizar']}
        onBackHome={onBackHome}
      />

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Minimalist Contact Left Column */}
          <div className="js-contact-col lg:col-span-5 space-y-10">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
                Atención directa
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] text-[#0B0B0D] leading-[0.98]">
                Hablemos de tu{' '}
                <span className="font-editorial italic font-normal text-[#E11D2E] text-[1.08em]">
                  marca.
                </span>
              </h2>
              <p className="mt-4 text-sm text-neutral-500 max-w-[34ch] leading-relaxed">
                Elige paquete Básico, Ideal, Plus o servicio esencial y te respondemos en minutos.
              </p>
            </div>

            <div className="border-t border-black/10 pt-7 space-y-5 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                  WhatsApp
                </p>
                <a
                  href={`https://wa.me/${(config.whatsappNumber || '529932081074').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display tabular-nums text-lg font-semibold text-[#0B0B0D] hover:text-[#E11D2E] transition-colors inline-flex items-center gap-2 mt-1"
                >
                  <WhatsAppIcon className="w-4.5 h-4.5 text-[#E11D2E]" />
                  <span>{config.whatsappNumber}</span>
                  <DiagonalArrowIcon className="w-3.5 h-3.5 text-neutral-400" />
                </a>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                  Correo
                </p>
                <a
                  href={`mailto:${config.contactEmail}`}
                  className="font-medium text-[#0B0B0D] hover:text-[#E11D2E] transition-colors block mt-1"
                >
                  {config.contactEmail}
                </a>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                  Ubicación
                </p>
                <p className="font-medium text-[#0B0B0D] mt-1">{config.location}</p>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                {[
                  { label: 'Facebook', href: OFFICIAL_LINKS.facebook, Icon: FacebookIcon },
                  { label: 'TikTok', href: OFFICIAL_LINKS.tiktok, Icon: TikTokIcon },
                  { label: 'Instagram', href: OFFICIAL_LINKS.instagram, Icon: InstagramIcon },
                  { label: 'YouTube', href: OFFICIAL_LINKS.youtube, Icon: YouTubeIcon },
                ].map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-10 h-10 rounded-full border border-black/12 hover:border-[#0B0B0D] hover:bg-[#0B0B0D] text-[#0B0B0D] hover:text-white inline-flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Dynamic Contact Form */}
          <div className="js-contact-col lg:col-span-7 bg-[#F6F6F5] border border-black/10 rounded-3xl p-6 sm:p-10">
            {submittedState ? (
              <div className="space-y-5 py-4">
                <div className="inline-flex items-center gap-2.5 text-[#0B0B0D]">
                  <CheckCircle2 className="w-6 h-6 shrink-0 text-[#E11D2E]" />
                  <span className="font-display text-xl font-bold text-[#0B0B0D]">
                    Solicitud guardada
                  </span>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-neutral-700 bg-white border border-black/10 rounded-xl p-4 leading-relaxed">
                  {submittedState.summaryText}
                </pre>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={submittedState.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B0B0D] hover:bg-[#E11D2E] rounded-full transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Abrir en WhatsApp</span>
                    <DiagonalArrowIcon className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmittedState(null)}
                    className="min-h-[44px] px-4 py-2 text-sm font-medium text-neutral-600 hover:text-[#0B0B0D]"
                  >
                    Nueva cotización
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-2.5">
                    Paquete o servicio
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {displayOptions.map((title) => {
                      const active = selectedServices.includes(title);
                      return (
                        <button
                          key={title}
                          type="button"
                          onClick={() => toggleService(title)}
                          aria-pressed={active}
                          className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors text-left ${
                            active
                              ? 'bg-[#0B0B0D] text-white border-[#0B0B0D]'
                              : 'bg-white text-neutral-700 border-black/10 hover:border-black/40'
                          }`}
                        >
                          {title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    id="lead-name"
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.lead.fullName}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nombre completo *"
                    aria-label="Nombre completo"
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none"
                  />
                  <input
                    id="lead-business"
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.lead.businessName}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Negocio *"
                    aria-label="Nombre de tu negocio"
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    id="lead-email"
                    type="email"
                    required
                    maxLength={SCHEMA_LIMITS.lead.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Correo *"
                    aria-label="Correo electrónico"
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none"
                  />
                  <input
                    id="lead-phone"
                    type="tel"
                    required
                    maxLength={SCHEMA_LIMITS.lead.phone}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="WhatsApp *"
                    aria-label="Teléfono o WhatsApp"
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none font-sans tabular-nums"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select
                    id="lead-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    aria-label="Inversión estimada"
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none"
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <select
                    id="lead-timeline"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    aria-label="Cuándo iniciar"
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none"
                  >
                    {TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        Inicio: {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  id="lead-presence"
                  type="text"
                  maxLength={SCHEMA_LIMITS.lead.currentPresence}
                  value={currentPresence}
                  onChange={(e) => setCurrentPresence(e.target.value)}
                  placeholder="Instagram, Facebook o ubicación (opcional)"
                  aria-label="Redes o ubicación"
                  className="w-full min-h-[46px] px-4 py-2.5 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none"
                />

                <textarea
                  id="lead-details"
                  required
                  rows={3}
                  maxLength={SCHEMA_LIMITS.lead.projectDetails}
                  value={projectDetails}
                  onChange={(e) => setProjectDetails(e.target.value)}
                  placeholder="¿Qué resultado buscas? *"
                  aria-label="Objetivo principal"
                  className="w-full px-4 py-3 text-sm bg-white border border-black/10 rounded-xl focus:border-[#E11D2E] focus:outline-none resize-y"
                />

                {formError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#E11D2E] bg-white border border-[#E11D2E]/40 rounded-xl px-4 py-3"
                  >
                    {formError}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto min-h-[50px] px-8 py-3 text-sm font-semibold text-white bg-[#0B0B0D] hover:bg-[#E11D2E] disabled:opacity-60 rounded-full transition-colors"
                >
                  {submitting ? 'Enviando...' : 'Enviar y abrir WhatsApp'}
                </motion.button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
