import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { createPublicCesLead } from '../../services/firestoreService';
import {
  CES_LEAD_LIMITS,
  CES_PAID_ADS_OPTIONS,
  CES_POSTING_FREQUENCIES,
  CES_PREFERRED_SCHEDULES,
  CesSocialLinks,
  EMAIL_REGEX,
} from '../../types';
import { CES_WHATSAPP_NUMBER } from './cesData';

interface CesProposalModalProps {
  open: boolean;
  onClose: () => void;
}

const TOTAL_STEPS = 4;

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
  { key: 'facebook', label: 'Facebook', placeholder: 'facebook.com/tuconsulta o @tuconsulta' },
  { key: 'instagram', label: 'Instagram', placeholder: '@dr.tuconsulta o instagram.com/...' },
  { key: 'tiktok', label: 'TikTok', placeholder: '@dr.tuconsulta o tiktok.com/@...' },
  { key: 'googleMaps', label: 'Perfil de Google Maps', placeholder: 'Enlace de tu perfil en Google Maps' },
  { key: 'website', label: 'Sitio web', placeholder: 'https://tuconsultorio.com' },
];

const GOAL_OPTIONS = [
  'Más pacientes nuevos',
  'Dar a conocer un servicio o tratamiento',
  'Posicionarme como referente en mi especialidad',
  'Otro',
] as const;

function isValidMexicanWhatsapp(digits: string): boolean {
  if (!/^[0-9]{10}$/.test(digits)) return false;
  if (digits.startsWith('0') || digits.startsWith('1')) return false;
  if (/^(\d)\1{9}$/.test(digits)) return false;
  return true;
}

interface SubmittedSummary {
  savedToCloud: boolean;
  whatsappUrl: string;
}

