export const TOP3_LOGO_URL =
  'https://images.squarespace-cdn.com/content/690b34489cd98e102178a401/619f32e2-e163-4197-a75c-ddb7211acf57/top3-logo-transparente.png?format=1000w';

export const TOP3_YOUTUBE_EMBED = 'https://www.youtube-nocookie.com/embed/SG7VQUMH0ds?rel=0';
export const TOP3_YOUTUBE_CHANNEL = 'https://www.youtube.com/@tuespac1o/videos';
export const TOP3_YOUTUBE_HOME = 'https://www.youtube.com/@tuespac1o';

// Official unaltered YouTube preview cover for Capítulo 7 (SG7VQUMH0ds)
export const TOP3_CAP7_POSTER = 'https://i.ytimg.com/vi/SG7VQUMH0ds/maxresdefault.jpg';
export const TOP3_CAP7_POSTER_FALLBACK = 'https://i.ytimg.com/vi/SG7VQUMH0ds/hqdefault.jpg';

export const TOP3_CREDITS = {
  writer: {
    name: 'Saúl de la Cruz',
    role: 'Director de Tuespacio',
    url: 'https://www.instagram.com/saulitodlcg/',
  },
  producers: [
    { name: 'Peregrino Films', url: 'https://www.instagram.com/peregrinofilms.pa/' },
    { name: 'Timelapse Agencia', url: 'https://www.instagram.com/timelapse.agencia/' },
  ],
  directors: [
    {
      name: 'Jorge Paz',
      role: 'Cineasta y director de Timelapse',
      url: 'https://www.instagram.com/jorgelpazmx/',
    },
    {
      name: 'Saúl de la Cruz',
      role: 'Director de Tuespacio',
      url: 'https://www.instagram.com/saulitodlcg/',
    },
  ],
} as const;

export type SedeStatus = 'pub' | 'now' | 'next' | 'tbd';

export interface Top3Sede {
  num: number;
  name: string;
  dates: string;
  status: SedeStatus;
  chapterIndex?: number;
  scheduleNote?: string;
}

export const TOP3_SEDES: Top3Sede[] = [
  { num: 1, name: 'Toro Bravo', dates: '21–23 ago', status: 'pub', chapterIndex: 0 },
  { num: 2, name: 'Wings Búnker', dates: '26–31 ago', status: 'pub', chapterIndex: 1 },
  { num: 3, name: 'Milagrito', dates: '1–8 sep', status: 'pub', chapterIndex: 2 },
  { num: 4, name: 'Flip Out', dates: '9–15 sep', status: 'pub', chapterIndex: 3 },
  { num: 5, name: 'La Ruca', dates: '15–24 sep', status: 'pub', chapterIndex: 4 },
  { num: 6, name: 'Di Bari Pizzería', dates: '30 sep – 4 oct', status: 'pub', chapterIndex: 5 },
  { num: 7, name: "Jhonny's Pizza House", dates: '7–10 oct', status: 'pub', chapterIndex: 6 },
  { num: 8, name: 'La Popular', dates: '14–20 oct', status: 'pub', chapterIndex: 7 },
  { num: 9, name: 'Miches San Pedro', dates: '21–23 oct', status: 'pub', chapterIndex: 8 },
  { num: 10, name: 'Café La Cabaña', dates: '27 oct – 4 nov', status: 'pub', chapterIndex: 9 },
  { num: 11, name: 'Marulio', dates: '26–29 nov', status: 'pub', chapterIndex: 10 },
  {
    num: 12,
    name: 'Leo Restaurante',
    dates: '30 nov – 3 dic',
    status: 'now',
    scheduleNote: 'Retos del día 1 al 3 · capítulo completo el jue 3 dic',
  },
  {
    num: 13,
    name: 'La Tina Cantina',
    dates: '4–7 dic',
    status: 'next',
    scheduleNote: 'Retos del día 1 al 3 · capítulo completo el lun 7 dic',
  },
  {
    num: 14,
    name: 'Nueve37',
    dates: '8–11 dic',
    status: 'next',
    scheduleNote: 'Retos del día 1 al 3 · capítulo completo el vie 11 dic',
  },
  {
    num: 15,
    name: 'Sensei Sushi Bar',
    dates: '12–15 dic',
    status: 'next',
    scheduleNote: 'Retos del día 1 al 3 · capítulo completo el mar 15 dic',
  },
  {
    num: 16,
    name: 'GO Restaurantes',
    dates: 'Por confirmar',
    status: 'tbd',
    scheduleNote: 'Se anunciará pronto',
  },
  {
    num: 17,
    name: 'Asociación Ganadera de Centro',
    dates: 'Por confirmar',
    status: 'tbd',
    scheduleNote: 'Se anunciará pronto',
  },
];

export interface Top3Chapter {
  num: string;
  name: string;
  dates: string;
  description: string;
  cast: string[];
  challenges: string[];
  tiktokViews: string;
  tiktokPercent: number;
  isTopTikTok?: boolean;
  facebookViews: string;
  youtubeViews: string;
  topClipTitle: string;
  topClipViews: string;
  facebookEpisodeUrl?: string;
  thumbnailUrl?: string;
}

