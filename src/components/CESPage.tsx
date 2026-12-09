import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Mic,
  Play,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { DiagonalArrowIcon, FacebookIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons';
import { BrandAccentBar } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface CESPageProps {
  onBackHome: () => void;
}

const CES_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CES_WHATSAPP_URL =
  'https://wa.me/529932081074?text=' +
  encodeURIComponent(
    'Hola, quiero información de la Campaña CES para especialistas de la salud'
  );

// Constantes editables de la Campaña CES (cupos y fechas límite en hora de Ciudad de México)
const TOTAL_SLOTS = 12;
const OCCUPIED_SLOTS = 5;
const REMAINING_SLOTS = TOTAL_SLOTS - OCCUPIED_SLOTS;
const PROGRESS_PERCENT = Math.round((OCCUPIED_SLOTS / TOTAL_SLOTS) * 100);
const CES_TIMEZONE = 'America/Mexico_City';
const CES_MIN_DATE = { year: 2026, month: 12, day: 9 } as const;
const CES_MAX_DATE = { year: 2026, month: 12, day: 21 } as const;

function getMexicoDateParts(now: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CES_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour') % 24,
    minute: read('minute'),
    second: read('second'),
  };
}

export function getCesUpdatedDate(now: Date = new Date()): string {
  const { year, month, day } = getMexicoDateParts(now);
  const currentKey = year * 10000 + month * 100 + day;
  const minKey = CES_MIN_DATE.year * 10000 + CES_MIN_DATE.month * 100 + CES_MIN_DATE.day;
  const maxKey = CES_MAX_DATE.year * 10000 + CES_MAX_DATE.month * 100 + CES_MAX_DATE.day;

  const target =
    currentKey < minKey
      ? CES_MIN_DATE
      : currentKey > maxKey
        ? CES_MAX_DATE
        : { year, month, day };

  const anchor = new Date(Date.UTC(target.year, target.month - 1, target.day, 12, 0, 0));
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: CES_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(anchor);
}

function getMsUntilNextMexicoMidnight(now: Date = new Date()): number {
  const { hour, minute, second } = getMexicoDateParts(now);
  const elapsedMs = (hour * 3600 + minute * 60 + second) * 1000 + now.getMilliseconds();
  return Math.max(1000, 86_400_000 - elapsedMs + 250);
}

export function useCesUpdatedDate(): string {
  const [dateLabel, setDateLabel] = useState<string>(() => getCesUpdatedDate());

  useEffect(() => {
    let timerId = 0;

    const scheduleNext = () => {
      timerId = window.setTimeout(() => {
        setDateLabel(getCesUpdatedDate());
        scheduleNext();
      }, getMsUntilNextMexicoMidnight());
    };

    scheduleNext();
    return () => window.clearTimeout(timerId);
  }, []);

  return dateLabel;
}

type WordStyleVariant =
  | 'serif-italic'
  | 'sans-bold'
  | 'mono-caps'
  | 'stroke-white'
  | 'crimson-serif'
  | 'stroke-crimson';

interface SpecialtyToken {
  label: string;
  variant: WordStyleVariant;
}

interface SpecialtyRowConfig {
  id: string;
  direction: 'left' | 'right';
  duration: number;
  opacity: number;
  size: string;
  tokens: SpecialtyToken[];
}

const DESKTOP_SPECIALTY_ROWS: SpecialtyRowConfig[] = [
  {
    id: 'row-1',
    direction: 'left',
    duration: 44,
    opacity: 0.32,
    size: 'clamp(2.25rem, 5.1vw, 4.75rem)',
    tokens: [
      { label: 'Ginecología', variant: 'serif-italic' },
      { label: 'Pediatría', variant: 'stroke-white' },
      { label: 'Dermatología', variant: 'sans-bold' },
      { label: 'Cardiología', variant: 'crimson-serif' },
      { label: 'Odontología', variant: 'mono-caps' },
      { label: 'Neurología', variant: 'stroke-white' },
      { label: 'Oftalmología', variant: 'sans-bold' },
    ],
  },
  {
    id: 'row-2',
    direction: 'right',
    duration: 52,
    opacity: 0.24,
    size: 'clamp(1.65rem, 3.6vw, 3.4rem)',
    tokens: [
      { label: 'Ortodoncia', variant: 'mono-caps' },
      { label: 'Nutrición', variant: 'serif-italic' },
      { label: 'Psicología', variant: 'sans-bold' },
      { label: 'Traumatología', variant: 'stroke-crimson' },
      { label: 'Urología', variant: 'serif-italic' },
      { label: 'Endocrinología', variant: 'stroke-white' },
      { label: 'Fisioterapia', variant: 'mono-caps' },
      { label: 'Oncología', variant: 'sans-bold' },
    ],
  },
  {
    id: 'row-3',
    direction: 'left',
    duration: 38,
    opacity: 0.36,
    size: 'clamp(2.55rem, 5.8vw, 5.35rem)',
    tokens: [
      { label: 'Cardiología', variant: 'stroke-white' },
      { label: 'Medicina interna', variant: 'sans-bold' },
      { label: 'Cirugía plástica', variant: 'crimson-serif' },
      { label: 'Dermatología', variant: 'mono-caps' },
      { label: 'Ginecología', variant: 'stroke-crimson' },
      { label: 'Pediatría', variant: 'serif-italic' },
      { label: 'Gastroenterología', variant: 'sans-bold' },
    ],
  },
  {
    id: 'row-4',
    direction: 'right',
    duration: 48,
    opacity: 0.28,
    size: 'clamp(1.85rem, 4.1vw, 3.85rem)',
    tokens: [
      { label: 'Otorrinolaringología', variant: 'serif-italic' },
      { label: 'Medicina estética', variant: 'sans-bold' },
      { label: 'Neumología', variant: 'mono-caps' },
      { label: 'Reumatología', variant: 'stroke-white' },
      { label: 'Oncología', variant: 'crimson-serif' },
      { label: 'Odontología', variant: 'sans-bold' },
      { label: 'Nutrición', variant: 'stroke-white' },
    ],
  },
  {
    id: 'row-5',
    direction: 'left',
    duration: 41,
    opacity: 0.34,
    size: 'clamp(2.3rem, 5.2vw, 4.85rem)',
    tokens: [
      { label: 'Traumatología', variant: 'sans-bold' },
      { label: 'Psicología', variant: 'stroke-crimson' },
      { label: 'Oftalmología', variant: 'serif-italic' },
      { label: 'Neurología', variant: 'mono-caps' },
      { label: 'Endocrinología', variant: 'stroke-white' },
      { label: 'Urología', variant: 'crimson-serif' },
      { label: 'Ortodoncia', variant: 'sans-bold' },
    ],
  },
  {
    id: 'row-6',
    direction: 'right',
    duration: 55,
    opacity: 0.23,
    size: 'clamp(1.6rem, 3.5vw, 3.25rem)',
    tokens: [
      { label: 'Fisioterapia', variant: 'mono-caps' },
      { label: 'Gastroenterología', variant: 'serif-italic' },
      { label: 'Cirugía plástica', variant: 'stroke-white' },
      { label: 'Medicina interna', variant: 'sans-bold' },
      { label: 'Ginecología', variant: 'crimson-serif' },
      { label: 'Reumatología', variant: 'mono-caps' },
      { label: 'Pediatría', variant: 'stroke-crimson' },
    ],
  },
  {
    id: 'row-7',
    direction: 'left',
    duration: 36,
    opacity: 0.37,
    size: 'clamp(2.4rem, 5.5vw, 5.05rem)',
    tokens: [
      { label: 'Medicina estética', variant: 'stroke-white' },
      { label: 'Dermatología', variant: 'crimson-serif' },
      { label: 'Neumología', variant: 'sans-bold' },
      { label: 'Odontología', variant: 'serif-italic' },
      { label: 'Cardiología', variant: 'mono-caps' },
      { label: 'Otorrinolaringología', variant: 'stroke-crimson' },
      { label: 'Oncología', variant: 'sans-bold' },
    ],
  },
  {
    id: 'row-8',
    direction: 'right',
    duration: 49,
    opacity: 0.26,
    size: 'clamp(1.8rem, 4vw, 3.7rem)',
    tokens: [
      { label: 'Nutrición', variant: 'sans-bold' },
      { label: 'Neurología', variant: 'serif-italic' },
      { label: 'Traumatología', variant: 'mono-caps' },
      { label: 'Psicología', variant: 'stroke-white' },
      { label: 'Ortodoncia', variant: 'crimson-serif' },
      { label: 'Endocrinología', variant: 'sans-bold' },
      { label: 'Fisioterapia', variant: 'stroke-white' },
    ],
  },
];

