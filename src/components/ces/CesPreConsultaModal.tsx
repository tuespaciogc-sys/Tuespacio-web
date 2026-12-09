import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { createPublicCesLead } from '../../services/firestoreService';
import {
  CES_LEAD_LIMITS,
  CES_PAID_ADS_OPTIONS,
  CES_POSTING_FREQUENCIES,
  CES_PREFERRED_SCHEDULES,
  CesSocialLinks,
  EMAIL_REGEX,
} from '../../types';
import { CES_EASE } from './cesData';
import { RegistrationGrid } from './CesIllustrations';

interface CesPreConsultaModalProps {
  open: boolean;
  onClose: () => void;
}

const TOTAL_STEPS = 6;
const AGENCY_WHATSAPP_NUMBER = '529932081074';

const SPECIALTY_SUGGESTIONS = [
  'Ginecología',
  'Pediatría',
  'Dermatología',
  'Cardiología',
  'Odontología',
  'Ortodoncia',
  'Nutrición',
  'Psicología',
  'Traumatología',
  'Oftalmología',
  'Neurología',
  'Urología',
  'Endocrinología',
  'Medicina interna',
  'Cirugía plástica',
  'Otorrinolaringología',
  'Gastroenterología',
  'Fisioterapia',
  'Medicina estética',
  'Neumología',
  'Reumatología',
  'Oncología',
] as const;

const CITY_OPTIONS = [
  'Villahermosa',
  'Cárdenas',
  'Huimanguillo',
  'Jalpa',
  'Otra',
] as const;

const SOCIAL_FIELDS: {
  key: keyof CesSocialLinks;
  label: string;
  placeholder: string;
}[] = [
  { key: 'facebook', label: 'Facebook', placeholder: 'Ej. facebook.com/tuconsulta o @tuconsulta' },
  { key: 'instagram', label: 'Instagram', placeholder: 'Ej. @dr.tuconsulta o instagram.com/...' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'Ej. @dr.tuconsulta o tiktok.com/@...' },
  { key: 'googleMaps', label: 'Perfil de Google Maps', placeholder: 'Pega el enlace de tu perfil en Google Maps' },
  { key: 'website', label: 'Sitio web', placeholder: 'Ej. https://tuconsultorio.com' },
];

const GOAL_OPTIONS = [
  'Más pacientes nuevos',
  'Dar a conocer un servicio o tratamiento',
  'Posicionarme como referente en mi especialidad',
  'Otro',
] as const;

// 6-beat ECG pulse path (viewBox 0 0 600 32)
const STEP_ECG_PATH =
  'M 0 18 L 36 18 L 43 13 L 48 25 L 54 4 L 60 27 L 65 15 L 72 18 L 136 18 L 143 13 L 148 25 L 154 4 L 160 27 L 165 15 L 172 18 L 236 18 L 243 13 L 248 25 L 254 4 L 260 27 L 265 15 L 272 18 L 336 18 L 343 13 L 348 25 L 354 4 L 360 27 L 365 15 L 372 18 L 436 18 L 443 13 L 448 25 L 454 4 L 460 27 L 465 15 L 472 18 L 536 18 L 543 13 L 548 25 L 554 4 L 560 27 L 565 15 L 572 18 L 600 18';

function isValidMexicanWhatsapp(digits: string): boolean {
  if (!/^[0-9]{10}$/.test(digits)) return false;
  // Mexican 10-digit numbers never start with 0 or 1, and reject repeated-digit junk
  if (digits.startsWith('0') || digits.startsWith('1')) return false;
  if (/^(\d)\1{9}$/.test(digits)) return false;
  return true;
}