export const TOP3_CHAPTERS: Top3Chapter[] = [
  {
    num: '01',
    name: 'Toro Bravo',
    dates: '21–23 ago',
    description:
      'El estreno de la temporada. La llegada de los equipos fue lo más visto, y en Facebook el capítulo rindió todavía más que en TikTok.',
    cast: ['Carolina Orrico', 'Astrid Manzano', 'Jaki Pérez'],
    challenges: ['Memorama del menú', 'Cortes a ciegas', 'Bebidas a ciegas'],
    tiktokViews: '34 mil',
    tiktokPercent: 15.5,
    facebookViews: '44 mil',
    youtubeViews: '410',
    topClipTitle: 'Llegamos a la primera sede en Toro Bravo',
    topClipViews: '13.3 mil vistas',
  },
  {
    num: '02',
    name: 'Wings Búnker',
    dates: '26–31 ago',
    description:
      'Alitas, boneless y una invitada que se robó la sede: Ilsa Zardoni, embajadora de Cunduacán 2026. Dos clips pasaron de 30 mil vistas.',
    cast: ['Carolina Orrico', 'Chucho Flores', 'Juan Arroniz', 'Invitada: Ilsa Zardoni'],
    challenges: ['Duelo de bebidas', 'Mímica con Ilsa', 'Ruleta de salsas'],
    tiktokViews: '89 mil',
    tiktokPercent: 40.6,
    facebookViews: '21 mil',
    youtubeViews: '118',
    topClipTitle: 'Capítulo 2: la capital de las alitas',
    topClipViews: '40.3 mil vistas',
    thumbnailUrl: '/assets/pdf-media/foto-02-wings.jpg',
  },
  {
    num: '03',
    name: 'Milagrito',
    dates: '1–8 sep',
    description:
      'La rivalidad entre La Remambaramba y Pelo Fino encendió la sede y le dio a Milagrito los clips más comentados de la primera mitad.',
    cast: ['Spidermanchoco', 'La Remambaramba', 'Pelo Fino'],
    challenges: ['Adivina el milagroso', 'Abre botellas', 'Meseros con audífonos'],
    tiktokViews: '169 mil',
    tiktokPercent: 77.2,
    facebookViews: '100 mil',
    youtubeViews: '173',
    topClipTitle: '¿Hizo trampa Pelo Fino?',
    topClipViews: '43.7 mil vistas',
    facebookEpisodeUrl: 'https://www.facebook.com/share/v/19moTv8iUq/',
    thumbnailUrl: '/assets/pdf-media/top3-milagrito.jpg',
  },
  {
    num: '04',
    name: 'Flip Out',
    dates: '9–15 sep',
    description:
      'Trampolines, goles y los refuerzos más pequeños de la temporada. Gusito Romina sostuvo al equipo Zoque.',
    cast: ['Carolina Orrico', 'Gusito Romina', 'Refuerzos especiales'],
    challenges: ['Gol de campeón', 'Carrera de obstáculos', 'El pañuelo más veloz'],
    tiktokViews: '20 mil',
    tiktokPercent: 9.1,
    facebookViews: '10 mil',
    youtubeViews: '201',
    topClipTitle: 'El equipo Zoque con Gusito Romina',
    topClipViews: '9.1 mil vistas',
    facebookEpisodeUrl: 'https://www.facebook.com/share/v/1FEnvUKqu9/',
    thumbnailUrl: '/assets/pdf-media/top3-flipout.jpg',
  },
  {
    num: '05',
    name: 'La Ruca',
    dates: '15–24 sep',
    description:
      'Karaoke, micheladas de mil sabores y pedidos sin hablar en Jalpa de Méndez. El talento de Gusito Romina fue lo más visto.',
    cast: ['Spidermanchoco', 'Astrid Explora', 'Gusito Romina'],
    challenges: ['El micrófono no espera', 'Paladar shishero', 'Pedido en silencio'],
    tiktokViews: '43 mil',
    tiktokPercent: 19.6,
    facebookViews: '20 mil',
    youtubeViews: '150',
    topClipTitle: 'Vaya talento de Gusito Romina',
    topClipViews: '11.4 mil vistas',
    thumbnailUrl: '/assets/pdf-media/foto-05-laruca.jpg',
  },
  {
    num: '06',
    name: 'Di Bari Pizzería',
    dates: '30 sep – 4 oct',
    description:
      'Pizzas a ciegas, Pupo como juez y el porrón de sangría. El 8 de 8 de Jaki Pérez abrió la polémica de la sede.',
    cast: ['Carolina Orrico', 'Astrid Explora', 'Jaki Pérez'],
    challenges: ['Rompecabezas de pizzas', 'Mini pizza para Pupo', 'El porrón'],
    tiktokViews: '24 mil',
    tiktokPercent: 11.0,
    facebookViews: '7.5 mil',
    youtubeViews: '189',
    topClipTitle: 'La primera pizzería de Tabasco',
    topClipViews: '6.7 mil vistas',
  },
  {
    num: '07',
    name: "Jhonny's Pizza House",
    dates: '7–10 oct',
    description:
      'Un rally, comerciales contra el reloj y un juego de sospechas. El comercial de La Remambaramba le dio a la sede su gran arranque.',
    cast: ['Aerocultura', 'La Remambaramba', 'Juan Arroniz'],
    challenges: ['Rally en la pizzería', 'Comercial en 10 minutos', 'El pueblo duerme'],
    tiktokViews: '71 mil',
    tiktokPercent: 32.4,
    facebookViews: '8.5 mil',
    youtubeViews: '41',
    topClipTitle: '¿Podrá La Remambaramba crear un comercial en 10 min?',
    topClipViews: '32.3 mil vistas',
    thumbnailUrl: 'https://i.ytimg.com/vi/SG7VQUMH0ds/maxresdefault.jpg',
  },
  {
    num: '08',
    name: 'La Popular',
    dates: '14–20 oct',
    description:
      'La segunda sede más vista de la temporada en TikTok. El corrido del pozol de Gusito Romina y las respuestas de Pelo Fino se volvieron virales.',
    cast: ['Inundeishon', 'Chucho Flores', 'Gusito Romina', 'Pelo Fino'],
    challenges: ['Adivina la canción', 'Preguntas de cultura general', 'El trend'],
    tiktokViews: '215 mil',
    tiktokPercent: 98.2,
    facebookViews: '16.5 mil',
    youtubeViews: 'Pronto',
    topClipTitle: 'El famoso corrido del pozol',
    topClipViews: '77 mil vistas',
  },
  {
    num: '09',
    name: 'Miches San Pedro',
    dates: '21–23 oct',
    description:
      'Micheladas en Cárdenas y un duelo por el título del influencer más inteligente. La sede con más vistas en TikTok hasta hoy.',
    cast: ['Héctor Pestaña', 'Madeleine Palacios', 'Gusito Romina'],
    challenges: ['La anatomía del drink', 'Duelo de preguntas', 'Cinco de diecisiete'],
    tiktokViews: '219 mil',
    tiktokPercent: 100,
    isTopTikTok: true,
    facebookViews: '18 mil',
    youtubeViews: 'Pronto',
    topClipTitle: 'El punto para el más inteligente',
    topClipViews: '38 mil vistas',
    thumbnailUrl: '/assets/pdf-media/diseno-05-miches.jpg',
  },
  {
    num: '10',
    name: 'Café La Cabaña',
    dates: '27 oct – 4 nov',
    description:
      'Café, adivinanzas y comerciales con tema: en pareja, entre amigos y en familia. Adivinar la bebida del rival fue lo más visto.',
    cast: ['Carolina Orrico', 'Chucho Flores', 'Gusito Romina'],
    challenges: ['Adivina la bebida de tu rival', 'Desempate', 'Comercial exprés'],
    tiktokViews: '39 mil',
    tiktokPercent: 17.8,
    facebookViews: '9 mil',
    youtubeViews: 'Pronto',
    topClipTitle: 'Adivina la bebida de tu rival',
    topClipViews: '18 mil vistas',
  },
  {
    num: '11',
    name: 'Marulio',
    dates: '26–29 nov',
    description:
      'La mejor cecina de la Chontalpa: adivinar sus ingredientes a ciegas y la primera ronda para encontrar al rival más débil y al más inteligente.',
    cast: ['Madeleine Palacios', 'La Chanchis Gallegos', 'ChamoyConGlitter'],
    challenges: ['Ingredientes de la cecina', 'El rival más débil'],
    tiktokViews: '43 mil',
    tiktokPercent: 19.6,
    facebookViews: 'En curso',
    youtubeViews: 'Pronto',
    topClipTitle: 'Ya encontramos al rival más débil',
    topClipViews: '18 mil vistas',
    thumbnailUrl: '/assets/pdf-media/diseno-06-marulio.jpg',
  },
];