const MOBILE_SPECIALTY_ROWS: SpecialtyRowConfig[] = [
  {
    id: 'm-row-1',
    direction: 'left',
    duration: 36,
    opacity: 0.3,
    size: '2.1rem',
    tokens: [
      { label: 'Ginecología', variant: 'serif-italic' },
      { label: 'Pediatría', variant: 'stroke-white' },
      { label: 'Dermatología', variant: 'sans-bold' },
      { label: 'Cardiología', variant: 'crimson-serif' },
      { label: 'Odontología', variant: 'mono-caps' },
      { label: 'Ortodoncia', variant: 'sans-bold' },
    ],
  },
  {
    id: 'm-row-2',
    direction: 'right',
    duration: 43,
    opacity: 0.24,
    size: '1.75rem',
    tokens: [
      { label: 'Nutrición', variant: 'serif-italic' },
      { label: 'Psicología', variant: 'stroke-crimson' },
      { label: 'Traumatología', variant: 'sans-bold' },
      { label: 'Oftalmología', variant: 'mono-caps' },
      { label: 'Neurología', variant: 'stroke-white' },
      { label: 'Urología', variant: 'crimson-serif' },
    ],
  },
  {
    id: 'm-row-3',
    direction: 'left',
    duration: 39,
    opacity: 0.34,
    size: '2.25rem',
    tokens: [
      { label: 'Endocrinología', variant: 'sans-bold' },
      { label: 'Medicina interna', variant: 'stroke-white' },
      { label: 'Cirugía plástica', variant: 'crimson-serif' },
      { label: 'Otorrinolaringología', variant: 'mono-caps' },
      { label: 'Dermatología', variant: 'serif-italic' },
    ],
  },
  {
    id: 'm-row-4',
    direction: 'right',
    duration: 45,
    opacity: 0.26,
    size: '1.8rem',
    tokens: [
      { label: 'Gastroenterología', variant: 'sans-bold' },
      { label: 'Fisioterapia', variant: 'stroke-crimson' },
      { label: 'Medicina estética', variant: 'serif-italic' },
      { label: 'Neumología', variant: 'mono-caps' },
      { label: 'Cardiología', variant: 'stroke-white' },
    ],
  },
  {
    id: 'm-row-5',
    direction: 'left',
    duration: 41,
    opacity: 0.3,
    size: '2rem',
    tokens: [
      { label: 'Reumatología', variant: 'stroke-white' },
      { label: 'Oncología', variant: 'crimson-serif' },
      { label: 'Ginecología', variant: 'sans-bold' },
      { label: 'Pediatría', variant: 'mono-caps' },
      { label: 'Psicología', variant: 'serif-italic' },
      { label: 'Nutrición', variant: 'stroke-crimson' },
    ],
  },
];

const INCLUDES_ITEMS = [
  {
    num: '01',
    iconType: 'strategy' as const,
    title: 'Manejo de redes según tu especialidad y servicios',
    detail:
      'Planeación editorial, producción y publicación continua alineada a tu consulta y área médica.',
    span: '',
    wide: false,
  },
  {
    num: '02',
    iconType: 'pieces' as const,
    title: 'Hasta 12 piezas de contenido al mes',
    detail:
      'Combinación equilibrada de reels, diseño gráfico y fotografía profesional para posicionarte con claridad.',
    span: '',
    wide: false,
  },
  {
    num: '03',
    iconType: 'film' as const,
    title: 'Producción audiovisual de 2 h 30 cada 45 días',
    detail:
      'Sesiones estructuradas y ágiles en tu consultorio o estudio para optimizar tu agenda médica.',
    span: '',
    wide: false,
  },
  {
    num: '04',
    iconType: 'target' as const,
    title: 'Pauta bien segmentada por zona, edad e intereses',
    detail:
      'Inversión publicitaria dirigida a pacientes potenciales reales en tu zona de influencia.',
    span: '',
    wide: false,
  },
  {
    num: '05',
    iconType: 'report' as const,
    title: 'Reporte mensual de resultados contra la meta pactada',
    detail:
      'Seguimiento transparente mes a mes sobre alcance, interacción y avance respecto a tus objetivos.',
    span: 'md:col-span-2',
    wide: true,
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    num: 1,
    numLabel: '01',
    title: 'Pactamos metas medibles por escrito',
    description:
      'Antes de publicar la primera pieza definimos contigo los objetivos claros de la temporada y cómo los evaluaremos.',
  },
  {
    num: 2,
    numLabel: '02',
    title: 'Trabajamos hacia ellas con contenido y pauta enfocados',
    description:
      'Ejecutamos un calendario médico serio, cercano y constante respaldado por segmentación local precisa.',
  },
  {
    num: 3,
    numLabel: '03',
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

const CONTENT_IDEAS_ROW_1 = [
  'Mitos y realidades',
  'Preguntas frecuentes',
  'Tu primera consulta',
  'Señales de alerta',
] as const;

const CONTENT_IDEAS_ROW_2 = [
  'Paso a paso de un tratamiento',
  'Prevención por temporada',
  'Mitos y realidades',
  'Tu primera consulta',
] as const;

const ROADMAP_STEPS = [
  {
    step: '01',
    month: 'Diciembre',
    action: 'Aparta tu lugar',
    detail:
      'Confirmamos tu especialidad, pactamos tus metas por escrito y agendamos tu primera sesión.',
  },
  {
    step: '02',
    month: 'Enero',
    action: 'Inicio de publicaciones y primera entrevista',
    detail:
      'Lanzamiento de contenido, pauta segmentada y tu primera aparición en el podcast de Tuespacio.',
  },
  {
    step: '03',
    month: 'Marzo',
    action: 'Cierre y reporte final',
    detail:
      'Segunda entrevista difundida, evaluación integral contra la meta pactada y balance de temporada.',
  },
] as const;

const EQUALIZER_BARS = [
  { height: 22, dur: '1.12s', delay: '0s' },
  { height: 34, dur: '0.94s', delay: '0.14s' },
  { height: 28, dur: '1.26s', delay: '0.28s' },
  { height: 42, dur: '0.88s', delay: '0.08s' },
  { height: 32, dur: '1.18s', delay: '0.32s' },
  { height: 40, dur: '1.02s', delay: '0.18s' },
  { height: 26, dur: '1.22s', delay: '0.4s' },
  { height: 36, dur: '0.98s', delay: '0.12s' },
  { height: 20, dur: '1.3s', delay: '0.25s' },
];

const HERO_TITLE_WORDS = [
  { text: 'Más', highlight: false },
  { text: 'pacientes', highlight: false },
  { text: 'que', highlight: false },
  { text: 'te', highlight: false },
  { text: 'conocen,', highlight: false },
  { text: 'confían', highlight: true },
  { text: 'y', highlight: false },
  { text: 'eligen', highlight: false },
  { text: 'tu', highlight: false },
  { text: 'consulta.', highlight: false },
];

const HERO_EYEBROW_TEXT = 'Campaña CES · Temporada enero–marzo 2027';

// Hook: reliably detects desktop fine pointer + non-mobile viewport
function useDesktopInteractive() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

// Hook: pauses infinite animations when off-screen for 60fps efficiency
function useOnScreen(ref: React.RefObject<HTMLElement | null>, rootMargin = '120px') {
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setOnScreen(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin, threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return onScreen;
}

// Hook: guaranteed one-shot visibility trigger (even if already in viewport on direct URL load)
function useVisibleOnce(ref: React.RefObject<HTMLElement | null>, threshold = 0.08) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (seen) return;
    const el = ref.current;
    if (!el) return;

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        setSeen(true);
        return true;
      }
      return false;
    };

    if (checkRect()) return;

    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -4% 0px' }
    );

    io.observe(el);
    // Re-check once route transition settles (~320ms)
    const settleId = window.setTimeout(checkRect, 340);

    return () => {
      window.clearTimeout(settleId);
      io.disconnect();
    };
  }, [ref, seen, threshold]);

  return seen;
}

// Spring Numeric Counter (0 -> target) — never gets stuck at 0
function SpringCounter({
  target,
  active,
  padZero = false,
}: {
  target: number;
  active: boolean;
  padZero?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const mv = useMotionValue(prefersReduced ? target : 0);
  const spring = useSpring(mv, { stiffness: 58, damping: 16, mass: 1 });
  const [display, setDisplay] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced) {
      mv.set(target);
      setDisplay(target);
      return;
    }
    if (active) {
      mv.set(target);
    }
  }, [active, mv, prefersReduced, target]);

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsub();
  }, [spring]);

  const formatted = padZero && display < 10 ? `0${display}` : String(display);
  return <span className="font-display tabular-nums">{formatted}</span>;
}

// Typewriter Eyebrow Tag
function TypewriterEyebrow({ text }: { text: string }) {
  const prefersReduced = useReducedMotion();
  const [len, setLen] = useState(prefersReduced ? text.length : 0);

  useEffect(() => {
    if (prefersReduced) {
      setLen(text.length);
      return;
    }
    let idx = 0;
    const startDelay = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        idx += 1;
        setLen(idx);
        if (idx >= text.length) {
          window.clearInterval(interval);
        }
      }, 22);
      cleanupInterval = () => window.clearInterval(interval);
    }, 120);

    let cleanupInterval = () => {};
    return () => {
      window.clearTimeout(startDelay);
      cleanupInterval();
    };
  }, [prefersReduced, text]);

  const isDone = len >= text.length;

  return (
    <p
      aria-label={text}
      className="min-h-[1.5em] text-xs sm:text-[13px] font-semibold tracking-[0.18em] uppercase text-[#FF2438]"
    >
      <span aria-hidden="true">{text.slice(0, len)}</span>
      {!prefersReduced && !isDone && (
        <span
          aria-hidden="true"
          className="ces-caret inline-block w-[2px] h-[1.05em] bg-[#FF2438] ml-1 align-middle"
        />
      )}
    </p>
  );
}

