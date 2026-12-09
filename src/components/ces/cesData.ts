import { useEffect, useState } from 'react';
import type React from 'react';

// Constantes editables de cupos (cámbialas aquí para actualizar toda la página)
export const CES_OCCUPIED = 5;
export const CES_TOTAL = 12;

export const TOTAL_SLOTS = CES_TOTAL;
export const OCCUPIED_SLOTS = CES_OCCUPIED;
export const REMAINING_SLOTS = CES_TOTAL - CES_OCCUPIED;
export const PROGRESS_PERCENT = Math.round((CES_OCCUPIED / CES_TOTAL) * 100);

export const CES_WHATSAPP_NUMBER = '529932081074';
export const CES_WHATSAPP_URL =
  `https://wa.me/${CES_WHATSAPP_NUMBER}?text=` +
  encodeURIComponent('Hola, quiero información de la Campaña CES');

export const MOTION_SPRING = {
  type: 'spring' as const,
  stiffness: 290,
  damping: 24,
};

export const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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

export function useInViewport(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = '120px'
): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { rootMargin, threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return inView;
}

export type HeroSpecialtyVariant = 'sans-bold' | 'serif-italic' | 'outline';

export interface HeroSpecialtyToken {
  label: string;
  variant: HeroSpecialtyVariant;
}

export interface HeroSpecialtyRow {
  id: string;
  direction: 'left' | 'right';
  durationDesktopSec: number;
  durationMobileSec: number;
  opacity: number;
  tokens: HeroSpecialtyToken[];
}

// 6 filas densas de borde a borde, opacidad 0.14–0.22, velocidad visible 35–55 s
export const HERO_SPECIALTY_ROWS: HeroSpecialtyRow[] = [
  {
    id: 'row-1',
    direction: 'left',
    durationDesktopSec: 42,
    durationMobileSec: 54,
    opacity: 0.15,
    tokens: [
      { label: 'Ginecología', variant: 'serif-italic' },
      { label: 'Pediatría', variant: 'outline' },
      { label: 'Dermatología', variant: 'sans-bold' },
      { label: 'Cardiología', variant: 'serif-italic' },
      { label: 'Odontología', variant: 'outline' },
      { label: 'Neurología', variant: 'sans-bold' },
      { label: 'Oftalmología', variant: 'serif-italic' },
      { label: 'Ortodoncia', variant: 'outline' },
    ],
  },
  {
    id: 'row-2',
    direction: 'right',
    durationDesktopSec: 48,
    durationMobileSec: 60,
    opacity: 0.19,
    tokens: [
      { label: 'Oftalmología', variant: 'sans-bold' },
      { label: 'Ortodoncia', variant: 'serif-italic' },
      { label: 'Nutrición', variant: 'outline' },
      { label: 'Psicología', variant: 'sans-bold' },
      { label: 'Traumatología', variant: 'serif-italic' },
      { label: 'Urología', variant: 'outline' },
      { label: 'Endocrinología', variant: 'sans-bold' },
      { label: 'Fisioterapia', variant: 'serif-italic' },
    ],
  },
  {
    id: 'row-3',
    direction: 'left',
    durationDesktopSec: 36,
    durationMobileSec: 48,
    opacity: 0.22,
    tokens: [
      { label: 'Endocrinología', variant: 'outline' },
      { label: 'Medicina interna', variant: 'sans-bold' },
      { label: 'Cirugía plástica', variant: 'serif-italic' },
      { label: 'Gastroenterología', variant: 'outline' },
      { label: 'Fisioterapia', variant: 'sans-bold' },
      { label: 'Oncología', variant: 'serif-italic' },
      { label: 'Dermatología', variant: 'outline' },
      { label: 'Cardiología', variant: 'sans-bold' },
    ],
  },
  {
    id: 'row-4',
    direction: 'right',
    durationDesktopSec: 52,
    durationMobileSec: 64,
    opacity: 0.16,
    tokens: [
      { label: 'Otorrinolaringología', variant: 'serif-italic' },
      { label: 'Medicina estética', variant: 'outline' },
      { label: 'Neumología', variant: 'sans-bold' },
      { label: 'Reumatología', variant: 'serif-italic' },
      { label: 'Dermatología', variant: 'outline' },
      { label: 'Cardiología', variant: 'sans-bold' },
      { label: 'Ginecología', variant: 'serif-italic' },
      { label: 'Pediatría', variant: 'outline' },
    ],
  },
  {
    id: 'row-5',
    direction: 'left',
    durationDesktopSec: 40,
    durationMobileSec: 52,
    opacity: 0.20,
    tokens: [
      { label: 'Pediatría', variant: 'sans-bold' },
      { label: 'Ginecología', variant: 'outline' },
      { label: 'Oftalmología', variant: 'serif-italic' },
      { label: 'Odontología', variant: 'sans-bold' },
      { label: 'Psicología', variant: 'outline' },
      { label: 'Nutrición', variant: 'serif-italic' },
      { label: 'Traumatología', variant: 'sans-bold' },
      { label: 'Urología', variant: 'outline' },
    ],
  },
  {
    id: 'row-6',
    direction: 'right',
    durationDesktopSec: 55,
    durationMobileSec: 68,
    opacity: 0.14,
    tokens: [
      { label: 'Neurología', variant: 'outline' },
      { label: 'Cirugía plástica', variant: 'sans-bold' },
      { label: 'Medicina estética', variant: 'serif-italic' },
      { label: 'Oncología', variant: 'outline' },
      { label: 'Gastroenterología', variant: 'sans-bold' },
      { label: 'Neumología', variant: 'serif-italic' },
      { label: 'Reumatología', variant: 'outline' },
      { label: 'Medicina interna', variant: 'sans-bold' },
    ],
  },
];