export const TOP3_HOW_IT_WORKS = [
  'Cada sede tiene 3 retos, y cada reto sale en 3 partes.',
  'Un reto por día: las tres partes a las 11 am, 5 pm y 7 pm.',
  'Al cuarto día sale el capítulo completo en Facebook y YouTube.',
  'Cada equipo manda a un representante por sede, y en cada reto se juega un punto.',
];

// Strictly Matte Red, White, and Neutral Graphite — zero yellow/orange
export const TOP3_TEAMS = [
  {
    name: 'Olmeca',
    accent: '#E11D2E',
    tagline: 'Los pioneros: experiencia, liderazgo y originalidad.',
    members: ['Carolina Orrico', 'Spidermanchoco', 'Inundeishon', 'Aerocultura'],
  },
  {
    name: "Yokot'an",
    accent: '#FFFFFF',
    tagline: 'Los herederos del río: adaptación, comunicación y trabajo en equipo.',
    members: ['La Remambaramba', 'Astrid Explora', 'Chucho Flores'],
  },
  {
    name: 'Zoque',
    accent: '#71717A',
    tagline: 'La nueva generación que mantiene viva la historia.',
    members: ['Jaki Pérez', 'Juan Arroniz', 'Pelo Fino', 'Gusito Romina'],
  },
];
