import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Film,
  LineChart,
  Mic,
  Radio,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { DiagonalArrowIcon, FacebookIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons';
import { BrandAccentBar, EDITORIAL_EASE, HairlineReveal } from './MotionPrimitives';

interface CESPageProps {
  onBackHome: () => void;
}

const CES_WHATSAPP_URL =
  'https://wa.me/529932081074?text=' +
  encodeURIComponent(
    'Hola, quiero información de la Campaña CES para especialistas de la salud'
  );

const TOTAL_SLOTS = 12;
const OCCUPIED_SLOTS = 5;
const REMAINING_SLOTS = TOTAL_SLOTS - OCCUPIED_SLOTS;
const PROGRESS_PERCENT = 42;

const INCLUDES_ITEMS = [
  {
    num: '01',
    icon: Users,
    title: 'Manejo de redes según tu especialidad y servicios',
    detail: 'Planeación editorial, producción y publicación continua alineada a tu consulta y área médica.',
    span: 'lg:col-span-2',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'Hasta 12 piezas de contenido al mes',
    detail: 'Combinación equilibrada de reels, diseño gráfico y fotografía profesional para posicionarte con claridad.',
    span: 'lg:col-span-1',
  },
  {
    num: '03',
    icon: Film,
    title: 'Producción audiovisual de 2 h 30 cada 45 días',
    detail: 'Sesiones estructuradas y ágiles en tu consultorio o estudio para optimizar tu agenda médica.',
    span: 'lg:col-span-1',
  },
  {
    num: '04',
    icon: Target,
    title: 'Pauta bien segmentada por zona, edad e intereses',
    detail: 'Inversión publicitaria dirigida a pacientes potenciales reales en tu zona de influencia.',
    span: 'lg:col-span-1',
  },
  {
    num: '05',
    icon: LineChart,
    title: 'Reporte mensual de resultados contra la meta pactada',
    detail: 'Seguimiento transparente mes a mes sobre alcance, interacción y avance respecto a tus objetivos.',
    span: 'lg:col-span-1',
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Pactamos metas medibles por escrito',
    description:
      'Antes de publicar la primera pieza definimos contigo los objetivos claros de la temporada y cómo los evaluaremos.',
  },
  {
    num: '02',
    title: 'Trabajamos hacia ellas con contenido y pauta enfocados',
    description:
      'Ejecutamos un calendario médico serio, cercano y constante respaldado por segmentación local precisa.',
  },
  {
    num: '03',
    title: 'Medimos y ajustamos cada mes',
    description:
      'Revisamos los datos reales de desempeño para reforzar los temas que generan mayor confianza y consultas.',
  },
] as const;

const CONTENT_IDEAS = [
  'Mitos y realidades',
  'Preguntas frecuentes',
  'Tu primera consulta',
  'Señales de alerta',
  'Paso a paso de un tratamiento',
  'Prevención por temporada',
] as const;

const ROADMAP_STEPS = [
  {
    step: '01',
    month: 'Diciembre',
    action: 'Aparta tu lugar',
    detail: 'Confirmamos tu especialidad, pactamos tus metas por escrito y agendamos tu primera sesión.',
  },
  {
    step: '02',
    month: 'Enero',
    action: 'Inicio de publicaciones y primera entrevista',
    detail: 'Lanzamiento de contenido, pauta segmentada y tu primera aparición en el podcast de Tuespacio.',
  },
  {
    step: '03',
    month: 'Marzo',
    action: 'Cierre y reporte final',
    detail: 'Segunda entrevista difundida, evaluación integral contra la meta pactada y balance de temporada.',
  },
] as const;

function AnimatedSlotsCounter({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [count, setCount] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced) {
      setCount(target);
      return;
    }
    if (!inView) return;

    const duration = 1100;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, prefersReduced, target]);

  return (
    <span ref={ref} className="font-display tabular-nums">
      {count}
    </span>
  );
}

