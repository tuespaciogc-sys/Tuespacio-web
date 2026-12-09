import { useEffect, useState } from 'react';

export const CES_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const CES_WHATSAPP_URL =
  'https://wa.me/529932081074?text=' +
  encodeURIComponent(
    'Hola, quiero información de la Campaña CES para especialistas de la salud'
  );

// Constantes editables de la Campaña CES (cupos y fechas límite en hora de Ciudad de México)
export const TOTAL_SLOTS = 12;
export const OCCUPIED_SLOTS = 5;
export const REMAINING_SLOTS = TOTAL_SLOTS - OCCUPIED_SLOTS;
export const PROGRESS_PERCENT = Math.round((OCCUPIED_SLOTS / TOTAL_SLOTS) * 100);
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

export type WordStyleVariant =
  | 'serif-italic'
  | 'sans-bold'
  | 'mono-caps'
  | 'stroke-white'
  | 'crimson-serif'
  | 'stroke-crimson';

export interface SpecialtyToken {
  label: string;
  variant: WordStyleVariant;
}

export interface SpecialtyRowConfig {
  id: string;
  direction: 'left' | 'right';
  duration: number;
  opacity: number;
  size: string;
  tokens: SpecialtyToken[];
}

export const DESKTOP_SPECIALTY_ROWS: SpecialtyRowConfig[] = [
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

export const MOBILE_SPECIALTY_ROWS: SpecialtyRowConfig[] = [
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

export type DiagnosticPanelKey = 'calendar' | 'grid12' | 'clapper' | 'target' | 'report';

export interface DiagnosticPanelItem {
  num: string;
  fieldTag: string;
  key: DiagnosticPanelKey;
  title: string;
  accentWord: string;
  detail: string;
  spec: string;
}

export const DIAGNOSTIC_PANELS: DiagnosticPanelItem[] = [
  {
    num: '01',
    fieldTag: 'CAMPO 01 · GESTIÓN',
    key: 'calendar',
    title: 'Manejo de redes según tu especialidad y servicios',
    accentWord: 'planeación, producción y publicación',
    detail:
      'Calendario editorial clínico adaptado a tu área médica: definimos cada publicación, grabamos y administramos tus perfiles sin distraerte de tu consulta.',
    spec: 'FRECUENCIA CONTINUA · ENE–MAR 2027',
  },
  {
    num: '02',
    fieldTag: 'CAMPO 02 · CONTENIDO',
    key: 'grid12',
    title: 'Hasta 12 piezas de contenido al mes',
    accentWord: 'reels, diseño y fotografía',
    detail:
      'Equilibrio estratégico entre video vertical educativo, diseño gráfico limpio y fotografía editorial para construir autoridad y cercanía.',
    spec: '12 ENTREGABLES MENSUALES · MULTIFORMATO',
  },
  {
    num: '03',
    fieldTag: 'CAMPO 03 · RODAJE',
    key: 'clapper',
    title: 'Producción audiovisual de 2 h 30 cada 45 días',
    accentWord: 'en tu consultorio o estudio',
    detail:
      'Sesiones ágiles con guion clínico preparado previamente: grabamos todo tu banco audiovisual respetando tu agenda de pacientes.',
    spec: 'BLOQUE DE 150 MIN · CADA 45 DÍAS',
  },
  {
    num: '04',
    fieldTag: 'CAMPO 04 · PAUTA',
    key: 'target',
    title: 'Pauta bien segmentada por zona, edad e intereses',
    accentWord: 'pacientes potenciales en Tabasco',
    detail:
      'Distribución pagada con precisión geográfica y demográfica para que tu consulta llegue exactamente a quien busca tu especialidad.',
    spec: 'VILLAHERMOSA Y ZONAS DE TABASCO',
  },
  {
    num: '05',
    fieldTag: 'CAMPO 05 · MEDICIÓN',
    key: 'report',
    title: 'Reporte mensual de resultados contra la meta pactada',
    accentWord: 'datos reales cada 30 días',
    detail:
      'Evaluación mensual de alcance, interacción y consultas generadas comparadas directamente contra el objetivo firmado al inicio.',
    spec: 'CORTE MENSUAL · TRAZABILIDAD COMPLETA',
  },
];

export const RX_INSTRUCTIONS = [
  {
    num: '01',
    code: 'IND. 01',
    title: 'Pactamos metas medibles por escrito',
    detail:
      'Antes de publicar la primera pieza definimos objetivos concretos para tu temporada y el criterio con el que evaluaremos cada mes.',
  },
  {
    num: '02',
    code: 'IND. 02',
    title: 'Trabajamos hacia ellas con contenido y pauta enfocados',
    detail:
      'Ejecutamos un sistema editorial serio, educativo y cercano respaldado por segmentación local de alta precisión.',
  },
  {
    num: '03',
    code: 'IND. 03',
    title: 'Medimos y ajustamos cada mes',
    detail:
      'Contrastamos los resultados contra la meta pactada y reforzamos los temas que mayor confianza y agenda generan.',
  },
] as const;

export interface ReelSlideItem {
  id: string;
  index: string;
  topic: string;
  kicker: string;
  headline: string;
  subline: string;
  durationLabel: string;
}

export const REEL_SLIDES: ReelSlideItem[] = [
  {
    id: 'mitos',
    index: '01',
    topic: 'Mitos y realidades',
    kicker: 'DESMITIFICANDO',
    headline: '¿De verdad hay que esperar a que duela?',
    subline: 'Aclaración clínica en 35 s con lenguaje claro y respaldo profesional.',
    durationLabel: '0:35',
  },
  {
    id: 'faq',
    index: '02',
    topic: 'Preguntas frecuentes',
    kicker: 'RESPUESTA DIRECTA',
    headline: '3 dudas que casi nadie se atreve a hacer en consulta.',
    subline: 'Resuelve la incertidumbre antes de que el paciente elija especialista.',
    durationLabel: '0:42',
  },
  {
    id: 'primera',
    index: '03',
    topic: 'Tu primera consulta',
    kicker: 'PASO A PASO',
    headline: 'Así se vive tu primera valoración desde que llegas.',
    subline: 'Reduce el miedo inicial y genera confianza inmediata.',
    durationLabel: '0:38',
  },
  {
    id: 'alertas',
    index: '04',
    topic: 'Señales de alerta',
    kicker: 'DETECCIÓN TEMPRANA',
    headline: '4 síntomas que no deberías dejar pasar este mes.',
    subline: 'Educación preventiva responsable que impulsa consultas a tiempo.',
    durationLabel: '0:40',
  },
  {
    id: 'tratamiento',
    index: '05',
    topic: 'Paso a paso de un tratamiento',
    kicker: 'PROCEDIMIENTO',
    headline: 'Qué ocurre antes, durante y después de tu tratamiento.',
    subline: 'Claridad clínica que demuestra criterio y experiencia.',
    durationLabel: '0:45',
  },
  {
    id: 'prevencion',
    index: '06',
    topic: 'Prevención por temporada',
    kicker: 'SALUD EN TABASCO',
    headline: 'Cómo cuidar tu salud ante los cambios de temporada.',
    subline: 'Contenido útil y compartible pensado para tu comunidad local.',
    durationLabel: '0:34',
  },
];

export const GIANT_METRICS = [
  {
    value: 148,
    suffix: ' mil',
    prefix: '',
    decimals: 0,
    label: 'SEGUIDORES EN TIKTOK · TUESPACIO',
    index: 'M—01',
  },
  {
    value: 132,
    suffix: ' mil',
    prefix: '',
    decimals: 0,
    label: 'SEGUIDORES EN FACEBOOK · TUESPACIO',
    index: 'M—02',
  },
  {
    value: 6.1,
    suffix: ' M',
    prefix: '',
    decimals: 1,
    label: 'LIKES ACUMULADOS EN PLATAFORMAS',
    index: 'M—03',
  },
  {
    value: 170,
    suffix: '',
    prefix: '+',
    decimals: 0,
    label: 'EPISODIOS PUBLICADOS · EL PODCAST MÁS VISTO DE TABASCO',
    index: 'M—04',
  },
] as const;

export const ECG_ROADMAP_MONTHS = [
  {
    step: '01',
    month: 'Diciembre',
    code: 'FASE 01 · CIERRE 21 DIC 2026',
    action: 'Aparta tu lugar',
    detail:
      'Confirmamos tu especialidad, firmamos metas medibles por escrito y agendamos tu primera producción.',
  },
  {
    step: '02',
    month: 'Enero',
    code: 'FASE 02 · ARRANQUE',
    action: 'Inicio de publicaciones y primera entrevista',
    detail:
      'Comienzan tus piezas mensuales, la pauta segmentada y tu primera aparición en el podcast de Tuespacio.',
  },
  {
    step: '03',
    month: 'Marzo',
    code: 'FASE 03 · EVALUACIÓN',
    action: 'Cierre y reporte final',
    detail:
      'Segunda entrevista difundida (febrero–marzo) y reporte completo de resultados contra la meta pactada.',
  },
] as const;

export function useDesktopInteractive() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

export function useOnScreen(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = '140px'
) {
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setOnScreen(Boolean(entries[0]?.isIntersecting)),
      { rootMargin, threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return onScreen;
}

export function useVisibleOnce(
  ref: React.RefObject<HTMLElement | null>,
  threshold = 0.08
) {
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
    const settleId = window.setTimeout(checkRect, 350);

    return () => {
      window.clearTimeout(settleId);
      io.disconnect();
    };
  }, [ref, seen, threshold]);

  return seen;
}
