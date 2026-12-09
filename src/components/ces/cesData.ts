import { useEffect, useState } from 'react';

export const CES_WHATSAPP_NUMBER = '529932081074';

export const CES_WHATSAPP_URL =
  `https://wa.me/${CES_WHATSAPP_NUMBER}?text=` +
  encodeURIComponent('Hola, quiero información de la Campaña CES');

// Constantes de cupos y fechas límite en hora de Ciudad de México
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

export interface HeroSpecialtyToken {
  label: string;
  style: 'sans' | 'serif';
}

export interface HeroSpecialtyRow {
  id: string;
  direction: 'left' | 'right';
  durationSec: number;
  opacity: number;
  tokens: HeroSpecialtyToken[];
}

export const HERO_SPECIALTY_ROWS: HeroSpecialtyRow[] = [
  {
    id: 'row-1',
    direction: 'left',
    durationSec: 74,
    opacity: 0.06,
    tokens: [
      { label: 'Ginecología', style: 'serif' },
      { label: 'Pediatría', style: 'sans' },
      { label: 'Dermatología', style: 'serif' },
      { label: 'Cardiología', style: 'sans' },
      { label: 'Odontología', style: 'serif' },
      { label: 'Neurología', style: 'sans' },
    ],
  },
  {
    id: 'row-2',
    direction: 'right',
    durationSec: 86,
    opacity: 0.075,
    tokens: [
      { label: 'Oftalmología', style: 'sans' },
      { label: 'Ortodoncia', style: 'serif' },
      { label: 'Nutrición', style: 'sans' },
      { label: 'Psicología', style: 'serif' },
      { label: 'Traumatología', style: 'sans' },
      { label: 'Urología', style: 'serif' },
    ],
  },
  {
    id: 'row-3',
    direction: 'left',
    durationSec: 68,
    opacity: 0.055,
    tokens: [
      { label: 'Endocrinología', style: 'serif' },
      { label: 'Medicina interna', style: 'sans' },
      { label: 'Cirugía plástica', style: 'serif' },
      { label: 'Gastroenterología', style: 'sans' },
      { label: 'Fisioterapia', style: 'serif' },
      { label: 'Oncología', style: 'sans' },
    ],
  },
  {
    id: 'row-4',
    direction: 'right',
    durationSec: 82,
    opacity: 0.07,
    tokens: [
      { label: 'Otorrinolaringología', style: 'sans' },
      { label: 'Medicina estética', style: 'serif' },
      { label: 'Neumología', style: 'sans' },
      { label: 'Reumatología', style: 'serif' },
      { label: 'Dermatología', style: 'sans' },
      { label: 'Cardiología', style: 'serif' },
    ],
  },
];

export const INCLUDED_ITEMS = [
  {
    num: '01',
    title: 'Manejo de redes',
    description: 'Planeación, producción y publicación según tu especialidad.',
  },
  {
    num: '02',
    title: 'Hasta 12 piezas al mes',
    description: 'Reels, diseño y fotografía.',
  },
  {
    num: '03',
    title: 'Producción audiovisual',
    description: 'Sesión de 2 h 30 cada 45 días.',
  },
  {
    num: '04',
    title: 'Pauta segmentada',
    description: 'Por zona, edad e intereses.',
  },
  {
    num: '05',
    title: 'Reporte mensual',
    description: 'Resultados contra la meta acordada.',
  },
] as const;

export const HOW_WE_WORK_STEPS = [
  '1. Acordamos metas por escrito.',
  '2. Producimos y publicamos.',
  '3. Medimos y ajustamos cada mes.',
] as const;

export const INCLUDED_NO_COST_ITEMS = [
  {
    title: 'Dos entrevistas en el podcast de Tuespacio',
    description: 'Enero y febrero–marzo, difundidas en Facebook y TikTok.',
  },
  {
    title: 'Tus reels también en nuestras redes',
    description: '148 mil seguidores en TikTok y 132 mil en Facebook.',
  },
] as const;

export const SEASON_MILESTONES = [
  {
    month: 'Diciembre',
    description: 'Aparta tu lugar.',
  },
  {
    month: 'Enero',
    description: 'Inicio de publicaciones.',
  },
  {
    month: 'Marzo',
    description: 'Cierre y reporte final.',
  },
] as const;