export function CESPage({ onBackHome }: CESPageProps) {
  const prefersReduced = useReducedMotion();
  const urgencyRef = useRef<HTMLDivElement | null>(null);
  const urgencyInView = useInView(urgencyRef, { once: true, amount: 0.35 });

  const heroTransition = (delay: number) => ({
    duration: prefersReduced ? 0.01 : 0.72,
    delay: prefersReduced ? 0 : delay,
    ease: EDITORIAL_EASE,
  });

  return (
    <article className="bg-[#0B0B0D] text-white overflow-x-clip">
      {/* 1. HERO — Minimalist Dark Obsidian Editorial Stage */}
      <section className="relative isolate border-b border-white/10">
        {/* Subtle architectural grid & soft crimson ambient glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            WebkitMaskImage:
              'radial-gradient(ellipse 70% 60% at 50% 35%, #000 10%, transparent 76%)',
            maskImage:
              'radial-gradient(ellipse 70% 60% at 50% 35%, #000 10%, transparent 76%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full pointer-events-none opacity-25 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #E11D2E 0%, transparent 70%)' }}
        />

        <div className="relative max-w-[1120px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-20 sm:pb-28">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={heroTransition(0)}
          >
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[44px] inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al inicio</span>
            </button>
          </motion.div>

          <div className="mt-10 sm:mt-16 max-w-[920px]">
            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={heroTransition(0.08)}
              className="text-xs sm:text-[13px] font-semibold tracking-[0.18em] uppercase text-[#FF2438]"
            >
              Campaña CES · Temporada enero–marzo 2027
            </motion.p>

            <motion.h1
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={heroTransition(0.16)}
              className="mt-5 font-display font-bold tracking-[-0.038em] leading-[1.05] text-white"
              style={{
                fontSize: 'clamp(2.15rem, 5.4vw, 4.5rem)',
                textWrap: 'balance',
              }}
            >
              Más pacientes que te conocen,{' '}
              <span className="font-editorial italic font-normal text-[#FF2438] text-[1.06em]">
                confían
              </span>{' '}
              y eligen tu consulta.
            </motion.h1>

            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={heroTransition(0.26)}
              className="mt-6 sm:mt-8 text-base sm:text-xl text-neutral-300 leading-relaxed max-w-[58ch] font-normal"
            >
              Una estrategia digital para médicos y especialistas de la salud en Tabasco, creada por el podcast más visto del estado.
            </motion.p>

            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={heroTransition(0.36)}
              className="mt-9 sm:mt-11 flex flex-wrap items-center gap-4"
            >
              <motion.a
                href={CES_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#E11D2E] hover:bg-[#FF2438] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>Aparta tu lugar</span>
                <DiagonalArrowIcon className="w-4 h-4 shrink-0" />
              </motion.a>

              <a
                href="#que-incluye-ces"
                className="min-h-[48px] px-6 py-3.5 rounded-full border border-white/15 hover:border-white/40 text-neutral-200 hover:text-white text-sm font-medium inline-flex items-center transition-colors whitespace-nowrap"
              >
                Ver qué incluye
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. BLOQUE DE URGENCIA DESTACADO */}
      <section className="relative bg-[#0B0B0D] py-14 sm:py-20 border-b border-white/10">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
          <motion.div
            ref={urgencyRef}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="rounded-2xl bg-[#121216] border border-white/12 p-6 sm:p-10 lg:p-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#FF2438]">
                  <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                    {!prefersReduced && (
                      <motion.span
                        animate={{ scale: [1, 2.35], opacity: [0.75, 0] }}
                        transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full bg-[#FF2438]"
                      />
                    )}
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E11D2E]" />
                  </span>
                  <span>Convocatoria en vivo</span>
                </div>

                <h2
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.03em] text-white"
                  style={{ textWrap: 'balance' }}
                >
                  Cupo limitado: 12 especialistas por temporada
                </h2>

                <p className="inline-flex items-center gap-2.5 text-sm sm:text-base text-neutral-300">
                  <Calendar className="w-4 h-4 text-[#E11D2E] shrink-0" strokeWidth={1.7} />
                  <span>Inscripciones abiertas hasta el 21 de diciembre de 2026</span>
                </p>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-white">
                      <AnimatedSlotsCounter target={OCCUPIED_SLOTS} />
                    </span>
                    <span className="text-lg sm:text-xl font-medium text-neutral-500 tabular-nums">
                      / {TOTAL_SLOTS}
                    </span>
                  </div>

                  <span className="text-sm font-semibold tabular-nums text-[#FF2438]">
                    {PROGRESS_PERCENT}% ocupado
                  </span>
                </div>

                {/* Animated Progress Bar — Compositor scaleX fill */}
                <div
                  role="progressbar"
                  aria-label="Cupos ocupados de la Campaña CES"
                  aria-valuenow={OCCUPIED_SLOTS}
                  aria-valuemin={0}
                  aria-valuemax={TOTAL_SLOTS}
                  className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden"
                >
                  <motion.div
                    initial={{ scaleX: prefersReduced ? PROGRESS_PERCENT / 100 : 0 }}
                    animate={
                      urgencyInView
                        ? { scaleX: PROGRESS_PERCENT / 100 }
                        : { scaleX: prefersReduced ? PROGRESS_PERCENT / 100 : 0 }
                    }
                    transition={{
                      duration: prefersReduced ? 0.01 : 1.15,
                      delay: prefersReduced ? 0 : 0.18,
                      ease: EDITORIAL_EASE,
                    }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#9F1220] via-[#E11D2E] to-[#FF2438] will-change-transform"
                  />
                </div>

                <p className="text-sm font-medium text-neutral-200 tabular-nums">
                  {OCCUPIED_SLOTS} de {TOTAL_SLOTS} cupos ocupados · quedan {REMAINING_SLOTS}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. QUÉ INCLUYE (Tarjetas minimalistas) */}
      <section
        id="que-incluye-ces"
        className="bg-[#0B0B0D] py-20 sm:py-28 border-b border-white/10"
      >
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="max-w-2xl mb-12 sm:mb-16"
          >
            <BrandAccentBar />
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-400 mb-3">
              Alcance mensual
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-white"
              style={{ textWrap: 'balance' }}
            >
              Qué incluye
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {INCLUDES_ITEMS.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.num}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.58,
                    delay: prefersReduced ? 0 : index * 0.06,
                    ease: EDITORIAL_EASE,
                  }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  className={`${item.span} group rounded-2xl bg-[#121216] border border-white/10 hover:border-[#E11D2E]/60 p-6 sm:p-8 flex flex-col justify-between transition-colors duration-200`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <span className="font-display tabular-nums text-xs font-semibold tracking-[0.14em] text-neutral-500 group-hover:text-[#FF2438] transition-colors">
                        {item.num}
                      </span>
                      <span className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] group-hover:border-[#E11D2E]/40 group-hover:text-[#FF2438] text-neutral-300 inline-flex items-center justify-center transition-colors">
                        <Icon className="w-4 h-4" strokeWidth={1.6} />
                      </span>
                    </div>

                    <h3 className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-white leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <p className="mt-4 text-sm text-neutral-400 leading-relaxed">
                    {item.detail}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CÓMO FUNCIONA (3 pasos numerados) */}
      <section className="bg-[#0E0E11] py-20 sm:py-28 border-b border-white/10">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="mb-12 sm:mb-16"
          >
            <BrandAccentBar />
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-400 mb-3">
              Método de trabajo
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-white">
              Cómo funciona
            </h2>
          </motion.div>

          <HairlineReveal className="bg-white/10 mb-10 sm:mb-12" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <motion.div
                key={step.num}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.58,
                  delay: prefersReduced ? 0 : index * 0.09,
                  ease: EDITORIAL_EASE,
                }}
                className="space-y-4"
              >
                <span className="inline-block font-display tabular-nums text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-[#E11D2E]">
                  {step.num}
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-white leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-neutral-400 leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. IDEAS DE CONTENIDO (Chips) */}
      <section className="bg-[#0B0B0D] py-20 sm:py-28 border-b border-white/10">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              className="lg:col-span-5"
            >
              <BrandAccentBar />
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-400 mb-3">
                Enfoque editorial
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.035em] leading-[1.08] text-white">
                Ideas de contenido
              </h2>
              <p className="mt-4 text-sm sm:text-base text-neutral-400 leading-relaxed max-w-[38ch]">
                Temas diseñados para educar, responder dudas frecuentes y construir autoridad médica con lenguaje claro para tus futuros pacientes.
              </p>
            </motion.div>

            <div className="lg:col-span-7 flex flex-wrap gap-3 sm:gap-3.5 lg:pt-6">
              {CONTENT_IDEAS.map((idea, index) => (
                <motion.span
                  key={idea}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: prefersReduced ? 0 : index * 0.05,
                    ease: EDITORIAL_EASE,
                  }}
                  whileHover={prefersReduced ? undefined : { y: -2 }}
                  className="px-5 py-3 rounded-full bg-[#121216] border border-white/12 hover:border-[#E11D2E]/70 text-sm sm:text-[15px] font-medium text-neutral-100 transition-colors duration-200"
                >
                  {idea}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. VENTAJAS INCLUIDAS SIN COSTO EXTRA */}
      <section className="bg-[#0E0E11] py-20 sm:py-28 border-b border-white/10">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="max-w-2xl mb-12 sm:mb-16"
          >
            <BrandAccentBar />
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FF2438] mb-3">
              Alcance amplificado
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-white"
              style={{ textWrap: 'balance' }}
            >
              Ventajas incluidas sin costo extra
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              className="rounded-2xl bg-[#121216] border border-white/12 hover:border-[#E11D2E]/60 p-7 sm:p-9 flex flex-col justify-between transition-colors duration-200"
            >
              <div>
                <div className="w-11 h-11 rounded-full bg-[#E11D2E]/12 border border-[#E11D2E]/30 text-[#FF2438] inline-flex items-center justify-center mb-6">
                  <Mic className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white leading-snug">
                  Dos entrevistas en el podcast de Tuespacio
                </h3>
                <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed">
                  Participación en enero y en febrero–marzo, difundidas en Facebook y TikTok para acercar tu trayectoria y conocimiento a miles de tabasqueños.
                </p>
              </div>
              <p className="mt-6 pt-5 border-t border-white/10 text-xs font-medium text-neutral-400">
                Enero · Febrero–marzo · Difusión en Facebook y TikTok
              </p>
            </motion.div>

            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: prefersReduced ? 0 : 0.08, ease: EDITORIAL_EASE }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              className="rounded-2xl bg-[#121216] border border-white/12 hover:border-[#E11D2E]/60 p-7 sm:p-9 flex flex-col justify-between transition-colors duration-200"
            >
              <div>
                <div className="w-11 h-11 rounded-full bg-[#E11D2E]/12 border border-[#E11D2E]/30 text-[#FF2438] inline-flex items-center justify-center mb-6">
                  <Radio className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white leading-snug">
                  Tus reels publicados también en las redes de Tuespacio
                </h3>
                <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed">
                  Amplificamos tus piezas clave frente a nuestra audiencia consolidada en el estado para multiplicar tu visibilidad desde el primer mes.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-neutral-200 tabular-nums">
                <span className="inline-flex items-center gap-2">
                  <FacebookIcon className="w-3.5 h-3.5 text-[#FF2438] shrink-0" />
                  <span>132 mil seguidores en Facebook</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <TikTokIcon className="w-3.5 h-3.5 text-[#FF2438] shrink-0" />
                  <span>148 mil en TikTok</span>
                </span>
              </div>
            </motion.div>
          </div>

          {/* 7. FILA DE CONFIANZA */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.58, delay: prefersReduced ? 0 : 0.1, ease: EDITORIAL_EASE }}
            className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
          >
            <div className="rounded-xl bg-[#0B0B0D] border border-white/10 px-6 py-5 flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#E11D2E] shrink-0 mt-0.5" strokeWidth={1.7} />
              <p className="text-sm sm:text-[15px] text-neutral-200 leading-relaxed">
                Contenido responsable apegado a COFEPRIS · información veraz y cédula visible
              </p>
            </div>

            <div className="rounded-xl bg-[#0B0B0D] border border-white/10 px-6 py-5 flex items-start gap-3.5">
              <FileCheck2 className="w-5 h-5 text-[#E11D2E] shrink-0 mt-0.5" strokeWidth={1.7} />
              <p className="text-sm sm:text-[15px] text-neutral-200 leading-relaxed">
                Facturamos como agencia de publicidad (CFDI)
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. RUTA EN 3 PASOS (Diciembre → Enero → Marzo) */}
      <section className="bg-[#0B0B0D] py-20 sm:py-28 border-b border-white/10">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="max-w-2xl mb-12 sm:mb-16"
          >
            <BrandAccentBar />
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-400 mb-3">
              Calendario de temporada
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-white">
              Tu ruta en 3 pasos
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {ROADMAP_STEPS.map((item, index) => (
              <motion.div
                key={item.month}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.58,
                  delay: prefersReduced ? 0 : index * 0.09,
                  ease: EDITORIAL_EASE,
                }}
                whileHover={prefersReduced ? undefined : { y: -3 }}
                className="rounded-2xl bg-[#121216] border border-white/10 hover:border-white/25 p-6 sm:p-8 flex flex-col justify-between transition-colors duration-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#FF2438]">
                      {item.month}
                    </span>
                    <span className="font-display tabular-nums text-xs text-neutral-500">
                      {item.step} / 03
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white leading-snug">
                    {item.action}
                  </h3>
                  <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-neutral-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#E11D2E] shrink-0" strokeWidth={1.8} />
                  <span>Temporada enero–marzo 2027</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CTA FINAL GRANDE */}
      <section className="relative bg-[#0B0B0D] py-24 sm:py-32 isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[720px] h-[300px] rounded-full pointer-events-none opacity-20 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #E11D2E 0%, transparent 72%)' }}
        />

        <div className="relative max-w-[920px] mx-auto px-5 sm:px-8 text-center">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          >
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#FF2438] mb-4">
              Quedan {REMAINING_SLOTS} lugares · Cierre 21 de diciembre de 2026
            </p>

            <h2
              className="font-display font-bold tracking-[-0.04em] leading-[1.04] text-white"
              style={{
                fontSize: 'clamp(2.1rem, 5vw, 4rem)',
                textWrap: 'balance',
              }}
            >
              Reserva tu espacio en la temporada{' '}
              <span className="font-editorial italic font-normal text-[#FF2438]">
                enero–marzo 2027.
              </span>
            </h2>

            <p className="mt-5 text-sm sm:text-base text-neutral-400 max-w-[48ch] mx-auto leading-relaxed">
              Escríbenos directamente por WhatsApp para revisar tu especialidad, confirmar disponibilidad y resolver tus dudas.
            </p>

            <div className="mt-9 sm:mt-11 flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.a
                href={CES_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="w-full sm:w-auto min-h-[54px] px-9 py-4 rounded-full bg-[#E11D2E] hover:bg-[#FF2438] text-white text-base sm:text-lg font-semibold inline-flex items-center justify-center gap-3 transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>Aparta tu lugar</span>
                <DiagonalArrowIcon className="w-4 h-4 shrink-0" />
              </motion.a>

              <button
                type="button"
                onClick={onBackHome}
                className="w-full sm:w-auto min-h-[54px] px-8 py-4 rounded-full border border-white/15 hover:border-white/40 text-neutral-200 hover:text-white text-sm sm:text-base font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Volver al inicio</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </article>
  );
}