function makeFallbackFolioSuffix(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

interface SubmittedSummary {
  folio: string;
  savedToCloud: boolean;
  whatsappUrl: string;
  contactName: string;
  specialty: string;
}

export function CesPreConsultaModal({ open, onClose }: CesPreConsultaModalProps) {
  const prefersReduced = useReducedMotion();

  // Wizard step state (1..6)
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [error, setError] = useState<string | null>(null);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);

  // Step 1
  const [specialty, setSpecialty] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cityChoice, setCityChoice] = useState<string>('Villahermosa');
  const [otherCity, setOtherCity] = useState('');

  // Step 2
  const [hasNoSocials, setHasNoSocials] = useState(false);
  const [selectedSocials, setSelectedSocials] = useState<Record<keyof CesSocialLinks, boolean>>({
    facebook: false,
    instagram: false,
    tiktok: false,
    googleMaps: false,
    website: false,
  });
  const [socials, setSocials] = useState<CesSocialLinks>({
    facebook: '',
    instagram: '',
    tiktok: '',
    googleMaps: '',
    website: '',
  });

  // Step 3
  const [postingFrequency, setPostingFrequency] = useState<
    (typeof CES_POSTING_FREQUENCIES)[number] | ''
  >('');

  // Step 4
  const [goalChoice, setGoalChoice] = useState<string>('');
  const [otherGoal, setOtherGoal] = useState('');

  // Step 5
  const [paidAdsExperience, setPaidAdsExperience] = useState<
    (typeof CES_PAID_ADS_OPTIONS)[number] | ''
  >('');

  // Step 6
  const [contactName, setContactName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [preferredSchedule, setPreferredSchedule] = useState<
    (typeof CES_PREFERRED_SCHEDULES)[number] | ''
  >('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [privacyHighlight, setPrivacyHighlight] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const privacyBlockRef = useRef<HTMLDivElement | null>(null);

  // Lock background html + body scroll while modal is open
  useEffect(() => {
    if (!open) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [open]);

  // Scroll modal content to top on step change or open
  useEffect(() => {
    if (open && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [open, step, submitted]);

  const filteredSpecialties = useMemo(() => {
    const q = specialty.trim().toLowerCase();
    if (!q) return SPECIALTY_SUGGESTIONS;
    return SPECIALTY_SUGGESTIONS.filter((item) => item.toLowerCase().includes(q));
  }, [specialty]);

  const resolvedCity = cityChoice === 'Otra' ? otherCity.trim() : cityChoice;
  const resolvedGoal = goalChoice === 'Otro' ? otherGoal.trim() : goalChoice;

  const toggleSocial = (key: keyof CesSocialLinks) => {
    setError(null);
    setHasNoSocials(false);
    setSelectedSocials((prev) => {
      const nextVal = !prev[key];
      if (!nextVal) {
        setSocials((s) => ({ ...s, [key]: '' }));
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const toggleNoSocials = () => {
    setError(null);
    setHasNoSocials((prev) => {
      const next = !prev;
      if (next) {
        setSelectedSocials({
          facebook: false,
          instagram: false,
          tiktok: false,
          googleMaps: false,
          website: false,
        });
        setSocials({
          facebook: '',
          instagram: '',
          tiktok: '',
          googleMaps: '',
          website: '',
        });
      }
      return next;
    });
  };

  const validateCurrentStep = useCallback((): string | null => {
    if (step === 1) {
      if (specialty.trim().length < 2) {
        return 'Indica tu especialidad médica (mínimo 2 caracteres).';
      }
      if (!cityChoice) {
        return 'Selecciona tu ciudad.';
      }
      if (cityChoice === 'Otra' && otherCity.trim().length < 2) {
        return 'Escribe el nombre de tu ciudad.';
      }
      return null;
    }

    if (step === 2) {
      if (hasNoSocials) return null;
      const activeKeys = (Object.keys(selectedSocials) as (keyof CesSocialLinks)[]).filter(
        (k) => selectedSocials[k]
      );
      if (activeKeys.length === 0) {
        return 'Marca al menos una red o selecciona "Aún no tengo redes".';
      }
      for (const key of activeKeys) {
        if (socials[key].trim().length < 2) {
          const fieldLabel = SOCIAL_FIELDS.find((f) => f.key === key)?.label || key;
          return `Pega tu enlace o @usuario de ${fieldLabel}.`;
        }
      }
      return null;
    }

    if (step === 3) {
      if (!postingFrequency) {
        return 'Selecciona con qué frecuencia publicas actualmente.';
      }
      return null;
    }

    if (step === 4) {
      if (!goalChoice) {
        return 'Selecciona tu objetivo principal para la temporada.';
      }
      if (goalChoice === 'Otro' && otherGoal.trim().length < 3) {
        return 'Describe brevemente tu objetivo principal.';
      }
      return null;
    }

    if (step === 5) {
      if (!paidAdsExperience) {
        return 'Indica si has invertido anteriormente en publicidad en redes.';
      }
      return null;
    }

    // Step 6
    if (contactName.trim().length < 2) {
      return 'Escribe cómo prefieres que te llamemos.';
    }
    const cleanWa = whatsapp.replace(/\D/g, '');
    if (!isValidMexicanWhatsapp(cleanWa)) {
      return 'Ingresa un número de WhatsApp válido de México a 10 dígitos (ej. 9931234567).';
    }
    if (email.trim().length > 0 && !EMAIL_REGEX.test(email.trim())) {
      return 'El correo electrónico no tiene un formato válido (o déjalo vacío si prefieres).';
    }
    if (!preferredSchedule) {
      return 'Selecciona tu horario preferido para contactarte.';
    }
    if (!privacyAccepted) {
      setPrivacyHighlight(true);
      window.requestAnimationFrame(() => {
        if (privacyBlockRef.current) {
          privacyBlockRef.current.scrollIntoView({
            behavior: prefersReduced ? 'auto' : 'smooth',
            block: 'center',
          });
        } else if (scrollBodyRef.current) {
          scrollBodyRef.current.scrollTo({
            top: scrollBodyRef.current.scrollHeight,
            behavior: prefersReduced ? 'auto' : 'smooth',
          });
        }
      });
      return 'Debes aceptar el aviso de privacidad para enviar tu expediente.';
    }
    return null;
  }, [
    cityChoice,
    contactName,
    email,
    goalChoice,
    hasNoSocials,
    otherCity,
    otherGoal,
    paidAdsExperience,
    postingFrequency,
    preferredSchedule,
    prefersReduced,
    privacyAccepted,
    selectedSocials,
    socials,
    specialty,
    step,
    whatsapp,
  ]);

  const buildWhatsappSummaryUrl = useCallback(
    (folio: string, cleanWa: string): string => {
      const socialLines: string[] = [];
      if (hasNoSocials) {
        socialLines.push('- Aún no tengo redes');
      } else {
        for (const f of SOCIAL_FIELDS) {
          if (selectedSocials[f.key] && socials[f.key].trim()) {
            socialLines.push(`- ${f.label}: ${socials[f.key].trim()}`);
          }
        }
      }

      const lines = [
        `Hola equipo Tuespacio, acabo de completar mi Pre-Consulta de Campaña CES.`,
        ``,
        `*Folio:* ${folio}`,
        `*Especialidad:* ${specialty.trim()}`,
        `*Ciudad:* ${resolvedCity}`,
        `*Redes actuales:*`,
        ...(socialLines.length > 0 ? socialLines : ['- Sin especificar']),
        `*Frecuencia de publicación:* ${postingFrequency}`,
        `*Objetivo principal:* ${resolvedGoal}`,
        `*Publicidad pagada en redes:* ${paidAdsExperience}`,
        `*Nombre:* ${contactName.trim()}`,
        `*WhatsApp:* ${cleanWa}`,
        ...(email.trim() ? [`*Correo:* ${email.trim()}`] : []),
        `*Horario preferido:* ${preferredSchedule}`,
      ];

      return `https://wa.me/${AGENCY_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    },
    [
      contactName,
      email,
      hasNoSocials,
      paidAdsExperience,
      postingFrequency,
      preferredSchedule,
      resolvedCity,
      resolvedGoal,
      selectedSocials,
      socials,
      specialty,
    ]
  );

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;
    const validationError = validateCurrentStep();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsSubmitting(true);
    const cleanWa = whatsapp.replace(/\D/g, '').slice(0, 10);

    // Anti-spam honeypot check: silently fake success without writing to Firestore
    if (honeypot.trim().length > 0) {
      const fakeFolio = `CES-${makeFallbackFolioSuffix()}`;
      setSubmitted({
        folio: fakeFolio,
        savedToCloud: true,
        whatsappUrl: buildWhatsappSummaryUrl(fakeFolio, cleanWa),
        contactName: contactName.trim(),
        specialty: specialty.trim(),
      });
      setIsSubmitting(false);
      return;
    }

    let folio = '';
    let savedToCloud = true;

    try {
      const docId = await createPublicCesLead({
        specialty: specialty.trim(),
        city: resolvedCity,
        hasNoSocials,
        socials: {
          facebook: selectedSocials.facebook ? socials.facebook.trim() : '',
          instagram: selectedSocials.instagram ? socials.instagram.trim() : '',
          tiktok: selectedSocials.tiktok ? socials.tiktok.trim() : '',
          googleMaps: selectedSocials.googleMaps ? socials.googleMaps.trim() : '',
          website: selectedSocials.website ? socials.website.trim() : '',
        },
        postingFrequency: postingFrequency as (typeof CES_POSTING_FREQUENCIES)[number],
        primaryGoal: resolvedGoal,
        paidAdsExperience: paidAdsExperience as (typeof CES_PAID_ADS_OPTIONS)[number],
        contactName: contactName.trim(),
        whatsapp: cleanWa,
        email: email.trim(),
        preferredSchedule: preferredSchedule as (typeof CES_PREFERRED_SCHEDULES)[number],
        privacyAccepted: true,
      });
      folio = `CES-${docId.slice(0, 4).toUpperCase()}`;
    } catch (err) {
      console.warn('Error al guardar en Firestore; continuando con respaldo WhatsApp:', err);
      savedToCloud = false;
      folio = `CES-${makeFallbackFolioSuffix()}`;
    }

    setSubmitted({
      folio,
      savedToCloud,
      whatsappUrl: buildWhatsappSummaryUrl(folio, cleanWa),
      contactName: contactName.trim(),
      specialty: specialty.trim(),
    });
    setIsSubmitting(false);
  }, [
    buildWhatsappSummaryUrl,
    contactName,
    email,
    hasNoSocials,
    honeypot,
    isSubmitting,
    paidAdsExperience,
    postingFrequency,
    preferredSchedule,
    resolvedCity,
    resolvedGoal,
    selectedSocials,
    socials,
    specialty,
    validateCurrentStep,
    whatsapp,
  ]);

  const handleNext = useCallback(() => {
    const validationError = validateCurrentStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    if (step < TOTAL_STEPS) {
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      void handleSubmit();
    }
  }, [handleSubmit, step, validateCurrentStep]);

  const handleBack = useCallback(() => {
    setError(null);
    if (step > 1) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  }, [step]);

  // Keyboard navigation: Enter advances / submits, Escape closes privacy modal or form
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showPrivacyModal) {
          setShowPrivacyModal(false);
        } else {
          onClose();
        }
        return;
      }

      if (e.key === 'Enter' && !showPrivacyModal && !submitted) {
        const target = e.target as HTMLElement | null;
        if (target?.tagName === 'TEXTAREA' || target?.tagName === 'A') return;
        // Let native buttons handle their own click when focused
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, onClose, open, showPrivacyModal, submitted]);

  const progressRatio = submitted ? 1 : step / TOTAL_STEPS;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Formulario de Pre-Consulta Expediente CES"
          data-lenis-prevent=""
          data-lenis-prevent-wheel=""
          data-lenis-prevent-touch=""
          onWheel={(e) => e.stopPropagation()}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.35, ease: CES_EASE }}
          className="fixed inset-0 h-[100dvh] z-[130] bg-[#F2EFEA] text-[#0B0B0D] flex flex-col overflow-hidden overscroll-contain"
        >
          <RegistrationGrid tone="paper" />

          {/* Top Clinical Form Masthead */}
          <header className="relative z-[3] border-b border-black/15 bg-[#F2EFEA]/95 backdrop-blur-xs shrink-0">
            <div className="max-w-[1100px] mx-auto px-5 sm:px-8 pt-4 pb-3 [@media(max-height:800px)]:pt-2.5 [@media(max-height:800px)]:pb-2">
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em]">
                  <span className="inline-flex items-center gap-2 text-[#C81424] font-semibold">
                    <span className="w-2 h-2 bg-[#C81424]" />
                    <span>FORMULARIO DE PRE-CONSULTA</span>
                  </span>
                  <span className="text-black/35 hidden sm:inline">·</span>
                  <span className="text-black/65 hidden sm:inline">EXPEDIENTE CES</span>
                </div>

                <div className="flex items-center gap-4">
                  {!submitted && (
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/65 tabular-nums">
                      PASO 0{step} / 0{TOTAL_STEPS}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar formulario de pre-consulta"
                    className="w-9 h-9 inline-flex items-center justify-center border border-black/20 hover:border-[#C81424] hover:text-[#C81424] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ECG Pulse Progress Line */}
              <div className="mt-3 [@media(max-height:800px)]:mt-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 600 32"
                  fill="none"
                  className="w-full h-7 [@media(max-height:800px)]:h-5 overflow-visible"
                  preserveAspectRatio="none"
                >
                  <path
                    d={STEP_ECG_PATH}
                    stroke="rgba(11,11,13,0.14)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <motion.path
                    d={STEP_ECG_PATH}
                    stroke="#C81424"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    initial={false}
                    animate={{ pathLength: progressRatio }}
                    transition={{ duration: prefersReduced ? 0.01 : 0.65, ease: CES_EASE }}
                  />
                </svg>
              </div>
            </div>
          </header>

          {/* Main Scrollable Step Canvas (Strictly Bounded Between Header & Footer) */}
          <div
            ref={scrollBodyRef}
            data-lenis-prevent=""
            data-lenis-prevent-wheel=""
            data-lenis-prevent-touch=""
            onWheel={(e) => e.stopPropagation()}
            className="relative z-[2] min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-8 pt-7 pb-20 sm:pt-10 sm:pb-16 [@media(max-height:800px)]:pt-4 [@media(max-height:800px)]:pb-12"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <div className="max-w-[780px] mx-auto">
              {/* Hidden anti-spam honeypot field */}
              <div aria-hidden="true" className="sr-only">
                <label htmlFor="ces-hp-website">No llenar este campo</label>
                <input
                  id="ces-hp-website"
                  name="company_website_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {submitted ? (
                /* ============================================================
                   SUCCESS STAMP SCREEN
                   ============================================================ */
                <motion.div
                  key="ces-success"
                  initial={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 0, clipPath: 'inset(0 0 100% 0)' }
                  }
                  animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
                  transition={{ duration: 0.65, ease: CES_EASE }}
                  className="py-4 sm:py-8 space-y-8"
                >
                  {/* Distressed Clinical Received Stamp */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
                    <motion.div
                      initial={
                        prefersReduced
                          ? { scale: 1, rotate: -9, opacity: 1 }
                          : { scale: 2, rotate: -20, opacity: 0 }
                      }
                      animate={{ scale: 1, rotate: -9, opacity: 1 }}
                      transition={{ duration: 0.45, ease: CES_EASE }}
                      className="w-40 h-40 shrink-0 select-none"
                    >
                      <svg viewBox="0 0 180 180" className="w-full h-full">
                        <circle
                          cx="90"
                          cy="90"
                          r="80"
                          fill="rgba(200,20,36,0.05)"
                          stroke="#C81424"
                          strokeWidth="4"
                        />
                        <circle
                          cx="90"
                          cy="90"
                          r="71"
                          fill="none"
                          stroke="#C81424"
                          strokeWidth="1.2"
                          strokeDasharray="5 3"
                        />
                        <line x1="36" y1="68" x2="144" y2="68" stroke="#C81424" strokeWidth="1.4" />
                        <line x1="36" y1="114" x2="144" y2="114" stroke="#C81424" strokeWidth="1.4" />
                        <text
                          x="90"
                          y="56"
                          textAnchor="middle"
                          fill="#C81424"
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight="700"
                          letterSpacing="2"
                        >
                          EXPEDIENTE
                        </text>
                        <text
                          x="90"
                          y="95"
                          textAnchor="middle"
                          fill="#C81424"
                          fontSize="19"
                          fontFamily="Poppins, sans-serif"
                          fontWeight="800"
                          letterSpacing="-0.5"
                        >
                          {submitted.folio}
                        </text>
                        <text
                          x="90"
                          y="108"
                          textAnchor="middle"
                          fill="#C81424"
                          fontSize="9"
                          fontFamily="monospace"
                          fontWeight="700"
                          letterSpacing="2.4"
                        >
                          RECIBIDO
                        </text>
                        <text
                          x="90"
                          y="134"
                          textAnchor="middle"
                          fill="#C81424"
                          fontSize="8.5"
                          fontFamily="monospace"
                          fontWeight="700"
                          letterSpacing="1.8"
                        >
                          TUESPACIO · 2027
                        </text>
                      </svg>
                    </motion.div>

                    <div className="space-y-2 border-l border-black/15 pl-5">
                      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                        PRE-CONSULTA REGISTRADA
                      </p>
                      <h2
                        className="font-display font-extrabold tracking-[-0.04em] leading-[1.02] text-[#0B0B0D]"
                        style={{ fontSize: 'clamp(1.85rem, 4.4vw, 3.1rem)' }}
                      >
                        Expediente recibido ·{' '}
                        <span className="text-[#C81424]">Folio {submitted.folio}</span>
                      </h2>
                    </div>
                  </div>

                  <p className="text-base sm:text-lg text-black/80 leading-relaxed max-w-2xl">
                    Revisaremos tus redes y te enviaremos tu propuesta personalizada por
                    WhatsApp.
                  </p>

                  {!submitted.savedToCloud && (
                    <p className="font-mono text-xs text-black/65 border-l-2 border-[#C81424] pl-4">
                      Tu conexión impidió el respaldo automático en la nube, pero tu
                      resumen completo está listo para enviarse directo por WhatsApp.
                    </p>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
                    <a
                      href={submitted.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-3 bg-[#0B0B0D] hover:bg-[#C81424] text-white font-display font-bold text-base sm:text-lg px-8 py-5 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Enviar resumen por WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>

                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-black/70 hover:text-black border-b border-black/30 hover:border-black py-2 transition-colors"
                    >
                      <span>Volver al expediente</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* ============================================================
                   STEPS 1 TO 6 WITH MASK TRANSITION
                   ============================================================ */
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`ces-step-${step}`}
                    initial={
                      prefersReduced
                        ? { opacity: 1 }
                        : {
                            opacity: 0,
                            y: direction > 0 ? 22 : -22,
                            clipPath: 'inset(0 0 14% 0)',
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      clipPath: 'inset(0 0 0% 0)',
                    }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            y: direction > 0 ? -18 : 18,
                            clipPath: 'inset(14% 0 0 0)',
                          }
                    }
                    transition={{ duration: 0.36, ease: CES_EASE }}
                    className="space-y-8"
                  >
                    {/* STEP 1: ESPECIALIDAD + CIUDAD */}
                    {step === 1 && (
                      <>
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                            CAMPO 01 · PERFIL CLÍNICO
                          </p>
                          <h2
                            className="mt-2 font-display font-extrabold tracking-[-0.04em] leading-[1.02]"
                            style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)' }}
                          >
                            ¿Cuál es tu{' '}
                            <em className="font-editorial italic font-normal text-[#C81424]">
                              especialidad
                            </em>{' '}
                            y en qué ciudad consultas?
                          </h2>
                        </div>

                        <div className="space-y-7">
                          {/* Specialty with suggestions */}
                          <div className="relative">
                            <label
                              htmlFor="ces-specialty"
                              className="block font-mono text-[11px] uppercase tracking-[0.18em] text-black/60 mb-2"
                            >
                              ESPECIALIDAD MÉDICA O DE LA SALUD *
                            </label>
                            <input
                              id="ces-specialty"
                              type="text"
                              autoFocus
                              maxLength={CES_LEAD_LIMITS.specialty}
                              value={specialty}
                              onFocus={() => setShowSuggestions(true)}
                              onBlur={() => {
                                window.setTimeout(() => setShowSuggestions(false), 160);
                              }}
                              onChange={(e) => {
                                setSpecialty(e.target.value);
                                setShowSuggestions(true);
                                setError(null);
                              }}
                              placeholder="Ej. Dermatología, Cardiología, Odontología..."
                              className="w-full bg-transparent border-b-2 border-black/30 focus:border-[#C81424] focus:outline-none py-3 text-lg sm:text-xl font-display font-semibold placeholder:text-black/30 transition-colors"
                            />

                            {/* Interactive Suggestions List */}
                            {showSuggestions && filteredSpecialties.length > 0 && (
                              <div className="mt-2 max-h-48 overflow-y-auto border border-black/15 bg-white divide-y divide-black/10">
                                {filteredSpecialties.map((item) => (
                                  <button
                                    key={item}
                                    type="button"
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      setSpecialty(item);
                                      setShowSuggestions(false);
                                      setError(null);
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-sm font-medium text-[#0B0B0D] hover:bg-[#F2EFEA] hover:text-[#C81424] transition-colors flex items-center justify-between"
                                  >
                                    <span>{item}</span>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/35">
                                      SELECCIONAR
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* City options */}
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/60 mb-3">
                              CIUDAD DE CONSULTA *
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                              {CITY_OPTIONS.map((cityOpt) => {
                                const selected = cityChoice === cityOpt;
                                return (
                                  <button
                                    key={cityOpt}
                                    type="button"
                                    onClick={() => {
                                      setCityChoice(cityOpt);
                                      setError(null);
                                    }}
                                    className={`text-left px-4 py-3.5 border transition-colors font-display text-sm sm:text-base font-semibold flex items-center justify-between gap-2 ${
                                      selected
                                        ? 'border-[#C81424] bg-[#0B0B0D] text-white'
                                        : 'border-black/20 bg-transparent text-[#0B0B0D] hover:border-black/50'
                                    }`}
                                  >
                                    <span>{cityOpt}</span>
                                    {selected && <Check className="w-4 h-4 text-[#FF2438] shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>

                            {cityChoice === 'Otra' && (
                              <div className="mt-4">
                                <label
                                  htmlFor="ces-other-city"
                                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-black/60 mb-1.5"
                                >
                                  ESPECIFICA TU CIUDAD *
                                </label>
                                <input
                                  id="ces-other-city"
                                  type="text"
                                  maxLength={CES_LEAD_LIMITS.city}
                                  value={otherCity}
                                  onChange={(e) => {
                                    setOtherCity(e.target.value);
                                    setError(null);
                                  }}
                                  placeholder="Ej. Comalcalco, Paraíso, Macuspana..."
                                  className="w-full bg-transparent border-b-2 border-black/30 focus:border-[#C81424] focus:outline-none py-2.5 text-base font-medium placeholder:text-black/30"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    )}

                    {/* STEP 2: REDES ACTUALES */}
                    {step === 2 && (
                      <>
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                            CAMPO 02 · PRESENCIA DIGITAL ACTUAL
                          </p>
                          <h2
                            className="mt-2 font-display font-extrabold tracking-[-0.04em] leading-[1.02]"
                            style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)' }}
                          >
                            ¿Con qué{' '}
                            <em className="font-editorial italic font-normal text-[#C81424]">
                              redes
                            </em>{' '}
                            cuentas actualmente?
                          </h2>
                          <p className="mt-2 text-sm text-black/65">
                            Marca las que usas hoy y pega el enlace o @usuario para revisarlas
                            antes de enviarte tu propuesta.
                          </p>
                        </div>

                        <div className="space-y-3">
                          {SOCIAL_FIELDS.map((field) => {
                            const checked = selectedSocials[field.key];
                            return (
                              <div
                                key={field.key}
                                className={`border transition-colors ${
                                  checked
                                    ? 'border-[#C81424] bg-white/75'
                                    : 'border-black/20 bg-transparent'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => toggleSocial(field.key)}
                                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                                >
                                  <span className="flex items-center gap-3">
                                    <span
                                      className={`w-5 h-5 border flex items-center justify-center transition-colors ${
                                        checked
                                          ? 'border-[#C81424] bg-[#C81424] text-white'
                                          : 'border-black/35 bg-transparent'
                                      }`}
                                    >
                                      {checked && <Check className="w-3.5 h-3.5" />}
                                    </span>
                                    <span className="font-display font-semibold text-base text-[#0B0B0D]">
                                      {field.label}
                                    </span>
                                  </span>
                                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/45">
                                    {checked ? 'ACTIVA' : 'MARCAR'}
                                  </span>
                                </button>

                                {checked && (
                                  <div className="px-4 pb-4 pt-1 border-t border-black/10">
                                    <input
                                      type="text"
                                      maxLength={CES_LEAD_LIMITS.socialLink}
                                      value={socials[field.key]}
                                      onChange={(e) => {
                                        setSocials((prev) => ({
                                          ...prev,
                                          [field.key]: e.target.value,
                                        }));
                                        setError(null);
                                      }}
                                      placeholder={field.placeholder}
                                      className="w-full bg-transparent border-b border-black/30 focus:border-[#C81424] focus:outline-none py-2 text-sm sm:text-base text-[#0B0B0D] placeholder:text-black/35"
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* No socials option */}
                          <button
                            type="button"
                            onClick={toggleNoSocials}
                            className={`w-full px-4 py-3.5 border flex items-center justify-between gap-3 text-left transition-colors ${
                              hasNoSocials
                                ? 'border-[#C81424] bg-[#0B0B0D] text-white'
                                : 'border-black/20 bg-transparent text-[#0B0B0D] hover:border-black/45'
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className={`w-5 h-5 border flex items-center justify-center ${
                                  hasNoSocials
                                    ? 'border-[#FF2438] bg-[#FF2438] text-white'
                                    : 'border-black/35'
                                }`}
                              >
                                {hasNoSocials && <Check className="w-3.5 h-3.5" />}
                              </span>
                              <span className="font-display font-semibold text-base">
                                Aún no tengo redes
                              </span>
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-60">
                              EMPEZAR DESDE CERO
                            </span>
                          </button>
                        </div>
                      </>
                    )}

                    {/* STEP 3: FRECUENCIA DE PUBLICACIÓN */}
                    {step === 3 && (
                      <>
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                            CAMPO 03 · ACTIVIDAD ACTUAL
                          </p>
                          <h2
                            className="mt-2 font-display font-extrabold tracking-[-0.04em] leading-[1.02]"
                            style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)' }}
                          >
                            ¿Con qué{' '}
                            <em className="font-editorial italic font-normal text-[#C81424]">
                              frecuencia
                            </em>{' '}
                            publicas hoy?
                          </h2>
                        </div>

                        <div className="space-y-3">
                          {CES_POSTING_FREQUENCIES.map((option, idx) => {
                            const selected = postingFrequency === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => {
                                  setPostingFrequency(option);
                                  setError(null);
                                }}
                                className={`w-full px-5 py-4 border text-left flex items-center justify-between gap-4 transition-colors ${
                                  selected
                                    ? 'border-[#C81424] bg-[#0B0B0D] text-white'
                                    : 'border-black/20 hover:border-black/50 text-[#0B0B0D]'
                                }`}
                              >
                                <span className="flex items-baseline gap-4">
                                  <span
                                    className={`font-mono text-xs ${
                                      selected ? 'text-[#FF2438]' : 'text-black/40'
                                    }`}
                                  >
                                    0{idx + 1}
                                  </span>
                                  <span className="font-display text-base sm:text-lg font-semibold">
                                    {option}
                                  </span>
                                </span>
                                {selected && <Check className="w-4 h-4 text-[#FF2438] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {/* STEP 4: OBJETIVO PRINCIPAL */}
                    {step === 4 && (
                      <>
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                            CAMPO 04 · META DE TEMPORADA
                          </p>
                          <h2
                            className="mt-2 font-display font-extrabold tracking-[-0.04em] leading-[1.02]"
                            style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)' }}
                          >
                            ¿Cuál es tu{' '}
                            <em className="font-editorial italic font-normal text-[#C81424]">
                              objetivo principal
                            </em>{' '}
                            en estos 3 meses?
                          </h2>
                        </div>

                        <div className="space-y-3">
                          {GOAL_OPTIONS.map((option, idx) => {
                            const selected = goalChoice === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => {
                                  setGoalChoice(option);
                                  setError(null);
                                }}
                                className={`w-full px-5 py-4 border text-left flex items-center justify-between gap-4 transition-colors ${
                                  selected
                                    ? 'border-[#C81424] bg-[#0B0B0D] text-white'
                                    : 'border-black/20 hover:border-black/50 text-[#0B0B0D]'
                                }`}
                              >
                                <span className="flex items-baseline gap-4">
                                  <span
                                    className={`font-mono text-xs ${
                                      selected ? 'text-[#FF2438]' : 'text-black/40'
                                    }`}
                                  >
                                    0{idx + 1}
                                  </span>
                                  <span className="font-display text-base sm:text-lg font-semibold">
                                    {option}
                                  </span>
                                </span>
                                {selected && <Check className="w-4 h-4 text-[#FF2438] shrink-0" />}
                              </button>
                            );
                          })}

                          {goalChoice === 'Otro' && (
                            <div className="pt-2">
                              <label
                                htmlFor="ces-other-goal"
                                className="block font-mono text-[10px] uppercase tracking-[0.18em] text-black/60 mb-1.5"
                              >
                                CUÉNTANOS TU OBJETIVO *
                              </label>
                              <input
                                id="ces-other-goal"
                                type="text"
                                maxLength={CES_LEAD_LIMITS.primaryGoal}
                                value={otherGoal}
                                onChange={(e) => {
                                  setOtherGoal(e.target.value);
                                  setError(null);
                                }}
                                placeholder="Ej. Abrir nueva clínica o posicionar consultas de especialidad..."
                                className="w-full bg-transparent border-b-2 border-black/30 focus:border-[#C81424] focus:outline-none py-2.5 text-base font-medium placeholder:text-black/30"
                              />
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {/* STEP 5: PUBLICIDAD PAGADA */}
                    {step === 5 && (
                      <>
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                            CAMPO 05 · ANTECEDENTE DE PAUTA
                          </p>
                          <h2
                            className="mt-2 font-display font-extrabold tracking-[-0.04em] leading-[1.02]"
                            style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)' }}
                          >
                            ¿Has invertido en{' '}
                            <em className="font-editorial italic font-normal text-[#C81424]">
                              publicidad en redes
                            </em>{' '}
                            anteriormente?
                          </h2>
                        </div>

                        <div className="space-y-3">
                          {CES_PAID_ADS_OPTIONS.map((option, idx) => {
                            const selected = paidAdsExperience === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => {
                                  setPaidAdsExperience(option);
                                  setError(null);
                                }}
                                className={`w-full px-5 py-4 border text-left flex items-center justify-between gap-4 transition-colors ${
                                  selected
                                    ? 'border-[#C81424] bg-[#0B0B0D] text-white'
                                    : 'border-black/20 hover:border-black/50 text-[#0B0B0D]'
                                }`}
                              >
                                <span className="flex items-baseline gap-4">
                                  <span
                                    className={`font-mono text-xs ${
                                      selected ? 'text-[#FF2438]' : 'text-black/40'
                                    }`}
                                  >
                                    0{idx + 1}
                                  </span>
                                  <span className="font-display text-base sm:text-lg font-semibold">
                                    {option}
                                  </span>
                                </span>
                                {selected && <Check className="w-4 h-4 text-[#FF2438] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {/* STEP 6: DATOS DE CONTACTO + AVISO DE PRIVACIDAD */}
                    {step === 6 && (
                      <div className="space-y-6 [@media(max-height:800px)]:space-y-3.5">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                            CAMPO 06 · CONTACTO Y ENVÍO
                          </p>
                          <h2 className="mt-2 [@media(max-height:800px)]:mt-1 font-display font-extrabold tracking-[-0.04em] leading-[1.02] text-[clamp(1.7rem,3.8vw,2.85rem)] [@media(max-height:800px)]:text-[clamp(1.35rem,2.5vw,1.9rem)]">
                            ¿Dónde enviamos tu{' '}
                            <em className="font-editorial italic font-normal text-[#C81424]">
                              propuesta personalizada
                            </em>
                            ?
                          </h2>
                        </div>

                        <div className="space-y-5 [@media(max-height:800px)]:space-y-3">
                          <div>
                            <label
                              htmlFor="ces-contact-name"
                              className="block font-mono text-[11px] uppercase tracking-[0.18em] text-black/60 mb-1.5 [@media(max-height:800px)]:mb-1"
                            >
                              NOMBRE (COMO PREFIERES QUE TE LLAMEMOS) *
                            </label>
                            <input
                              id="ces-contact-name"
                              type="text"
                              autoFocus
                              maxLength={CES_LEAD_LIMITS.contactName}
                              value={contactName}
                              onChange={(e) => {
                                setContactName(e.target.value);
                                setError(null);
                              }}
                              placeholder="Ej. Dra. Laura, Dr. Carlos, Lic. Mariana..."
                              className="w-full bg-transparent border-b-2 border-black/30 focus:border-[#C81424] focus:outline-none py-2.5 [@media(max-height:800px)]:py-1.5 text-lg [@media(max-height:800px)]:text-base font-display font-semibold placeholder:text-black/30"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 [@media(max-height:800px)]:gap-3.5">
                            <div>
                              <div className="flex items-center justify-between mb-1.5 [@media(max-height:800px)]:mb-1">
                                <label
                                  htmlFor="ces-whatsapp"
                                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/60"
                                >
                                  WHATSAPP (10 DÍGITOS MX) *
                                </label>
                                <span className="font-mono text-[10px] text-black/45 tabular-nums">
                                  {whatsapp.length}/10
                                </span>
                              </div>
                              <div className="flex items-baseline gap-2 border-b-2 border-black/30 focus-within:border-[#C81424] transition-colors">
                                <span className="font-mono text-sm text-black/50 select-none">
                                  +52
                                </span>
                                <input
                                  id="ces-whatsapp"
                                  type="tel"
                                  inputMode="numeric"
                                  maxLength={10}
                                  value={whatsapp}
                                  onChange={(e) => {
                                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                                    setWhatsapp(digits);
                                    setError(null);
                                  }}
                                  placeholder="9931234567"
                                  className="w-full bg-transparent focus:outline-none py-2.5 [@media(max-height:800px)]:py-1.5 text-lg [@media(max-height:800px)]:text-base font-display font-semibold tabular-nums placeholder:text-black/30"
                                />
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="ces-email"
                                className="block font-mono text-[11px] uppercase tracking-[0.18em] text-black/60 mb-1.5 [@media(max-height:800px)]:mb-1"
                              >
                                CORREO ELECTRÓNICO (OPCIONAL)
                              </label>
                              <input
                                id="ces-email"
                                type="email"
                                maxLength={CES_LEAD_LIMITS.email}
                                value={email}
                                onChange={(e) => {
                                  setEmail(e.target.value);
                                  setError(null);
                                }}
                                placeholder="correo@ejemplo.com"
                                className="w-full bg-transparent border-b-2 border-black/30 focus:border-[#C81424] focus:outline-none py-2.5 [@media(max-height:800px)]:py-1.5 text-base font-medium placeholder:text-black/30"
                              />
                            </div>
                          </div>

                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/60 mb-2 [@media(max-height:800px)]:mb-1.5">
                              HORARIO PREFERIDO PARA CONTACTARTE *
                            </p>
                            <div className="grid grid-cols-3 gap-2.5">
                              {CES_PREFERRED_SCHEDULES.map((sched) => {
                                const selected = preferredSchedule === sched;
                                return (
                                  <button
                                    key={sched}
                                    type="button"
                                    onClick={() => {
                                      setPreferredSchedule(sched);
                                      setError(null);
                                    }}
                                    className={`py-3 [@media(max-height:800px)]:py-2 px-3 border font-display font-semibold text-sm sm:text-base transition-colors ${
                                      selected
                                        ? 'border-[#C81424] bg-[#0B0B0D] text-white'
                                        : 'border-black/20 hover:border-black/50 text-[#0B0B0D]'
                                    }`}
                                  >
                                    {sched}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Privacy Notice Checkbox (Auto-scroll + Red Highlight Target) */}
                          <div
                            ref={privacyBlockRef}
                            className={`pt-3 [@media(max-height:800px)]:pt-2.5 border-t transition-colors ${
                              privacyHighlight
                                ? 'border-[#C81424] bg-[#C81424]/[0.09] ring-2 ring-[#C81424] p-3.5'
                                : 'border-black/15'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={privacyAccepted}
                                onClick={() => {
                                  setPrivacyAccepted((v) => !v);
                                  setPrivacyHighlight(false);
                                  setError(null);
                                }}
                                className={`mt-0.5 w-5 h-5 shrink-0 border-2 flex items-center justify-center transition-colors ${
                                  privacyAccepted
                                    ? 'border-[#C81424] bg-[#C81424] text-white'
                                    : privacyHighlight
                                      ? 'border-[#C81424] bg-white'
                                      : 'border-black/45 bg-transparent'
                                }`}
                              >
                                {privacyAccepted && <Check className="w-3.5 h-3.5" />}
                              </button>
                              <div className="space-y-1">
                                <p className="text-sm [@media(max-height:800px)]:text-[13px] text-black/85 leading-snug">
                                  Acepto el{' '}
                                  <button
                                    type="button"
                                    onClick={() => setShowPrivacyModal(true)}
                                    className="font-semibold text-[#C81424] underline underline-offset-4 hover:text-[#0B0B0D] transition-colors"
                                  >
                                    aviso de privacidad
                                  </button>{' '}
                                  para que Tuespacio analice mi presencia digital y me contacte con
                                  mi propuesta personalizada. *
                                </p>
                                {privacyHighlight && !privacyAccepted && (
                                  <p className="font-mono text-[11px] font-semibold text-[#C81424]">
                                    Marca esta casilla para poder enviar tu pre-consulta.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Inline Validation Feedback */}
                    {error && (
                      <p
                        role="alert"
                        className="font-mono text-xs text-[#C81424] border-l-2 border-[#C81424] pl-3.5 py-1.5 bg-[#C81424]/[0.05]"
                      >
                        {error}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Bottom Step Navigation Footer */}
          {!submitted && (
            <footer className="relative z-[3] border-t border-black/15 bg-[#F2EFEA]/95 shrink-0">
              <div className="max-w-[1100px] mx-auto px-5 sm:px-8 py-4 [@media(max-height:800px)]:py-2.5 flex items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={step === 1 || isSubmitting}
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-black/70 hover:text-black disabled:opacity-30 disabled:pointer-events-none transition-colors py-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Atrás</span>
                </button>

                <div className="flex items-center gap-4">
                  <span className="hidden md:inline font-mono text-[10px] uppercase tracking-[0.18em] text-black/45">
                    PULSA ENTER ↵
                  </span>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleNext}
                    className="inline-flex items-center gap-3 bg-[#0B0B0D] hover:bg-[#C81424] disabled:opacity-55 text-white font-display font-bold text-sm sm:text-base px-7 py-3.5 [@media(max-height:800px)]:py-2.5 transition-colors"
                  >
                    <span>
                      {step < TOTAL_STEPS
                        ? 'Siguiente'
                        : isSubmitting
                          ? 'Registrando expediente...'
                          : 'Enviar pre-consulta'}
                    </span>
                    {step < TOTAL_STEPS ? (
                      <ArrowRight className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </footer>
          )}

          {/* Privacy Notice Modal (Wheel-Scrollable + Lenis-Isolated) */}
          <AnimatePresence>
            {showPrivacyModal && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Aviso de privacidad simplificado"
                data-lenis-prevent=""
                data-lenis-prevent-wheel=""
                data-lenis-prevent-touch=""
                onWheel={(e) => e.stopPropagation()}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[150] bg-black/75 flex items-center justify-center p-4 sm:p-5 overflow-y-auto overscroll-contain"
                onClick={() => setShowPrivacyModal(false)}
              >
                <motion.div
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.28, ease: CES_EASE }}
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-lg w-full max-h-[85dvh] bg-[#F2EFEA] text-[#0B0B0D] border border-black/20 flex flex-col overflow-hidden"
                >
                  <div className="shrink-0 flex items-start justify-between gap-4 border-b border-black/15 px-6 sm:px-8 pt-6 pb-4">
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C81424] font-semibold inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>AVISO DE PRIVACIDAD SIMPLIFICADO</span>
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#0B0B0D]">
                        Protección de datos · Tuespacio
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPrivacyModal(false)}
                      aria-label="Cerrar aviso de privacidad"
                      className="w-8 h-8 inline-flex items-center justify-center border border-black/20 hover:border-[#C81424] hover:text-[#C81424]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div
                    data-lenis-prevent=""
                    data-lenis-prevent-wheel=""
                    data-lenis-prevent-touch=""
                    onWheel={(e) => e.stopPropagation()}
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 sm:px-8 py-5 space-y-3 text-sm text-black/80 leading-relaxed"
                    style={{ WebkitOverflowScrolling: 'touch' }}
                  >
                    <p>
                      <strong className="text-[#0B0B0D]">Responsable:</strong> Tuespacio, con
                      domicilio en 130 Cerrada Gil y Sáenz, Villahermosa, Tabasco, C.P. 86000.
                    </p>
                    <p>
                      <strong className="text-[#0B0B0D]">Datos recabados:</strong> únicamente los
                      datos proporcionados en este formulario de pre-consulta (especialidad, ciudad,
                      enlaces de redes sociales o sitio web, actividad digital, objetivo, experiencia
                      en pauta, nombre, WhatsApp, correo electrónico opcional y horario preferido).
                    </p>
                    <p>
                      <strong className="text-[#0B0B0D]">Finalidad:</strong> analizar su presencia
                      digital, elaborar una propuesta personalizada para la Campaña CES y
                      contactarle por el medio indicado.
                    </p>
                    <p>
                      <strong className="text-[#0B0B0D]">Transferencia de datos:</strong> sus datos
                      personales no se transfieren a terceros.
                    </p>
                    <p>
                      <strong className="text-[#0B0B0D]">Derechos ARCO:</strong> puede ejercer sus
                      derechos de Acceso, Rectificación, Cancelación u Oposición escribiendo a{' '}
                      <a
                        href="mailto:tuespaciogc@gmail.com"
                        className="font-semibold text-[#C81424] underline underline-offset-2"
                      >
                        tuespaciogc@gmail.com
                      </a>
                      .
                    </p>
                  </div>

                  <div className="shrink-0 border-t border-black/15 px-6 sm:px-8 py-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowPrivacyModal(false)}
                      className="bg-[#0B0B0D] hover:bg-[#C81424] text-white font-mono text-xs uppercase tracking-[0.2em] px-6 py-3 transition-colors"
                    >
                      Entendido
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