export type IncludedSceneId = 'social' | 'pieces' | 'audiovisual' | 'targeting' | 'report';

export interface IncludedAccordionItem {
  id: IncludedSceneId;
  num: string;
  titlePrefix: string;
  titleAccent: string;
  titleSuffix?: string;
  description: string;
}

export const INCLUDED_ITEMS: IncludedAccordionItem[] = [
  {
    id: 'social',
    num: '01',
    titlePrefix: 'Manejo de ',
    titleAccent: 'redes',
    description: 'Planeación, producción y publicación según tu especialidad.',
  },
  {
    id: 'pieces',
    num: '02',
    titlePrefix: 'Hasta 12 ',
    titleAccent: 'piezas',
    titleSuffix: ' al mes',
    description: 'Reels, diseño y fotografía.',
  },
  {
    id: 'audiovisual',
    num: '03',
    titlePrefix: 'Producción ',
    titleAccent: 'audiovisual',
    description: 'Sesión de 2 h 30 cada 45 días.',
  },
  {
    id: 'targeting',
    num: '04',
    titlePrefix: 'Pauta ',
    titleAccent: 'segmentada',
    description: 'Por zona, edad e intereses.',
  },
  {
    id: 'report',
    num: '05',
    titlePrefix: 'Reporte ',
    titleAccent: 'mensual',
    description: 'Resultados contra la meta acordada.',
  },
];

// Mapa real de Tabasco (viewBox 0 0 600 291)
export const TABASCO_SVG_PATH =
  'M316 10L329 44L352 60L367 74L370 89L385 113L403 130L423 146L449 152L477 151L477 133L499 122L526 128L538 139L556 151L590 160L590 206L588 279L511 281L512 258L488 244L469 240L474 220L460 191L447 179L438 161L416 165L402 156L383 170L366 172L366 190L338 205L295 237L263 260L252 247L239 231L225 226L215 206L209 190L222 166L201 162L186 147L166 145L152 151L151 187L135 215L124 240L102 262L91 251L90 225L69 194L49 187L38 172L20 162L20 140L14 113L14 99L33 87L57 89L81 82L92 71L109 73L124 56L144 55L184 50L186 64L206 59L208 52L249 46L273 20L295 16Z';