export function CesProposalModal({ open, onClose }: CesProposalModalProps) {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);

  // Paso 1: Especialidad y ciudad
  const [specialty, setSpecialty] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cityChoice, setCityChoice] = useState<string>('Villahermosa');
  const [otherCity, setOtherCity] = useState('');

  // Paso 2: Redes actuales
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

  // Paso 3: Situación actual (frecuencia, objetivo, publicidad)
  const [postingFrequency, setPostingFrequency] = useState<
    (typeof CES_POSTING_FREQUENCIES)[number] | ''
  >('');
  const [goalChoice, setGoalChoice] = useState<string>('');
  const [otherGoal, setOtherGoal] = useState('');
  const [paidAdsExperience, setPaidAdsExperience] = useState<
    (typeof CES_PAID_ADS_OPTIONS)[number] | ''
  >('');

  // Paso 4: Datos de contacto y aviso de privacidad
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

  // Lock background scroll while modal is open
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

  // Reset scroll to top on step change or open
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
        return 'Indica tu especialidad (mínimo 2 caracteres).';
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
          return `Escribe tu enlace o usuario de ${fieldLabel}.`;
        }
      }
      return null;
    }

    if (step === 3) {
      if (!postingFrequency) {
        return 'Selecciona tu frecuencia de publicación actual.';
      }
      if (!goalChoice) {
        return 'Selecciona tu objetivo principal.';
      }
      if (goalChoice === 'Otro' && otherGoal.trim().length < 3) {
        return 'Describe brevemente tu objetivo principal.';
      }
      if (!paidAdsExperience) {
        return 'Indica si has invertido anteriormente en publicidad.';
      }
      return null;
    }

    // Paso 4
    if (contactName.trim().length < 2) {
      return 'Escribe tu nombre.';
    }
    const cleanWa = whatsapp.replace(/\D/g, '');
    if (!isValidMexicanWhatsapp(cleanWa)) {
      return 'Ingresa un número de WhatsApp válido de 10 dígitos (ej. 9931234567).';
    }
    if (email.trim().length > 0 && !EMAIL_REGEX.test(email.trim())) {
      return 'El correo electrónico no tiene un formato válido.';
    }
    if (!preferredSchedule) {
      return 'Selecciona tu horario preferido.';
    }
    if (!privacyAccepted) {
      setPrivacyHighlight(true);
      window.requestAnimationFrame(() => {
        if (privacyBlockRef.current) {
          privacyBlockRef.current.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      });
      return 'Debes aceptar el aviso de privacidad para enviar tu solicitud.';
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
    privacyAccepted,
    selectedSocials,
    socials,
    specialty,
    step,
    whatsapp,
  ]);

  const buildWhatsappSummaryUrl = useCallback(
    (cleanWa: string): string => {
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
        'Hola, solicito propuesta para la Campaña CES.',
        '',
        `Especialidad: ${specialty.trim()}`,
        `Ciudad: ${resolvedCity}`,
        'Redes actuales:',
        ...(socialLines.length > 0 ? socialLines : ['- Sin especificar']),
        `Frecuencia de publicación: ${postingFrequency}`,
        `Objetivo principal: ${resolvedGoal}`,
        `Publicidad en redes: ${paidAdsExperience}`,
        `Nombre: ${contactName.trim()}`,
        `WhatsApp: ${cleanWa}`,
        ...(email.trim() ? [`Correo: ${email.trim()}`] : []),
        `Horario preferido: ${preferredSchedule}`,
      ];

      return `https://wa.me/${CES_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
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
      setSubmitted({
        savedToCloud: true,
        whatsappUrl: buildWhatsappSummaryUrl(cleanWa),
      });
      setIsSubmitting(false);
      return;
    }

    let savedToCloud = true;

    try {
      await createPublicCesLead({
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
    } catch (err) {
      console.warn('Error al guardar en Firestore; continuando con respaldo WhatsApp:', err);
      savedToCloud = false;
    }

    setSubmitted({
      savedToCloud,
      whatsappUrl: buildWhatsappSummaryUrl(cleanWa),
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
      setStep((s) => s + 1);
    } else {
      void handleSubmit();
    }
  }, [handleSubmit, step, validateCurrentStep]);

  const handleBack = useCallback(() => {
    setError(null);
    if (step > 1) {
      setStep((s) => s - 1);
    }
  }, [step]);

  // Keyboard navigation: Escape closes privacy modal or main modal; Enter advances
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
        if (target?.tagName === 'TEXTAREA' || target?.tagName === 'A' || target?.tagName === 'BUTTON') {
          return;
        }
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, onClose, open, showPrivacyModal, submitted]);

  if (!open) return null;

  const progressRatio = submitted ? 1 : step / TOTAL_STEPS;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ces-proposal-title"
      className="fixed inset-0 z-[100] bg-black/45 flex items-center justify-center sm:p-6 overflow-hidden"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full h-[100dvh] sm:h-auto sm:max-h-[88dvh] sm:max-w-[580px] bg-white text-[#111111] sm:border sm:border-[#EAEAEA] sm:rounded-lg flex flex-col overflow-hidden"
      >
        {/* Header */}
        <header className="shrink-0 px-6 sm:px-8 pt-5 pb-4 border-b border-[#EAEAEA] bg-white">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2
                id="ces-proposal-title"
                className="text-lg font-semibold tracking-[-0.02em] text-[#111111]"
              >
                Solicitar propuesta
              </h2>
              {!submitted && (
                <p className="mt-0.5 text-[13px] text-[#6B6B6B] tabular-nums">
                  Paso {step} de {TOTAL_STEPS}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar formulario"
              className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#EAEAEA] text-[#6B6B6B] hover:text-[#111111] hover:border-[#111111]/30 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!submitted && (
            <div className="mt-4 h-[3px] w-full bg-[#EAEAEA] overflow-hidden rounded-full">
              <div
                className="h-full w-full bg-[#E11D2E] origin-left transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          )}
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollBodyRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 sm:px-8 py-6"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/* Anti-spam honeypot */}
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
            <div className="py-6 space-y-6">
              <div className="space-y-2">
                <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                  Recibimos tu solicitud
                </h3>
                <p className="text-[17px] leading-relaxed text-[#6B6B6B]">
                  Te enviaremos tu propuesta por WhatsApp.
                </p>
              </div>

              {!submitted.savedToCloud && (
                <p className="text-sm text-[#6B6B6B] border-t border-[#EAEAEA] pt-4">
                  No pudimos guardar el respaldo automático por un problema de conexión, pero puedes
                  enviarnos tus respuestas directo por WhatsApp.
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={submitted.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 min-h-[46px] bg-[#E11D2E] hover:bg-[#C81424] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                >
                  Enviar también por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 min-h-[46px] border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                >
                  Cerrar
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* PASO 1: Especialidad y ciudad */}
              {step === 1 && (
                <>
                  <div className="relative">
                    <label
                      htmlFor="ces-specialty"
                      className="block text-sm font-medium text-[#111111] mb-2"
                    >
                      Especialidad *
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
                      placeholder="Ej. Dermatología, Cardiología, Odontología"
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] text-[#111111] bg-white border border-[#EAEAEA] focus:border-[#111111] focus:outline-none rounded-md placeholder:text-[#6B6B6B]/60 transition-colors"
                    />

                    {showSuggestions && filteredSpecialties.length > 0 && (
                      <div className="mt-1.5 max-h-44 overflow-y-auto border border-[#EAEAEA] rounded-md bg-white divide-y divide-[#EAEAEA]">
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
                            className="w-full text-left px-3.5 py-2.5 text-sm text-[#111111] hover:bg-[#F6F6F6] transition-colors"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-medium text-[#111111] mb-2">Ciudad *</p>
                    <div className="flex flex-wrap gap-2">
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
                            className={`px-3.5 py-2 min-h-[40px] text-sm rounded-md border transition-colors ${
                              selected
                                ? 'border-[#111111] bg-[#111111] text-white font-medium'
                                : 'border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]/40'
                            }`}
                          >
                            {cityOpt}
                          </button>
                        );
                      })}
                    </div>

                    {cityChoice === 'Otra' && (
                      <div className="mt-3">
                        <label
                          htmlFor="ces-other-city"
                          className="block text-sm font-medium text-[#111111] mb-1.5"
                        >
                          Especifica tu ciudad *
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
                          placeholder="Ej. Comalcalco, Paraíso, Macuspana"
                          className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] text-[#111111] bg-white border border-[#EAEAEA] focus:border-[#111111] focus:outline-none rounded-md placeholder:text-[#6B6B6B]/60"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* PASO 2: Redes que tienes */}
              {step === 2 && (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-[#111111]">Redes que tienes</p>
                    <p className="mt-1 text-sm text-[#6B6B6B]">
                      Marca las que usas y escribe el enlace o usuario.
                    </p>
                  </div>

                  <div className="divide-y divide-[#EAEAEA] border-t border-b border-[#EAEAEA]">
                    {SOCIAL_FIELDS.map((field) => {
                      const checked = selectedSocials[field.key];
                      return (
                        <div key={field.key} className="py-3">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggleSocial(field.key)}
                            className="w-full flex items-center gap-3 text-left min-h-[36px]"
                          >
                            <span
                              className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                                checked
                                  ? 'border-[#111111] bg-[#111111] text-white'
                                  : 'border-[#6B6B6B]/50 bg-white'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" strokeWidth={2.5} />}
                            </span>
                            <span className="text-[15px] text-[#111111]">{field.label}</span>
                          </button>

                          {checked && (
                            <div className="mt-2.5 pl-7">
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
                                className="w-full px-3 py-2 min-h-[40px] text-sm text-[#111111] bg-white border border-[#EAEAEA] focus:border-[#111111] focus:outline-none rounded-md placeholder:text-[#6B6B6B]/60"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div className="py-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={hasNoSocials}
                        onClick={toggleNoSocials}
                        className="w-full flex items-center gap-3 text-left min-h-[36px]"
                      >
                        <span
                          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                            hasNoSocials
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[#6B6B6B]/50 bg-white'
                          }`}
                        >
                          {hasNoSocials && <Check className="w-3 h-3" strokeWidth={2.5} />}
                        </span>
                        <span className="text-[15px] text-[#111111]">Aún no tengo redes</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 3: Situación actual (frecuencia, objetivo, publicidad) */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <p className="text-sm font-medium text-[#111111] mb-2">
                      Frecuencia de publicación *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CES_POSTING_FREQUENCIES.map((option) => {
                        const selected = postingFrequency === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setPostingFrequency(option);
                              setError(null);
                            }}
                            className={`px-3.5 py-2 min-h-[40px] text-sm rounded-md border text-left transition-colors ${
                              selected
                                ? 'border-[#111111] bg-[#111111] text-white font-medium'
                                : 'border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]/40'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EAEAEA]">
                    <p className="text-sm font-medium text-[#111111] mb-2">
                      Objetivo principal *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {GOAL_OPTIONS.map((option) => {
                        const selected = goalChoice === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setGoalChoice(option);
                              setError(null);
                            }}
                            className={`px-3.5 py-2 min-h-[40px] text-sm rounded-md border text-left transition-colors ${
                              selected
                                ? 'border-[#111111] bg-[#111111] text-white font-medium'
                                : 'border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]/40'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>

                    {goalChoice === 'Otro' && (
                      <div className="mt-3">
                        <input
                          type="text"
                          maxLength={CES_LEAD_LIMITS.primaryGoal}
                          value={otherGoal}
                          onChange={(e) => {
                            setOtherGoal(e.target.value);
                            setError(null);
                          }}
                          placeholder="Describe brevemente tu objetivo"
                          className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#111111] bg-white border border-[#EAEAEA] focus:border-[#111111] focus:outline-none rounded-md placeholder:text-[#6B6B6B]/60"
                        />
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#EAEAEA]">
                    <p className="text-sm font-medium text-[#111111] mb-2">
                      ¿Has invertido en publicidad en redes? *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CES_PAID_ADS_OPTIONS.map((option) => {
                        const selected = paidAdsExperience === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setPaidAdsExperience(option);
                              setError(null);
                            }}
                            className={`px-3.5 py-2 min-h-[40px] text-sm rounded-md border text-left transition-colors ${
                              selected
                                ? 'border-[#111111] bg-[#111111] text-white font-medium'
                                : 'border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]/40'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 4: Datos de contacto y privacidad */}
              {step === 4 && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="ces-contact-name"
                      className="block text-sm font-medium text-[#111111] mb-1.5"
                    >
                      Nombre *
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
                      placeholder="Ej. Dra. Laura Méndez"
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] text-[#111111] bg-white border border-[#EAEAEA] focus:border-[#111111] focus:outline-none rounded-md placeholder:text-[#6B6B6B]/60"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="ces-whatsapp"
                        className="block text-sm font-medium text-[#111111] mb-1.5"
                      >
                        WhatsApp (10 dígitos) *
                      </label>
                      <input
                        id="ces-whatsapp"
                        type="tel"
                        inputMode="numeric"
                        maxLength={14}
                        value={whatsapp}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setWhatsapp(digits);
                          setError(null);
                        }}
                        placeholder="9931234567"
                        className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] text-[#111111] bg-white border border-[#EAEAEA] focus:border-[#111111] focus:outline-none rounded-md placeholder:text-[#6B6B6B]/60 tabular-nums"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ces-email"
                        className="block text-sm font-medium text-[#111111] mb-1.5"
                      >
                        Correo (opcional)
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
                        className="w-full px-3.5 py-2.5 min-h-[44px] text-[15px] text-[#111111] bg-white border border-[#EAEAEA] focus:border-[#111111] focus:outline-none rounded-md placeholder:text-[#6B6B6B]/60"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-[#111111] mb-2">
                      Horario preferido *
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {CES_PREFERRED_SCHEDULES.map((option) => {
                        const selected = preferredSchedule === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setPreferredSchedule(option);
                              setError(null);
                            }}
                            className={`px-3 py-2.5 min-h-[42px] text-sm rounded-md border transition-colors ${
                              selected
                                ? 'border-[#111111] bg-[#111111] text-white font-medium'
                                : 'border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]/40'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    ref={privacyBlockRef}
                    className={`pt-4 border-t ${
                      privacyHighlight && !privacyAccepted
                        ? 'border-[#E11D2E]'
                        : 'border-[#EAEAEA]'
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
                        className={`mt-0.5 w-4 h-4 rounded-[4px] shrink-0 border flex items-center justify-center transition-colors ${
                          privacyAccepted
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : privacyHighlight
                              ? 'border-[#E11D2E] bg-white'
                              : 'border-[#6B6B6B]/60 bg-white'
                        }`}
                      >
                        {privacyAccepted && <Check className="w-3 h-3" strokeWidth={2.5} />}
                      </button>
                      <p className="text-sm text-[#6B6B6B] leading-snug">
                        Acepto el{' '}
                        <button
                          type="button"
                          onClick={() => setShowPrivacyModal(true)}
                          className="text-[#111111] underline underline-offset-4 hover:text-[#E11D2E] transition-colors"
                        >
                          aviso de privacidad
                        </button>{' '}
                        para recibir mi propuesta de la Campaña CES. *
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <p role="alert" className="text-sm text-[#E11D2E]">
                  {error}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Always-Visible Footer */}
        {!submitted && (
          <footer className="shrink-0 px-6 sm:px-8 py-4 border-t border-[#EAEAEA] bg-white flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 text-sm text-[#6B6B6B] hover:text-[#111111] disabled:opacity-40 py-2 min-h-[44px] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleNext}
              className="px-6 py-2.5 min-h-[44px] bg-[#E11D2E] hover:bg-[#C81424] disabled:opacity-55 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap"
            >
              {step < TOTAL_STEPS
                ? 'Siguiente'
                : isSubmitting
                  ? 'Enviando...'
                  : 'Enviar'}
            </button>
          </footer>
        )}
      </div>

      {/* Privacy Notice Overlay */}
      {showPrivacyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Aviso de privacidad simplificado"
          className="fixed inset-0 z-[120] bg-black/50 flex items-center justify-center p-4 sm:p-6 overflow-hidden"
          onClick={() => setShowPrivacyModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[84dvh] bg-white text-[#111111] border border-[#EAEAEA] rounded-lg flex flex-col overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between gap-4 border-b border-[#EAEAEA] px-6 py-4">
              <h3 className="text-base font-semibold text-[#111111]">
                Aviso de privacidad simplificado
              </h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                aria-label="Cerrar aviso de privacidad"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#EAEAEA] text-[#6B6B6B] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-5 space-y-3 text-sm text-[#6B6B6B] leading-relaxed"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              <p>
                <strong className="font-semibold text-[#111111]">Responsable:</strong> Tuespacio,
                con domicilio en 130 Cerrada Gil y Sáenz, Villahermosa, Tabasco, C.P. 86000.
              </p>
              <p>
                <strong className="font-semibold text-[#111111]">Datos recabados:</strong>{' '}
                únicamente los datos proporcionados en este formulario de solicitud (especialidad,
                ciudad, enlaces de redes sociales o sitio web, actividad digital, objetivo,
                experiencia en publicidad, nombre, WhatsApp, correo electrónico opcional y horario
                preferido).
              </p>
              <p>
                <strong className="font-semibold text-[#111111]">Finalidad:</strong> revisar su
                presencia digital, elaborar una propuesta para la Campaña CES y contactarle por el
                medio indicado.
              </p>
              <p>
                <strong className="font-semibold text-[#111111]">Transferencia de datos:</strong>{' '}
                sus datos personales no se transfieren a terceros.
              </p>
              <p>
                <strong className="font-semibold text-[#111111]">Derechos ARCO:</strong> puede
                ejercer sus derechos de Acceso, Rectificación, Cancelación u Oposición escribiendo a{' '}
                <a
                  href="mailto:tuespaciogc@gmail.com"
                  className="text-[#111111] underline underline-offset-2"
                >
                  tuespaciogc@gmail.com
                </a>
                .
              </p>
            </div>

            <div className="shrink-0 border-t border-[#EAEAEA] px-6 py-3.5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="px-5 py-2 min-h-[40px] bg-[#111111] hover:bg-[#333333] text-white text-sm font-medium rounded-md transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