// Magnetic Interactive Wrapper (desktop fine-pointer only)
function MagneticWrap({
  children,
  enabled,
  strength = 0.26,
  className = '',
}: {
  children: React.ReactNode;
  enabled: boolean;
  strength?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.45 });

  const active = enabled && !prefersReduced;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-10, Math.min(10, dx)));
    y.set(Math.max(-8, Math.min(8, dy)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={active ? { x: sx, y: sy } : undefined}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

// Blurred Typographic Wall of 22 Medical Specialties (Hero + Final CTA)
function SpecialtyWall({
  isDesktop,
  variant = 'hero',
  parallaxRef,
  mouseOffsetRef,
  paused,
}: {
  isDesktop: boolean;
  variant?: 'hero' | 'cta';
  parallaxRef?: React.RefObject<HTMLDivElement | null>;
  mouseOffsetRef?: React.RefObject<HTMLDivElement | null>;
  paused: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const rows = useMemo(
    () => (isDesktop ? DESKTOP_SPECIALTY_ROWS : MOBILE_SPECIALTY_ROWS),
    [isDesktop]
  );

  const renderToken = (token: SpecialtyToken, key: string) => {
    switch (token.variant) {
      case 'serif-italic':
        return (
          <span
            key={key}
            className="font-editorial italic font-normal tracking-[0.01em] text-white"
          >
            {token.label}
          </span>
        );
      case 'sans-bold':
        return (
          <span
            key={key}
            className="font-display font-extrabold tracking-[-0.04em] text-white"
          >
            {token.label}
          </span>
        );
      case 'mono-caps':
        return (
          <span
            key={key}
            className="font-mono uppercase font-medium tracking-[0.26em] text-[0.54em] text-white/90"
          >
            {token.label}
          </span>
        );
      case 'stroke-white':
        return (
          <span
            key={key}
            className="font-display font-extrabold tracking-[-0.03em] text-transparent"
            style={{ WebkitTextStroke: '1.2px rgba(255, 255, 255, 0.72)' }}
          >
            {token.label}
          </span>
        );
      case 'crimson-serif':
        return (
          <span
            key={key}
            className="font-editorial italic font-normal tracking-[0.01em] text-[#FF2438]"
          >
            {token.label}
          </span>
        );
      case 'stroke-crimson':
        return (
          <span
            key={key}
            className="font-display font-extrabold tracking-[-0.03em] text-transparent"
            style={{ WebkitTextStroke: '1.2px rgba(225, 29, 46, 0.78)' }}
          >
            {token.label}
          </span>
        );
    }
  };

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReduced ? 0.01 : 0.95, ease: CES_EASE }}
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${
        paused ? 'ces-offscreen' : ''
      }`}
    >
      <div
        ref={parallaxRef}
        className="absolute -inset-y-8 inset-x-0 flex flex-col justify-between"
        style={{ filter: 'blur(3px)' }}
      >
        <div
          ref={mouseOffsetRef}
          className="flex flex-col justify-between h-full gap-0.5 sm:gap-1"
        >
          {rows.map((row) => {
            const effectiveOpacity =
              variant === 'cta' ? Math.max(0.18, row.opacity * 0.85) : row.opacity;
            const trackClass =
              row.direction === 'left'
                ? 'ces-marquee-track-left'
                : 'ces-marquee-track-right';

            return (
              <div
                key={`${variant}-${row.id}`}
                className="flex overflow-hidden whitespace-nowrap leading-[0.95]"
                style={{
                  opacity: effectiveOpacity,
                  fontSize: row.size,
                }}
              >
                {[0, 1].map((dup) => (
                  <div
                    key={`${row.id}-track-${dup}`}
                    className={`${trackClass} gap-5 sm:gap-7 pr-5 sm:pr-7`}
                    style={
                      {
                        '--ces-dur': `${row.duration}s`,
                      } as React.CSSProperties
                    }
                  >
                    {row.tokens.map((token, idx) => (
                      <span
                        key={`${row.id}-${dup}-${idx}`}
                        className="inline-flex items-baseline gap-5 sm:gap-7"
                      >
                        {renderToken(token, `tok-${row.id}-${dup}-${idx}`)}
                        <span className="text-[0.34em] text-[#E11D2E]/85 align-middle">
                          ·
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

// Animated SVG Icons for "Qué incluye" Cards
function AnimatedIncludeIcon({
  type,
  active,
}: {
  type: (typeof INCLUDES_ITEMS)[number]['iconType'];
  active: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const drawInitial = prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.25 };
  const drawTarget = active ? { pathLength: 1, opacity: 1 } : drawInitial;
  const drawTransition = { duration: prefersReduced ? 0.01 : 0.85, ease: CES_EASE };

  if (type === 'strategy') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round">
        <motion.circle cx="12" cy="8" r="3.2" initial={drawInitial} animate={drawTarget} transition={drawTransition} />
        <motion.path d="M5.5 19.5c0-3.2 2.9-5.5 6.5-5.5s6.5 2.3 6.5 5.5" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.1 }} />
        <motion.path d="M18.5 5.5v4M16.5 7.5h4" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.22 }} />
      </svg>
    );
  }

  if (type === 'pieces') {
    return (
      <motion.svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-5 h-5"
        stroke="currentColor"
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReduced ? { rotate: 0 } : { rotate: -22 }}
        animate={active ? { rotate: 0 } : { rotate: prefersReduced ? 0 : -22 }}
        transition={{ duration: 0.8, ease: CES_EASE }}
      >
        <motion.rect x="3.5" y="3.5" width="7" height="7" rx="1.5" initial={drawInitial} animate={drawTarget} transition={drawTransition} />
        <motion.rect x="13.5" y="3.5" width="7" height="7" rx="1.5" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.08 }} />
        <motion.rect x="3.5" y="13.5" width="7" height="7" rx="1.5" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.16 }} />
        <motion.path d="M17 13.5v7M13.5 17h7" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.24 }} />
      </motion.svg>
    );
  }

  if (type === 'film') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round">
        <motion.rect x="3" y="6" width="13" height="12" rx="2.2" initial={drawInitial} animate={drawTarget} transition={drawTransition} />
        <motion.path d="M16 10.2l5-2.7v9l-5-2.7" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.14 }} />
        <motion.circle cx="9.5" cy="12" r="2" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.24 }} />
      </svg>
    );
  }

  if (type === 'target') {
    return (
      <motion.svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-5 h-5"
        stroke="currentColor"
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReduced ? { rotate: 0 } : { rotate: -35 }}
        animate={active ? { rotate: 0 } : { rotate: prefersReduced ? 0 : -35 }}
        transition={{ duration: 0.85, ease: CES_EASE }}
      >
        <motion.circle cx="12" cy="12" r="8.5" initial={drawInitial} animate={drawTarget} transition={drawTransition} />
        <motion.circle cx="12" cy="12" r="4.8" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.12 }} />
        <motion.circle cx="12" cy="12" r="1.4" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.22 }} />
      </motion.svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="M4 19.5h16" initial={drawInitial} animate={drawTarget} transition={drawTransition} />
      <motion.path d="M5.5 15.5l4.2-4.5 3.6 2.8 5.2-6.8" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.12 }} />
      <motion.path d="M15.5 7h3v3" initial={drawInitial} animate={drawTarget} transition={{ ...drawTransition, delay: 0.24 }} />
    </svg>
  );
}

// Interactive 3D Tilt + Cursor Spotlight Card for "Qué incluye"
function IncludeFeatureCard({
  item,
  isDesktop,
  iconsActive,
}: {
  item: (typeof INCLUDES_ITEMS)[number];
  isDesktop: boolean;
  iconsActive: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50 });

  const interactive = isDesktop && !prefersReduced;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 8,
      sx: px * 100,
      sy: py * 100,
    });
  };

  const handleLeave = () => {
    setHovering(false);
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 50 });
  };

  return (
    <div
      ref={cardRef}
      data-cursor="Detalle"
      onPointerEnter={() => interactive && setHovering(true)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={
        interactive
          ? {
              transform: hovering
                ? `perspective(950px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translate3d(0, -4px, 0)`
                : 'perspective(950px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
              willChange: hovering ? 'transform' : 'auto',
              transition: hovering
                ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease'
                : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
            }
          : undefined
      }
      className={`${item.span} js-ces-include-card group relative overflow-hidden rounded-2xl bg-[#111115] border border-white/10 hover:border-[#E11D2E]/55 p-6 sm:p-8 flex flex-col justify-between ${
        item.wide ? 'md:min-h-[176px]' : 'min-h-[228px]'
      }`}
    >
      {/* Desktop Cursor Radial Spotlight */}
      {interactive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: hovering ? 1 : 0,
            background: `radial-gradient(280px circle at ${tilt.sx}% ${tilt.sy}%, rgba(225, 29, 46, 0.16), rgba(255, 255, 255, 0.03) 45%, transparent 72%)`,
          }}
        />
      )}

      {/* Giant Outlined Background Number (01–05) */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-2 -bottom-5 font-display font-extrabold leading-none text-[6.5rem] sm:text-[7.5rem] tracking-[-0.06em] text-transparent transition-opacity duration-300 opacity-50 group-hover:opacity-90"
        style={{
          WebkitTextStroke: hovering
            ? '1.2px rgba(225, 29, 46, 0.36)'
            : '1px rgba(255, 255, 255, 0.09)',
        }}
      >
        {item.num}
      </span>

      {item.wide ? (
        <div className="relative z-[1] flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-10">
          <div className="space-y-4 md:max-w-[52%]">
            <div className="flex items-center gap-3.5">
              <span className="font-mono tabular-nums text-xs font-medium tracking-[0.18em] text-neutral-500 group-hover:text-[#FF2438] transition-colors">
                {item.num}
              </span>
              <span className="w-11 h-11 rounded-full border border-white/12 bg-white/[0.03] group-hover:border-[#E11D2E]/50 group-hover:bg-[#E11D2E]/10 group-hover:text-[#FF2438] text-neutral-200 inline-flex items-center justify-center transition-colors duration-200">
                <AnimatedIncludeIcon type={item.iconType} active={iconsActive} />
              </span>
            </div>
            <h3 className="font-display text-lg sm:text-2xl font-semibold tracking-[-0.02em] text-white leading-snug">
              {item.title}
            </h3>
          </div>

          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed md:max-w-[44%] md:pr-10">
            {item.detail}
          </p>
        </div>
      ) : (
        <>
          <div className="relative z-[1]">
            <div className="flex items-center justify-between gap-4 mb-6">
              <span className="font-mono tabular-nums text-xs font-medium tracking-[0.18em] text-neutral-500 group-hover:text-[#FF2438] transition-colors">
                {item.num}
              </span>
              <span className="w-11 h-11 rounded-full border border-white/12 bg-white/[0.03] group-hover:border-[#E11D2E]/50 group-hover:bg-[#E11D2E]/10 group-hover:text-[#FF2438] text-neutral-200 inline-flex items-center justify-center transition-colors duration-200">
                <AnimatedIncludeIcon type={item.iconType} active={iconsActive} />
              </span>
            </div>

            <h3 className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-white leading-snug max-w-[34ch]">
              {item.title}
            </h3>
          </div>

          <p className="relative z-[1] mt-4 text-sm text-neutral-400 leading-relaxed max-w-[44ch]">
            {item.detail}
          </p>
        </>
      )}
    </div>
  );
}

// Fanned Stack of 3 Vertical Phone Reel Cards
function ReelsPhoneFan({ active, isDesktop }: { active: boolean; isDesktop: boolean }) {
  const prefersReduced = useReducedMotion();

  const cards = [
    {
      id: 'reel-left',
      label: 'Mito vs realidad',
      tag: 'Reel · 0:38',
      restRotate: -13,
      restX: -28,
      restY: 8,
      z: 1,
      sway: [-13, -15.5, -13],
    },
    {
      id: 'reel-center',
      label: 'Tu consulta',
      tag: 'Reel · 0:45',
      restRotate: 0,
      restX: 0,
      restY: -4,
      z: 3,
      sway: [0, 1.8, -1.8, 0],
    },
    {
      id: 'reel-right',
      label: 'Prevención',
      tag: 'Reel · 0:32',
      restRotate: 13,
      restX: 28,
      restY: 8,
      z: 2,
      sway: [13, 15.5, 13],
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative h-[132px] w-[176px] sm:w-[196px] shrink-0 flex items-center justify-center select-none"
    >
      {cards.map((card, idx) => (
        <motion.div
          key={card.id}
          initial={
            prefersReduced
              ? { rotate: card.restRotate, x: card.restX, y: card.restY, opacity: 1 }
              : { rotate: 0, x: 0, y: 18, opacity: 0, scale: 0.9 }
          }
          animate={
            active
              ? {
                  rotate:
                    !prefersReduced && isDesktop ? card.sway : card.restRotate,
                  x: card.restX,
                  y: card.restY,
                  opacity: 1,
                  scale: 1,
                }
              : { rotate: 0, x: 0, y: 18, opacity: 0, scale: 0.9 }
          }
          transition={{
            opacity: { duration: 0.65, delay: idx * 0.08, ease: CES_EASE },
            x: { duration: 0.85, delay: idx * 0.08, ease: CES_EASE },
            y: { duration: 0.85, delay: idx * 0.08, ease: CES_EASE },
            scale: { duration: 0.75, delay: idx * 0.08, ease: CES_EASE },
            rotate:
              !prefersReduced && isDesktop
                ? {
                    duration: 5.8 + idx * 0.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 0.9 + idx * 0.15,
                  }
                : { duration: 0.85, delay: idx * 0.08, ease: CES_EASE },
          }}
          style={{ zIndex: card.z }}
          className={`absolute w-[66px] sm:w-[72px] aspect-[9/16] rounded-xl border p-2 flex flex-col justify-between shadow-lg ${
            idx === 1
              ? 'bg-gradient-to-b from-[#1A1A20] via-[#121216] to-[#1D0B0E] border-[#E11D2E]/65'
              : 'bg-[#101014] border-white/15'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="w-4 h-1 rounded-full bg-white/25" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF2438]" />
          </div>

          <div className="mx-auto w-6 h-6 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
            <Play className="w-2.5 h-2.5 text-white fill-current ml-0.5" />
          </div>

          <div className="space-y-1">
            <span className="block text-[7px] font-semibold tracking-wider uppercase text-[#FF2438] truncate">
              {card.tag}
            </span>
            <span className="block text-[8px] font-medium text-white/90 leading-tight truncate">
              {card.label}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function CESPage({ onBackHome }: CESPageProps) {
  const prefersReduced = useReducedMotion();
  const isDesktop = useDesktopInteractive();
  const updatedDate = useCesUpdatedDate();

  const rootRef = useRef<HTMLElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroWallParallaxRef = useRef<HTMLDivElement | null>(null);
  const heroWallMouseRef = useRef<HTMLDivElement | null>(null);

  const urgencySectionRef = useRef<HTMLElement | null>(null);
  const urgencyCardRef = useRef<HTMLDivElement | null>(null);
  const includesSectionRef = useRef<HTMLElement | null>(null);
  const howSectionRef = useRef<HTMLElement | null>(null);
  const howLineRef = useRef<SVGLineElement | null>(null);
  const ideasSectionRef = useRef<HTMLElement | null>(null);
  const advantagesSectionRef = useRef<HTMLElement | null>(null);
  const trustRowRef = useRef<HTMLDivElement | null>(null);
  const roadmapSectionRef = useRef<HTMLElement | null>(null);
  const roadmapDesktopPathRef = useRef<SVGPathElement | null>(null);
  const roadmapTravelDotRef = useRef<SVGCircleElement | null>(null);
  const roadmapMobileLineRef = useRef<SVGLineElement | null>(null);
  const roadmapMobileDotRef = useRef<SVGCircleElement | null>(null);
  const ctaSectionRef = useRef<HTMLElement | null>(null);
  const ctaWallParallaxRef = useRef<HTMLDivElement | null>(null);

  // Offscreen awareness to pause infinite loops when not visible
  const heroOnScreen = useOnScreen(heroSectionRef);
  const urgencyOnScreen = useOnScreen(urgencySectionRef);
  const ideasOnScreen = useOnScreen(ideasSectionRef);
  const advantagesOnScreen = useOnScreen(advantagesSectionRef);
  const roadmapOnScreen = useOnScreen(roadmapSectionRef);
  const ctaOnScreen = useOnScreen(ctaSectionRef);

  // Guaranteed one-shot viewport triggers
  const urgencySeen = useVisibleOnce(urgencyCardRef, 0.08);
  const includesSeen = useVisibleOnce(includesSectionRef, 0.08);
  const advantagesSeen = useVisibleOnce(advantagesSectionRef, 0.08);
  const trustSeen = useVisibleOnce(trustRowRef, 0.1);
  const ctaSeen = useVisibleOnce(ctaSectionRef, 0.1);

  // Scrubbed timeline active states
  const [howActiveCount, setHowActiveCount] = useState(prefersReduced ? 3 : 1);
  const [roadmapActiveCount, setRoadmapActiveCount] = useState(prefersReduced ? 3 : 1);

  useEffect(() => {
    if (prefersReduced) {
      setHowActiveCount(3);
      setRoadmapActiveCount(3);
    }
  }, [prefersReduced]);

  // Smooth desktop mouse parallax on Hero Specialty Wall (RAF, pointer: fine only)
  useEffect(() => {
    if (!isDesktop || prefersReduced) return;
    const stage = heroSectionRef.current;
    const target = heroWallMouseRef.current;
    if (!stage || !target) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let rafId = 0;
    let running = false;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      target.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      tx = -nx * 24;
      ty = -ny * 16;
      start();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      start();
    };

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(rafId);
      target.style.transform = '';
    };
  }, [isDesktop, prefersReduced]);

  // Travelling glowing spark along desktop curved path & mobile vertical rail (runs only while visible)
  useEffect(() => {
    if (prefersReduced || !roadmapOnScreen) return;
    const desktopPath = roadmapDesktopPathRef.current;
    const desktopDot = roadmapTravelDotRef.current;
    const mobileLine = roadmapMobileLineRef.current;
    const mobileDot = roadmapMobileDotRef.current;

    const desktopLen = desktopPath ? desktopPath.getTotalLength() : 0;
    const mobileLen = mobileLine ? mobileLine.getTotalLength() : 0;
    if (!desktopLen && !mobileLen) return;

    let rafId = 0;
    let startTime: number | null = null;
    const cycleMs = 4200;

    const animateDot = (ts: number) => {
      if (startTime === null) startTime = ts;
      const elapsed = (ts - startTime) % cycleMs;
      const t = elapsed / cycleMs;
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      if (desktopPath && desktopDot && desktopLen) {
        const pt = desktopPath.getPointAtLength(desktopLen * eased);
        desktopDot.setAttribute('cx', pt.x.toFixed(2));
        desktopDot.setAttribute('cy', pt.y.toFixed(2));
      }
      if (mobileLine && mobileDot && mobileLen) {
        const mPt = mobileLine.getPointAtLength(mobileLen * eased);
        mobileDot.setAttribute('cx', mPt.x.toFixed(2));
        mobileDot.setAttribute('cy', mPt.y.toFixed(2));
      }

      rafId = requestAnimationFrame(animateDot);
    };

    rafId = requestAnimationFrame(animateDot);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, roadmapOnScreen]);

  // GSAP + ScrollTrigger Master Choreography (all scoped to gsap.context + cleaned up on unmount)
  useEffect(() => {
    if (prefersReduced) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // 1. Hero Specialty Wall Scroll Parallax (moves slower than scroll)
      if (heroSectionRef.current && heroWallParallaxRef.current) {
        gsap.to(heroWallParallaxRef.current, {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // 2. Urgency Block entrance
      if (urgencyCardRef.current) {
        gsap.fromTo(
          urgencyCardRef.current,
          { y: 28, opacity: 0, filter: 'blur(6px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter,willChange',
            scrollTrigger: {
              trigger: urgencyCardRef.current,
              start: 'top 92%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      }

      // 3. Qué incluye cards staggered blur -> sharp
      const includeCards = gsap.utils.toArray<HTMLElement>('.js-ces-include-card');
      if (includeCards.length > 0 && includesSectionRef.current) {
        gsap.fromTo(
          includeCards,
          { y: 34, opacity: 0, filter: 'blur(8px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.8,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter,willChange',
            scrollTrigger: {
              trigger: includesSectionRef.current,
              start: 'top 86%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      }

      // 4. Cómo funciona — Scrubbed timeline line + sequential step activation
      if (howSectionRef.current && howLineRef.current) {
        const lineLength = howLineRef.current.getTotalLength() || 1000;
        gsap.set(howLineRef.current, {
          strokeDasharray: lineLength,
          strokeDashoffset: lineLength,
        });

        gsap.to(howLineRef.current, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: howSectionRef.current,
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: 0.45,
            onUpdate: (self) => {
              const p = self.progress;
              const nextActive = p >= 0.72 ? 3 : p >= 0.34 ? 2 : 1;
              setHowActiveCount((prev) => (nextActive > prev ? nextActive : prev));
            },
          },
        });
      }

      // 5. Ventajas cards staggered reveal
      const advCards = gsap.utils.toArray<HTMLElement>('.js-ces-adv-card');
      if (advCards.length > 0 && advantagesSectionRef.current) {
        gsap.fromTo(
          advCards,
          { y: 30, opacity: 0, filter: 'blur(6px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.85,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter,willChange',
            scrollTrigger: {
              trigger: advantagesSectionRef.current,
              start: 'top 88%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      }

      // 6. Roadmap SVG Path drawn with ScrollTrigger scrub (Desktop horizontal + Mobile vertical)
      if (roadmapSectionRef.current) {
        if (roadmapDesktopPathRef.current) {
          const pathLen = roadmapDesktopPathRef.current.getTotalLength() || 1000;
          gsap.set(roadmapDesktopPathRef.current, {
            strokeDasharray: pathLen,
            strokeDashoffset: pathLen,
          });
          gsap.to(roadmapDesktopPathRef.current, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: roadmapSectionRef.current,
              start: 'top 78%',
              end: 'bottom 72%',
              scrub: 0.5,
              onUpdate: (self) => {
                const p = self.progress;
                const nextActive = p >= 0.7 ? 3 : p >= 0.35 ? 2 : 1;
                setRoadmapActiveCount((prev) => (nextActive > prev ? nextActive : prev));
              },
            },
          });
        }

        if (roadmapMobileLineRef.current) {
          const mLen = roadmapMobileLineRef.current.getTotalLength() || 400;
          gsap.set(roadmapMobileLineRef.current, {
            strokeDasharray: mLen,
            strokeDashoffset: mLen,
          });
          gsap.to(roadmapMobileLineRef.current, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: roadmapSectionRef.current,
              start: 'top 80%',
              end: 'bottom 75%',
              scrub: 0.45,
              onUpdate: (self) => {
                const p = self.progress;
                const nextActive = p >= 0.68 ? 3 : p >= 0.32 ? 2 : 1;
                setRoadmapActiveCount((prev) => (nextActive > prev ? nextActive : prev));
              },
            },
          });
        }
      }

      // 7. CTA Wall subtle scroll parallax
      if (ctaSectionRef.current && ctaWallParallaxRef.current) {
        gsap.fromTo(
          ctaWallParallaxRef.current,
          { yPercent: -10 },
          {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: ctaSectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, root);

    // Refresh ScrollTrigger once fonts load and after AnimatePresence route transition finishes
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }
    const refreshTimer = window.setTimeout(() => {
      if (!cancelled) ScrollTrigger.refresh();
    }, 340);

    return () => {
      cancelled = true;
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [prefersReduced]);

  return (
    <article ref={rootRef} className="bg-[#0B0B0D] text-white overflow-x-clip">
      {/* =====================================================================
          1. HERO — BLURRED SPECIALTY MARQUEE WALL + KINETIC WORD MASK REVEAL
          ===================================================================== */}
      <section
        ref={heroSectionRef}
        className="relative isolate min-h-[calc(100svh-56px)] sm:min-h-[calc(100svh-64px)] flex flex-col justify-between border-b border-white/10 overflow-hidden"
      >
        {/* Part A: Blurred Medical Specialties Typographic Marquee Wall */}
        <SpecialtyWall
          isDesktop={isDesktop}
          variant="hero"
          parallaxRef={heroWallParallaxRef}
          mouseOffsetRef={heroWallMouseRef}
          paused={!heroOnScreen}
        />

        {/* Dark Radial Optical Vignette guaranteeing crisp title contrast while letting dense edges shine */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 62% 54% at 46% 48%, rgba(11,11,13,0.9) 18%, rgba(11,11,13,0.62) 56%, rgba(11,11,13,0.22) 100%), linear-gradient(180deg, rgba(11,11,13,0.82) 0%, rgba(11,11,13,0.08) 16%, rgba(11,11,13,0.12) 82%, #0B0B0D 100%)',
          }}
        />

        {/* Subtle crimson crown halo */}
        <div
          aria-hidden="true"
          className="absolute -top-28 left-1/2 -translate-x-1/2 z-[1] w-[620px] h-[300px] rounded-full pointer-events-none opacity-25 blur-[110px]"
          style={{ background: 'radial-gradient(circle, #E11D2E 0%, transparent 72%)' }}
        />

        {/* Top Back Navigation */}
        <div className="relative z-[2] w-full max-w-[1140px] mx-auto px-5 sm:px-8 pt-6 sm:pt-9">
          <motion.button
            type="button"
            onClick={onBackHome}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: CES_EASE }}
            className="min-h-[44px] inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </motion.button>
        </div>

        {/* Center Editorial Stage */}
        <div className="relative z-[2] w-full max-w-[1140px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <div className="max-w-[960px]">
            <TypewriterEyebrow text={HERO_EYEBROW_TEXT} />

            <h1
              className="mt-5 sm:mt-6 font-display font-bold tracking-[-0.038em] leading-[1.06] text-white"
              style={{
                fontSize: 'clamp(2.15rem, 5.5vw, 4.65rem)',
                textWrap: 'balance',
              }}
            >
              {HERO_TITLE_WORDS.map((word, idx) => (
                <span
                  key={`${word.text}-${idx}`}
                  className="inline-block mr-[0.25em] last:mr-0 align-baseline"
                >
                  <motion.span
                    initial={
                      prefersReduced
                        ? {
                            opacity: 1,
                            y: 0,
                            filter: 'blur(0px)',
                            clipPath: 'inset(0% 0% 0% 0%)',
                          }
                        : {
                            opacity: 0,
                            y: 26,
                            filter: 'blur(10px)',
                            clipPath: 'inset(0% 0% 100% 0%)',
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      clipPath: 'inset(-8% -4% -24% -4%)',
                    }}
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.78,
                      delay: prefersReduced ? 0 : 0.12 + idx * 0.052,
                      ease: CES_EASE,
                    }}
                    className={`inline-block relative ${
                      word.highlight
                        ? 'font-editorial italic font-normal text-[#FF2438] text-[1.08em] pr-0.5'
                        : ''
                    }`}
                  >
                    {word.text}
                    {word.highlight && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 180 18"
                        fill="none"
                        preserveAspectRatio="none"
                        className="absolute left-0 -bottom-1.5 w-full h-[0.22em] overflow-visible pointer-events-none"
                      >
                        <motion.path
                          d="M3 13.5C48 4.2 126 3.5 177 11.2"
                          stroke="#FF2438"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          initial={{ pathLength: prefersReduced ? 1 : 0, opacity: prefersReduced ? 1 : 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{
                            duration: prefersReduced ? 0.01 : 0.85,
                            delay: prefersReduced ? 0 : 0.72,
                            ease: CES_EASE,
                          }}
                        />
                      </svg>
                    )}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={
                prefersReduced
                  ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, y: 20, filter: 'blur(6px)' }
              }
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: prefersReduced ? 0.01 : 0.85,
                delay: prefersReduced ? 0 : 0.56,
                ease: CES_EASE,
              }}
              className="mt-6 sm:mt-8 text-base sm:text-xl text-neutral-300 leading-relaxed max-w-[58ch]"
            >
              Una estrategia digital para médicos y especialistas de la salud en Tabasco, creada por el podcast más visto del estado.
            </motion.p>

            {/* Magnetic Buttons + Diagonal Sheen on Primary CTA */}
            <motion.div
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReduced ? 0.01 : 0.78,
                delay: prefersReduced ? 0 : 0.7,
                ease: CES_EASE,
              }}
              className="mt-9 sm:mt-11 flex flex-wrap items-center gap-4"
            >
              <MagneticWrap enabled={isDesktop}>
                <a
                  href={CES_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="Apartar"
                  className="relative overflow-hidden min-h-[50px] px-7 sm:px-8 py-3.5 rounded-full bg-[#E11D2E] hover:bg-[#FF2438] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2.5 transition-colors duration-200 whitespace-nowrap shadow-[0_12px_36px_rgba(225,29,46,0.32)]"
                >
                  <span
                    aria-hidden="true"
                    className="ces-cta-shine-layer pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />
                  <WhatsAppIcon className="relative z-[1] w-4 h-4 shrink-0" />
                  <span className="relative z-[1]">Aparta tu lugar</span>
                  <DiagonalArrowIcon className="relative z-[1] w-4 h-4 shrink-0" />
                </a>
              </MagneticWrap>

              <MagneticWrap enabled={isDesktop} strength={0.18}>
                <a
                  href="#que-incluye-ces"
                  className="min-h-[50px] px-6 py-3.5 rounded-full bg-white/[0.03] border border-white/15 hover:border-white/40 hover:bg-white/[0.07] text-neutral-100 text-sm font-medium inline-flex items-center transition-colors duration-200 whitespace-nowrap"
                >
                  Ver qué incluye
                </a>
              </MagneticWrap>
            </motion.div>
          </div>
        </div>

        {/* Bottom Animated Scroll Indicator */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: prefersReduced ? 0 : 0.9, ease: CES_EASE }}
          className="relative z-[2] pb-6 sm:pb-8 flex flex-col items-center justify-center gap-2"
        >
          <span className="text-[10px] font-medium tracking-[0.24em] uppercase text-neutral-400">
            Desliza
          </span>
          <span
            aria-hidden="true"
            className="te-scroll-drop relative block w-px h-9 bg-white/15 overflow-hidden"
          />
        </motion.div>
      </section>

      {/* =====================================================================
          2. BLOQUE DE CUPOS — CONIC SPIN BORDER + RADAR + SPRING 0->5 + 12 SEATS
          ===================================================================== */}
      <section
        ref={urgencySectionRef}
        className={`relative bg-[#0B0B0D] py-16 sm:py-24 border-b border-white/10 ${
          !urgencyOnScreen ? 'ces-offscreen' : ''
        }`}
      >
        {/* Soft crimson ambient glow behind card */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto w-[min(780px,90vw)] h-[240px] rounded-full blur-[120px] opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #E11D2E 0%, transparent 70%)' }}
        />

        <div className="relative max-w-[1140px] mx-auto px-5 sm:px-8">
          {/* Rotating Conic-Gradient Crimson Frame */}
          <div
            ref={urgencyCardRef}
            className="relative rounded-[22px] p-[1.5px] overflow-hidden bg-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
          >
            <div aria-hidden="true" className="ces-conic-spin" />

            <div className="relative rounded-[20.5px] bg-[#111115] p-6 sm:p-10 lg:p-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-7 space-y-4">
                  {/* Live Radar Pulse Dot */}
                  <div className="inline-flex items-center gap-3 text-xs font-semibold tracking-[0.18em] uppercase text-[#FF2438]">
                    <span className="relative flex h-3 w-3 shrink-0" aria-hidden="true">
                      <span className="ces-radar-ring-1 absolute inset-0 rounded-full border border-[#FF2438]" />
                      <span className="ces-radar-ring-2 absolute inset-0 rounded-full border border-[#E11D2E]" />
                      <span className="relative m-auto h-2 w-2 rounded-full bg-[#FF2438] shadow-[0_0_12px_#FF2438]" />
                    </span>
                    <span>En vivo · Temporada enero–marzo 2027</span>
                  </div>

                  <h2
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.032em] text-white"
                    style={{ textWrap: 'balance' }}
                  >
                    Cupo limitado: 12 especialistas por temporada
                  </h2>

                  <p className="inline-flex items-center gap-2.5 text-sm sm:text-base text-neutral-300">
                    <Calendar className="w-4 h-4 text-[#FF2438] shrink-0" strokeWidth={1.75} />
                    <span>Inscripciones abiertas hasta el 21 de diciembre de 2026</span>
                  </p>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-white">
                        <SpringCounter target={OCCUPIED_SLOTS} active={urgencySeen} />
                      </span>
                      <span className="text-lg sm:text-xl font-medium text-neutral-500 tabular-nums">
                        / {TOTAL_SLOTS}
                      </span>
                    </div>

                    <span className="text-sm font-semibold tabular-nums text-[#FF2438]">
                      {PROGRESS_PERCENT}% ocupado
                    </span>
                  </div>

                  {/* Animated Progress Bar with Continuous Loop Sheen */}
                  <div
                    role="progressbar"
                    aria-label="Cupos ocupados de la Campaña CES"
                    aria-valuenow={OCCUPIED_SLOTS}
                    aria-valuemin={0}
                    aria-valuemax={TOTAL_SLOTS}
                    className="relative h-3 w-full rounded-full bg-white/[0.08] overflow-hidden"
                  >
                    <motion.div
                      initial={{ scaleX: prefersReduced ? PROGRESS_PERCENT / 100 : 0 }}
                      animate={
                        urgencySeen
                          ? { scaleX: PROGRESS_PERCENT / 100 }
                          : { scaleX: prefersReduced ? PROGRESS_PERCENT / 100 : 0 }
                      }
                      transition={{
                        duration: prefersReduced ? 0.01 : 1.05,
                        delay: prefersReduced ? 0 : 0.12,
                        ease: CES_EASE,
                      }}
                      className="relative h-full w-full origin-left rounded-full bg-gradient-to-r from-[#9F1220] via-[#E11D2E] to-[#FF2438] overflow-hidden"
                    >
                      <span
                        aria-hidden="true"
                        className="ces-progress-sheen pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                      />
                    </motion.div>
                  </div>

                  <p className="text-sm font-medium text-neutral-200 tabular-nums">
                    {OCCUPIED_SLOTS} de {TOTAL_SLOTS} cupos ocupados · quedan {REMAINING_SLOTS}
                  </p>

                  {/* Sello discreto de verificación con fecha automática de Ciudad de México */}
                  <motion.div
                    initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    animate={
                      urgencySeen
                        ? { opacity: 1, y: 0 }
                        : { opacity: prefersReduced ? 1 : 0, y: prefersReduced ? 0 : 5 }
                    }
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.65,
                      delay: prefersReduced ? 0 : 1.08,
                      ease: CES_EASE,
                    }}
                    className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-neutral-400 tabular-nums"
                  >
                    <motion.span
                      aria-hidden="true"
                      initial={{ rotate: 0 }}
                      animate={urgencySeen && !prefersReduced ? { rotate: 360 } : { rotate: 0 }}
                      transition={{
                        duration: prefersReduced ? 0.01 : 0.85,
                        delay: prefersReduced ? 0 : 1.15,
                        ease: CES_EASE,
                      }}
                      className="inline-flex items-center justify-center text-[#FF2438] shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" strokeWidth={2} />
                    </motion.span>
                    <span>Actualizado al {updatedDate} · 00:00 h</span>
                  </motion.div>
                </div>
              </div>

              {/* 12 Seats Visual Indicator: 5 Ignited Crimson Pops + 7 Breathing Outlines */}
              <div
                aria-label="5 de 12 cupos ocupados y 7 lugares disponibles"
                className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center flex-wrap gap-2.5 sm:gap-3">
                  {Array.from({ length: TOTAL_SLOTS }, (_, idx) => {
                    const occupied = idx < OCCUPIED_SLOTS;
                    if (occupied) {
                      return (
                        <motion.span
                          key={`seat-${idx}`}
                          title={`Lugar ${idx + 1}: ocupado`}
                          initial={
                            prefersReduced
                              ? { scale: 1, opacity: 1 }
                              : { scale: 0.35, opacity: 0 }
                          }
                          animate={
                            urgencySeen
                              ? { scale: 1, opacity: 1 }
                              : { scale: prefersReduced ? 1 : 0.35, opacity: prefersReduced ? 1 : 0 }
                          }
                          transition={
                            prefersReduced
                              ? { duration: 0.01 }
                              : {
                                  type: 'spring',
                                  stiffness: 320,
                                  damping: 16,
                                  delay: 0.25 + idx * 0.095,
                                }
                          }
                          className="relative w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#E11D2E] shadow-[0_0_14px_rgba(255,36,56,0.65)] ring-1 ring-[#FF2438]/70"
                        />
                      );
                    }
                    return (
                      <span
                        key={`seat-${idx}`}
                        title={`Lugar ${idx + 1}: disponible`}
                        style={{
                          animationDelay: `${(idx - OCCUPIED_SLOTS) * 0.22}s`,
                        }}
                        className="ces-seat-open w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border border-white/35 bg-transparent"
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-5 text-xs text-neutral-400">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D2E]" />
                    <span>Ocupados ({OCCUPIED_SLOTS})</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full border border-white/40" />
                    <span>Disponibles ({REMAINING_SLOTS})</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. QUÉ INCLUYE — 3D TILT + SPOTLIGHT + GIANT OUTLINED INDEX + SVG ICONS
          ===================================================================== */}
      <section
        id="que-incluye-ces"
        ref={includesSectionRef}
        className="bg-[#0B0B0D] py-20 sm:py-28 border-b border-white/10"
      >
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 sm:mb-16">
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {INCLUDES_ITEMS.map((item) => (
              <IncludeFeatureCard
                key={item.num}
                item={item}
                isDesktop={isDesktop}
                iconsActive={includesSeen}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. CÓMO FUNCIONA — SCROLL-SCRUBBED TIMELINE + STEP ACTIVATION & COUNT
          ===================================================================== */}
      <section
        ref={howSectionRef}
        className="bg-[#0E0E12] py-20 sm:py-28 border-b border-white/10"
      >
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 sm:mb-16">
            <BrandAccentBar />
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-400 mb-3">
              Método de trabajo
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-white">
              Cómo funciona
            </h2>
          </div>

          <div className="relative pl-10 sm:pl-14">
            {/* Scroll-Scrubbed Vertical SVG Rail */}
            <svg
              aria-hidden="true"
              className="absolute left-3 sm:left-4 top-2 bottom-2 w-1 h-[calc(100%-16px)] overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 4 600"
            >
              <line
                x1="2"
                y1="0"
                x2="2"
                y2="600"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
              />
              <line
                ref={howLineRef}
                x1="2"
                y1="0"
                x2="2"
                y2="600"
                stroke="#FF2438"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>

            <div className="space-y-8 sm:space-y-10">
              {HOW_IT_WORKS_STEPS.map((step, index) => {
                const isLit = prefersReduced || howActiveCount >= index + 1;
                return (
                  <div
                    key={step.numLabel}
                    className={`relative rounded-2xl border p-6 sm:p-8 transition-all duration-500 ${
                      isLit
                        ? 'bg-[#121217] border-[#E11D2E]/45 opacity-100'
                        : 'bg-[#111115]/70 border-white/10 opacity-65'
                    }`}
                  >
                    {/* Timeline Node Dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[35px] sm:-left-[47px] top-8 w-4 h-4 rounded-full border-2 transition-all duration-500 ${
                        isLit
                          ? 'bg-[#E11D2E] border-[#FF2438] scale-110 shadow-[0_0_16px_rgba(255,36,56,0.7)]'
                          : 'bg-[#0E0E12] border-white/25 scale-90'
                      }`}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-start">
                      <div className="md:col-span-2">
                        <span
                          className={`inline-block font-display tabular-nums text-4xl sm:text-5xl font-bold tracking-[-0.04em] transition-all duration-500 ${
                            isLit ? 'text-[#FF2438] scale-100' : 'text-neutral-600 scale-95'
                          }`}
                        >
                          {step.numLabel}
                        </span>
                      </div>

                      <div className="md:col-span-10 space-y-2.5">
                        <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-white leading-snug">
                          {step.title}
                        </h3>
                        <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-[58ch]">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. IDEAS DE CONTENIDO — DUAL OPPOSITE-DIRECTION MARQUEE CHIPS
          ===================================================================== */}
      <section
        ref={ideasSectionRef}
        className={`bg-[#0B0B0D] py-20 sm:py-28 border-b border-white/10 ${
          !ideasOnScreen ? 'ces-offscreen' : ''
        }`}
      >
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 mb-10 sm:mb-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <BrandAccentBar />
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-400 mb-3">
                Enfoque editorial
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-white">
                Ideas de contenido
              </h2>
            </div>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-[40ch]">
              Temas diseñados para educar, responder dudas frecuentes y construir autoridad médica con lenguaje claro para tus futuros pacientes.
            </p>
          </div>
        </div>

        {prefersReduced ? (
          <div className="max-w-[1140px] mx-auto px-5 sm:px-8 flex flex-wrap gap-3.5">
            {CONTENT_IDEAS.map((idea) => (
              <span
                key={idea}
                className="px-5 py-3 rounded-full bg-[#121216] border border-white/12 text-sm sm:text-[15px] font-medium text-neutral-100"
              >
                {idea}
              </span>
            ))}
          </div>
        ) : (
          <div
            className="space-y-4 overflow-hidden"
            style={{
              WebkitMaskImage:
                'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
              maskImage:
                'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            }}
          >
            {/* Row 1 — Drifting Left, Pauses on Hover */}
            <div className="ces-chip-row flex overflow-hidden py-1">
              {[0, 1].map((dup) => (
                <div
                  key={`ideas-r1-${dup}`}
                  aria-hidden={dup === 1 ? 'true' : undefined}
                  className="ces-chip-track-left gap-3.5 sm:gap-4 pr-3.5 sm:pr-4"
                >
                  {CONTENT_IDEAS_ROW_1.map((idea, idx) => (
                    <span
                      key={`c1-${dup}-${idx}`}
                      className="whitespace-nowrap px-6 py-3.5 rounded-full bg-[#121217] border border-white/12 hover:border-[#FF2438] hover:bg-[#1A1215] hover:text-white hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(225,29,46,0.28)] text-sm sm:text-base font-medium text-neutral-200 transition-all duration-200"
                    >
                      {idea}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            {/* Row 2 — Drifting Right, Pauses on Hover */}
            <div className="ces-chip-row flex overflow-hidden py-1">
              {[0, 1].map((dup) => (
                <div
                  key={`ideas-r2-${dup}`}
                  aria-hidden={dup === 1 ? 'true' : undefined}
                  className="ces-chip-track-right gap-3.5 sm:gap-4 pr-3.5 sm:pr-4"
                >
                  {CONTENT_IDEAS_ROW_2.map((idea, idx) => (
                    <span
                      key={`c2-${dup}-${idx}`}
                      className="whitespace-nowrap px-6 py-3.5 rounded-full bg-[#121217] border border-white/12 hover:border-[#FF2438] hover:bg-[#1A1215] hover:text-white hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(225,29,46,0.28)] text-sm sm:text-base font-medium text-neutral-200 transition-all duration-200"
                    >
                      {idea}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          6. VENTAJAS INCLUIDAS — LIVE EQUALIZER + FANNED REELS + COUNTERS
          ===================================================================== */}
      <section
        ref={advantagesSectionRef}
        className={`bg-[#0E0E12] py-20 sm:py-28 border-b border-white/10 ${
          !advantagesOnScreen ? 'ces-offscreen' : ''
        }`}
      >
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 sm:mb-16">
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
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Podcast Advantage Card with Animated Audio Equalizer & Mic */}
            <div className="js-ces-adv-card group rounded-2xl bg-[#121217] border border-white/12 hover:border-[#E11D2E]/55 p-7 sm:p-9 flex flex-col justify-between transition-colors duration-300">
              <div>
                <div className="flex items-center justify-between gap-4 mb-8">
                  <div className="relative w-12 h-12 rounded-full bg-[#E11D2E]/14 border border-[#E11D2E]/40 text-[#FF2438] inline-flex items-center justify-center shrink-0">
                    {!prefersReduced && (
                      <span
                        aria-hidden="true"
                        className="ces-radar-ring-1 absolute inset-0 rounded-full border border-[#E11D2E]/50"
                      />
                    )}
                    <Mic className="relative z-[1] w-5 h-5" strokeWidth={1.7} />
                  </div>

                  {/* Animated 9-Bar Studio Audio Equalizer */}
                  <div
                    aria-hidden="true"
                    className="h-11 px-4 rounded-full bg-[#0B0B0D] border border-white/10 flex items-end gap-1.5 py-2"
                  >
                    {EQUALIZER_BARS.map((bar, idx) => (
                      <span
                        key={`eq-${idx}`}
                        className={`ces-eq-bar w-[3px] rounded-full ${
                          idx % 3 === 1 ? 'bg-[#FF2438]' : 'bg-white/80'
                        }`}
                        style={
                          {
                            height: `${Math.round(bar.height * 0.65)}px`,
                            '--eq-dur': bar.dur,
                            '--eq-delay': bar.delay,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white leading-snug">
                  Dos entrevistas en el podcast de Tuespacio
                </h3>
                <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed">
                  Participación en enero y en febrero–marzo, difundidas en Facebook y TikTok para acercar tu trayectoria y conocimiento a miles de tabasqueños.
                </p>
              </div>

              <p className="mt-7 pt-5 border-t border-white/10 text-xs font-medium text-neutral-400">
                Enero · Febrero–marzo · Difusión en Facebook y TikTok
              </p>
            </div>

            {/* Reels Distribution Card with Fanned Phone Stack + 132/148 Counters */}
            <div className="js-ces-adv-card group rounded-2xl bg-[#121217] border border-white/12 hover:border-[#E11D2E]/55 p-7 sm:p-9 flex flex-col justify-between transition-colors duration-300">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div className="space-y-4">
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white leading-snug">
                    Tus reels publicados también en las redes de Tuespacio
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                    Amplificamos tus piezas clave frente a nuestra audiencia consolidada en el estado para multiplicar tu visibilidad desde el primer mes.
                  </p>
                </div>

                <div className="self-center sm:self-start">
                  <ReelsPhoneFan active={advantagesSeen} isDesktop={isDesktop} />
                </div>
              </div>

              {/* Animated 132 mil & 148 mil Counters */}
              <div className="mt-7 pt-5 border-t border-white/10 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2.5">
                  <FacebookIcon className="w-4 h-4 text-[#FF2438] shrink-0" />
                  <p className="text-xs sm:text-sm font-medium text-neutral-200 leading-tight">
                    <span className="text-base sm:text-lg font-bold text-white">
                      <SpringCounter target={132} active={advantagesSeen} /> mil
                    </span>{' '}
                    <span className="text-neutral-400">seguidores en Facebook</span>
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <TikTokIcon className="w-4 h-4 text-[#FF2438] shrink-0" />
                  <p className="text-xs sm:text-sm font-medium text-neutral-200 leading-tight">
                    <span className="text-base sm:text-lg font-bold text-white">
                      <SpringCounter target={148} active={advantagesSeen} /> mil
                    </span>{' '}
                    <span className="text-neutral-400">en TikTok</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              7. FILA DE CONFIANZA COFEPRIS / CFDI — METALLIC SHEEN SWEEP
              ================================================================= */}
          <div
            ref={trustRowRef}
            className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
          >
            {[
              {
                icon: ShieldCheck,
                label: 'COFEPRIS',
                text: 'Contenido responsable apegado a COFEPRIS · información veraz y cédula visible',
              },
              {
                icon: FileCheck2,
                label: 'CFDI',
                text: 'Facturamos como agencia de publicidad (CFDI)',
              },
            ].map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.label}
                  className="ces-trust-badge relative overflow-hidden rounded-xl bg-gradient-to-br from-[#16161C] via-[#101014] to-[#141419] border border-white/12 px-6 py-5 flex items-start gap-3.5"
                >
                  {/* One-shot metallic sweep on scroll entry */}
                  {!prefersReduced && trustSeen && (
                    <span
                      aria-hidden="true"
                      style={{ animationDelay: `${idx * 0.22}s` }}
                      className="ces-metal-sweep-run pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-white/18 to-transparent"
                    />
                  )}
                  {/* Hover metallic replay */}
                  {!prefersReduced && (
                    <span
                      aria-hidden="true"
                      className="ces-metal-sheen-hover pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 opacity-0 bg-gradient-to-r from-transparent via-white/14 to-transparent"
                    />
                  )}

                  <span className="relative z-[1] w-9 h-9 rounded-full bg-white/[0.04] border border-white/12 text-[#FF2438] inline-flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={1.8} />
                  </span>
                  <p className="relative z-[1] text-sm sm:text-[15px] text-neutral-200 leading-relaxed pt-1">
                    {badge.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. TU RUTA EN 3 PASOS — SCROLL-DRAWN SVG PATH + POP NODES + TRAVELLING DOT
          ===================================================================== */}
      <section
        ref={roadmapSectionRef}
        className="bg-[#0B0B0D] py-20 sm:py-28 border-b border-white/10"
      >
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 sm:mb-16">
            <BrandAccentBar />
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-400 mb-3">
              Calendario de temporada
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-white">
              Tu ruta en 3 pasos
            </h2>
          </div>

          {/* Desktop Horizontal SVG Curved Path: Exact 3 Nodes Centered Over Each of the 3 Columns (150, 450, 750) */}
          <div className="hidden md:block relative mb-4">
            <svg
              aria-hidden="true"
              viewBox="0 0 900 56"
              fill="none"
              className="w-full h-14 overflow-visible"
            >
              {/* Faint background track strictly connecting node 1 -> node 2 -> node 3 */}
              <path
                d="M 150 28 C 250 8, 350 48, 450 28 C 550 8, 650 48, 750 28"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Scroll-drawn crimson track */}
              <path
                ref={roadmapDesktopPathRef}
                d="M 150 28 C 250 8, 350 48, 450 28 C 550 8, 650 48, 750 28"
                stroke="#E11D2E"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Exactly 3 Milestone Nodes — Dead Center Above Diciembre, Enero & Marzo Cards */}
              {[
                { cx: 150, cy: 28, idx: 1 },
                { cx: 450, cy: 28, idx: 2 },
                { cx: 750, cy: 28, idx: 3 },
              ].map((node) => {
                const popped = prefersReduced || roadmapActiveCount >= node.idx;
                return (
                  <g key={`road-node-${node.idx}`}>
                    {/* Vertical alignment tick pointing directly to each card center */}
                    <line
                      x1={node.cx}
                      y1={node.cy + 10}
                      x2={node.cx}
                      y2={54}
                      stroke={popped ? 'rgba(225,29,46,0.45)' : 'rgba(255,255,255,0.12)'}
                      strokeWidth="1.25"
                      strokeDasharray="2 3"
                    />
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={popped ? 13 : 6}
                      fill="rgba(225,29,46,0.2)"
                      style={{
                        transition: 'r 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={popped ? 6.5 : 4.5}
                      fill={popped ? '#FF2438' : '#26262C'}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      style={{
                        transition: 'all 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  </g>
                );
              })}

              {/* Small Luminous Travelling Spark (animated only when motion is enabled) */}
              {!prefersReduced && (
                <circle
                  ref={roadmapTravelDotRef}
                  cx="150"
                  cy="28"
                  r="3.2"
                  fill="#FFFFFF"
                  style={{ filter: 'drop-shadow(0 0 6px #FF2438)' }}
                />
              )}
            </svg>
          </div>

          <div className="relative pl-9 md:pl-0">
            {/* Mobile Vertical Connector Line beside the 3 stacked cards */}
            <svg
              aria-hidden="true"
              className="md:hidden absolute left-2.5 top-8 bottom-8 w-1 h-[calc(100%-64px)] overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 4 400"
            >
              <line x1="2" y1="0" x2="2" y2="400" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
              <line
                ref={roadmapMobileLineRef}
                x1="2"
                y1="0"
                x2="2"
                y2="400"
                stroke="#FF2438"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {!prefersReduced && (
                <circle
                  ref={roadmapMobileDotRef}
                  cx="2"
                  cy="0"
                  r="3.2"
                  fill="#FFFFFF"
                  style={{ filter: 'drop-shadow(0 0 6px #FF2438)' }}
                />
              )}
            </svg>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ROADMAP_STEPS.map((item, idx) => {
                const popped = prefersReduced || roadmapActiveCount >= idx + 1;
                return (
                  <motion.div
                    key={item.month}
                    animate={{
                      scale: popped ? 1 : 0.98,
                      opacity: popped ? 1 : 0.72,
                    }}
                    transition={{ duration: 0.65, ease: CES_EASE }}
                    className={`relative rounded-2xl border p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300 ${
                      popped
                        ? 'bg-[#121217] border-[#E11D2E]/45'
                        : 'bg-[#111115] border-white/10'
                    }`}
                  >
                    {/* Mobile Pop Node aligned to the vertical rail */}
                    <span
                      aria-hidden="true"
                      className={`md:hidden absolute -left-[31px] top-8 w-3.5 h-3.5 rounded-full border-2 transition-all duration-400 ${
                        popped
                          ? 'bg-[#FF2438] border-white scale-110 shadow-[0_0_12px_rgba(255,36,56,0.75)]'
                          : 'bg-[#0B0B0D] border-white/25'
                      }`}
                    />

                    <div>
                      <div className="flex items-center justify-between gap-3 mb-6">
                        <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#FF2438]">
                          {item.month}
                        </span>
                        <span className="font-mono tabular-nums text-xs text-neutral-500">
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
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. CTA FINAL GRANDE — MASKED LINES + DARK CRIMSON GLOW + GRAIN + WALL
          ===================================================================== */}
      <section
        ref={ctaSectionRef}
        className={`relative bg-[#0B0B0D] py-24 sm:py-36 isolate overflow-hidden ${
          !ctaOnScreen ? 'ces-offscreen' : ''
        }`}
      >
        {/* Echoed Blurred Specialty Wall */}
        <SpecialtyWall
          isDesktop={isDesktop}
          variant="cta"
          parallaxRef={ctaWallParallaxRef}
          paused={!ctaOnScreen}
        />

        {/* Dark Radial Scrim over Specialty Wall */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 62% 56% at 50% 50%, rgba(11,11,13,0.9) 20%, rgba(11,11,13,0.68) 60%, rgba(11,11,13,0.3) 100%), linear-gradient(180deg, #0B0B0D 0%, rgba(11,11,13,0.12) 22%, rgba(11,11,13,0.14) 78%, #0B0B0D 100%)',
          }}
        />

        {/* Animated Slow-Breathing Dark Crimson Ambient Gradient */}
        <div
          aria-hidden="true"
          className="ces-cta-glow absolute bottom-[-60px] left-1/2 z-[1] w-[min(840px,95vw)] h-[360px] rounded-full pointer-events-none blur-[125px]"
          style={{
            background:
              'radial-gradient(circle, rgba(225,29,46,0.75) 0%, rgba(159,18,32,0.45) 45%, transparent 72%)',
          }}
        />

        {/* Subtle Film Grain / Noise Texture */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] w-full h-full opacity-[0.045]"
        >
          <filter id="ces-cta-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#ces-cta-noise)" />
        </svg>

        <div className="relative z-[2] max-w-[940px] mx-auto px-5 sm:px-8 text-center">
          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={ctaSeen ? { opacity: 1, y: 0 } : { opacity: prefersReduced ? 1 : 0, y: prefersReduced ? 0 : 14 }}
            transition={{ duration: 0.7, ease: CES_EASE }}
            className="text-xs font-semibold tracking-[0.2em] uppercase text-[#FF2438] mb-5"
          >
            Quedan {REMAINING_SLOTS} lugares · Cierre 21 de diciembre de 2026
          </motion.p>

          {/* Line-by-Line Masked Title Reveal */}
          <h2
            className="font-display font-bold tracking-[-0.04em] leading-[1.06] text-white"
            style={{ fontSize: 'clamp(2.15rem, 5.2vw, 4.25rem)' }}
          >
            <span className="block overflow-hidden py-1">
              <motion.span
                initial={
                  prefersReduced
                    ? { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
                    : { y: 42, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
                }
                animate={
                  ctaSeen
                    ? { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
                    : {
                        y: prefersReduced ? 0 : 42,
                        opacity: prefersReduced ? 1 : 0,
                        clipPath: prefersReduced ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
                      }
                }
                transition={{ duration: 0.85, ease: CES_EASE }}
                className="block"
              >
                Reserva tu espacio en la temporada
              </motion.span>
            </span>

            <span className="block overflow-hidden py-1">
              <motion.span
                initial={
                  prefersReduced
                    ? { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
                    : { y: 42, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
                }
                animate={
                  ctaSeen
                    ? { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
                    : {
                        y: prefersReduced ? 0 : 42,
                        opacity: prefersReduced ? 1 : 0,
                        clipPath: prefersReduced ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
                      }
                }
                transition={{ duration: 0.85, delay: prefersReduced ? 0 : 0.14, ease: CES_EASE }}
                className="block font-editorial italic font-normal text-[#FF2438]"
              >
                enero–marzo 2027.
              </motion.span>
            </span>
          </h2>

          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={ctaSeen ? { opacity: 1, y: 0 } : { opacity: prefersReduced ? 1 : 0, y: prefersReduced ? 0 : 16 }}
            transition={{ duration: 0.75, delay: prefersReduced ? 0 : 0.24, ease: CES_EASE }}
            className="mt-5 text-sm sm:text-base text-neutral-300 max-w-[48ch] mx-auto leading-relaxed"
          >
            Escríbenos directamente por WhatsApp para revisar tu especialidad, confirmar disponibilidad y resolver tus dudas.
          </motion.p>

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={ctaSeen ? { opacity: 1, y: 0 } : { opacity: prefersReduced ? 1 : 0, y: prefersReduced ? 0 : 18 }}
            transition={{ duration: 0.78, delay: prefersReduced ? 0 : 0.34, ease: CES_EASE }}
            className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <MagneticWrap enabled={isDesktop} className="w-full sm:w-auto">
              <a
                href={CES_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Reservar"
                className="relative overflow-hidden w-full sm:w-auto min-h-[56px] px-10 py-4 rounded-full bg-[#E11D2E] hover:bg-[#FF2438] text-white text-base sm:text-lg font-semibold inline-flex items-center justify-center gap-3 transition-colors duration-200 whitespace-nowrap shadow-[0_16px_44px_rgba(225,29,46,0.38)]"
              >
                <span
                  aria-hidden="true"
                  className="ces-cta-shine-layer pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                <WhatsAppIcon className="relative z-[1] w-5 h-5 shrink-0" />
                <span className="relative z-[1]">Aparta tu lugar</span>
                <DiagonalArrowIcon className="relative z-[1] w-4 h-4 shrink-0" />
              </a>
            </MagneticWrap>

            <MagneticWrap enabled={isDesktop} strength={0.18} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={onBackHome}
                className="w-full sm:w-auto min-h-[56px] px-8 py-4 rounded-full bg-white/[0.03] border border-white/15 hover:border-white/40 hover:bg-white/[0.07] text-neutral-200 hover:text-white text-sm sm:text-base font-medium inline-flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Volver al inicio</span>
              </button>
            </MagneticWrap>
          </motion.div>
        </div>
      </section>
    </article>
  );
}