export interface TabascoCityPoint {
  name: string;
  x: number;
  y: number;
  tier: 0 | 1 | 2; // 0 = Zona, 1 = Edad, 2 = Intereses
  primary?: boolean;
}

// Coordenadas exactas en el orden solicitado
export const TABASCO_CITIES: TabascoCityPoint[] = [
  { name: 'Villahermosa', x: 231, y: 138, tier: 0, primary: true },
  { name: 'Cárdenas', x: 150, y: 136, tier: 0 },
  { name: 'Huimanguillo', x: 146, y: 169, tier: 0 },
  { name: 'Jalpa', x: 207, y: 101, tier: 0 },
  { name: 'Comalcalco', x: 177, y: 85, tier: 1 },
  { name: 'Paraíso', x: 179, y: 58, tier: 1 },
  { name: 'Cunduacán', x: 187, y: 122, tier: 1 },
  { name: 'Macuspana', x: 292, y: 182, tier: 1 },
  { name: 'Teapa', x: 227, y: 223, tier: 2 },
  { name: 'Frontera', x: 282, y: 33, tier: 2 },
  { name: 'Emiliano Zapata', x: 445, y: 186, tier: 2 },
  { name: 'Tenosique', x: 509, y: 239, tier: 2 },
];

export interface CesPodcastExample {
  label: string;
  url: string;
  cover?: string;
}

// Arreglo editable: agrega más entrevistas pegando { label, url, cover }
export const CES_PODCAST_EXAMPLES: CesPodcastExample[] = [
  {
    label: 'Entrevista con especialista · Oftalmología',
    url: 'https://www.facebook.com/watch/?v=3663545367232018',
    cover: '/assets/aistudio/image_2dc359ab.png',
  },
  {
    label: 'Entrevista con especialista · Salud sexual',
    url: 'https://www.facebook.com/watch/?v=1152131812806988',
    cover: '/assets/aistudio/image_fe930a42.png',
  },
];

export const CES_PODCAST_ALL_URL = 'https://www.facebook.com/tuespaciogc/videos';

// 2 filas de portadas y fotos reales del podcast existentes en el proyecto para la marquesina de fondo
export const PODCAST_WALL_ROWS: {
  id: string;
  direction: 'left' | 'right';
  durationDesktopSec: number;
  durationMobileSec: number;
  images: string[];
}[] = [
  {
    id: 'pod-wall-1',
    direction: 'left',
    durationDesktopSec: 54,
    durationMobileSec: 78,
    images: [
      '/assets/podcast-covers/ep-viral-pamela.jpg',
      '/assets/podcast-covers/ep-juan-manuel-vane.jpg',
      '/assets/podcast-covers/ep-vibras-dance.jpg',
      '/assets/podcast-covers/ep-remambaramba.jpg',
      '/assets/aistudio/image_2dc359ab.png',
    ],
  },
  {
    id: 'pod-wall-2',
    direction: 'right',
    durationDesktopSec: 60,
    durationMobileSec: 84,
    images: [
      '/assets/podcast-covers/ep-mani-entrevista.jpg',
      '/assets/podcast-covers/ep-mani-adelanto.jpg',
      '/assets/podcast-covers/ep-asi-iniciaron.jpg',
      '/assets/podcast-covers/ep-comunidad.jpg',
      '/assets/aistudio/image_fe930a42.png',
    ],
  },
];

export type SocialPlatformId = 'facebook' | 'instagram' | 'tiktok' | 'youtube';

export const TUESPACIO_SOCIAL_LINKS: {
  id: SocialPlatformId;
  label: string;
  url: string;
}[] = [
  {
    id: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/tuespaciogc',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/tuespaciomedios_',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    url: 'https://www.tiktok.com/@tuespaci0',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    url: 'https://www.youtube.com/@tuespac1o',
  },
];
