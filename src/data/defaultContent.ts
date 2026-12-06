import { ProjectItem, ServiceItem, SiteConfig, TestimonialItem } from '../types';

export const BRAND_LOGO_PATH = '/assets/tuespacio-logo-crisp.png';

export const OFFICIAL_LINKS = {
  facebook: 'https://www.facebook.com/tuespaciogc',
  instagram: 'https://www.instagram.com/tuespaciomedios_',
  tiktok: 'https://www.tiktok.com/@tuespaci0',
  youtube: 'https://www.youtube.com/@tuespacio',
  whatsappBase: 'https://wa.me/529932081074',
} as const;

export const EDITORIAL_IMAGES = {
  heroStudio: 'https://i.ytimg.com/vi/SG7VQUMH0ds/maxresdefault.jpg',
  portfolioSushi: '/src/assets/images/foto_05_laruca_hd_1796545543789.jpg',
  portfolioPizza: '/src/assets/images/foto_01_tizon_hd_1796545541189.jpg',
  portfolioGrill: '/src/assets/images/foto_02_wings_hd_1796545542323.jpg',
  testimonialVertical: '/assets/pdf-media/reel-07-tizon.jpg',
  testimonialHorizontal: '/assets/pdf-media/top3-milagrito.jpg',
} as const;

export interface ClientLogoItem {
  name: string;
  logoUrl: string;
}

// 44 Real Client Logos from Agencia Tuespacio (2024–2026)
export const CLIENT_LOGOS_ROW_1: ClientLogoItem[] = [
  { name: 'Karukay Sushi', logoUrl: '/assets/client-logos/karukay-sushi.png' },
  { name: 'Comercial Busfal', logoUrl: '/assets/client-logos/comercial-busfal.png' },
  { name: 'Toro Bravo', logoUrl: '/assets/client-logos/toro-bravo.png' },
  { name: 'Di Bari Pizzería', logoUrl: '/assets/client-logos/di-bari.png' },
  { name: 'Wings Búnker', logoUrl: '/assets/client-logos/wings-bunker.png' },
  { name: 'La Ruca', logoUrl: '/assets/client-logos/la-ruca.png' },
  { name: 'Nueve 37', logoUrl: '/assets/client-logos/nueve-37.png' },
  { name: 'Marulio', logoUrl: '/assets/client-logos/marulio.png' },
  { name: 'Flor de Tabasco', logoUrl: '/assets/client-logos/flor-de-tabasco.png' },
  { name: 'La Popular', logoUrl: '/assets/client-logos/la-popular.png' },
  { name: 'Milagrito', logoUrl: '/assets/client-logos/milagrito.png' },
  { name: 'Flip Out', logoUrl: '/assets/client-logos/flip-out.png' },
  { name: 'Miches San Pedro', logoUrl: '/assets/client-logos/miches-san-pedro.png' },
  { name: "Jhonny's Pizza", logoUrl: '/assets/client-logos/jhonnys-pizza.png' },
  { name: 'La Tina Cantina', logoUrl: '/assets/client-logos/la-tina-cantina.png' },
  { name: 'GO Restaurantes', logoUrl: '/assets/client-logos/go-restaurantes.png' },
  { name: 'Café La Cabaña', logoUrl: '/assets/client-logos/cafe-la-cabana.png' },
  { name: 'ARLAX', logoUrl: '/assets/client-logos/arlax.png' },
  { name: 'Atakear!', logoUrl: '/assets/client-logos/atakear.png' },
  { name: 'Tacos El Tizón', logoUrl: '/assets/client-logos/tacos-el-tizon.png' },
  { name: 'Globos Pink', logoUrl: '/assets/client-logos/globos-pink.png' },
  { name: 'La Regia', logoUrl: '/assets/client-logos/la-regia.png' },
];

export const CLIENT_LOGOS_ROW_2: ClientLogoItem[] = [
  { name: 'Café Caramelo', logoUrl: '/assets/client-logos/cafe-caramelo.png' },
  { name: 'Barbi Glam', logoUrl: '/assets/client-logos/barbi-glam.png' },
  { name: 'JP Equinoterapia', logoUrl: '/assets/client-logos/jp-equinoterapia.png' },
  { name: 'Quesquites', logoUrl: '/assets/client-logos/quesquites.png' },
  { name: 'Coffee Corner', logoUrl: '/assets/client-logos/coffee-corner.png' },
  { name: 'Memory Box', logoUrl: '/assets/client-logos/memory-box.png' },
  { name: 'Joyerías 3 de Mayo', logoUrl: '/assets/client-logos/joyerias-3-de-mayo.png' },
  { name: 'Allegra Espacios', logoUrl: '/assets/client-logos/allegra-espacios.png' },
  { name: 'Dr. Carlos de Dios', logoUrl: '/assets/client-logos/dr-de-dios.png' },
  { name: 'Mr. Smash', logoUrl: '/assets/client-logos/mr-smash.png' },
  { name: 'Elixir Catering', logoUrl: '/assets/client-logos/elixir-catering.png' },
  { name: 'Western Steak & Pizza', logoUrl: '/assets/client-logos/western-steak.png' },
  { name: 'Pakete Llenes', logoUrl: '/assets/client-logos/pakete-llenes.png' },
  { name: 'Iceman', logoUrl: '/assets/client-logos/iceman.png' },
  { name: 'Tabique Taquería', logoUrl: '/assets/client-logos/tabique-taqueria.png' },
  { name: 'Ditzy', logoUrl: '/assets/client-logos/ditzy.png' },
  { name: 'El Sabor de Jalpa', logoUrl: '/assets/client-logos/sabor-de-jalpa.png' },
  { name: 'Emporio Lácteos', logoUrl: '/assets/client-logos/emporio-lacteos.png' },
  { name: 'Amaranto Café', logoUrl: '/assets/client-logos/amaranto-cafe.png' },
  { name: 'Casa Agro', logoUrl: '/assets/client-logos/casa-agro.png' },
  { name: 'Emporium Hotel', logoUrl: '/assets/client-logos/emporium-hotel.png' },
  { name: 'Monster', logoUrl: '/assets/client-logos/monster.png' },
];

export interface PdfVisualItem {
  id: string;
  title: string;
  tag: string;
  imageUrl: string;
}

// Page 3 — Piezas de Diseño Gráfico (9 exact unaltered pieces)
export const PDF_GRAPHIC_DESIGN_ITEMS: PdfVisualItem[] = [
  {
    id: 'diseno-01',
    title: 'Arlax Servicios Integrales',
    tag: 'Industrial',
    imageUrl: '/assets/pdf-media/diseno-01-arlax.jpg',
  },
  {
    id: 'diseno-02',
    title: 'Tacos El Tizón',
    tag: 'Gastronomía',
    imageUrl: '/assets/pdf-media/diseno-02-tizon.jpg',
  },
  {
    id: 'diseno-03',
    title: 'Agromaquinaria Huimanguillo',
    tag: 'Agroindustria',
    imageUrl: '/assets/pdf-media/diseno-03-agro.jpg',
  },
  {
    id: 'diseno-04',
    title: 'Dr. Carlos de Dios',
    tag: 'Salud',
    imageUrl: '/assets/pdf-media/diseno-04-dr-carlos.jpg',
  },
  {
    id: 'diseno-05',
    title: 'Miches San Pedro',
    tag: 'Bebidas',
    imageUrl: '/assets/pdf-media/diseno-05-miches.jpg',
  },
  {
    id: 'diseno-06',
    title: 'Restaurante Marulio',
    tag: 'Restaurante',
    imageUrl: '/assets/pdf-media/diseno-06-marulio.jpg',
  },
  {
    id: 'diseno-07',
    title: 'Autotyre Busfal',
    tag: 'Automotriz',
    imageUrl: '/assets/pdf-media/diseno-07-autotyre.jpg',
  },
  {
    id: 'diseno-08',
    title: 'Joyería 3 de Mayo',
    tag: 'Joyería',
    imageUrl: '/assets/pdf-media/diseno-08-joyeria.jpg',
  },
  {
    id: 'diseno-09',
    title: 'Atakear · Cárdenas',
    tag: 'Gastronomía',
    imageUrl: '/assets/pdf-media/diseno-09-atakear.jpg',
  },
];

// Page 4 — Producción Fotográfica
export const PDF_PHOTOGRAPHY_ITEMS: PdfVisualItem[] = [
  {
    id: 'foto-01',
    title: 'Tacos El Tizón',
    tag: 'Alimentos',
    imageUrl: '/src/assets/images/foto_01_tizon_hd_1796545541189.jpg',
  },
  {
    id: 'foto-02',
    title: "Wing's Búnker",
    tag: 'Bebidas & Bar',
    imageUrl: '/src/assets/images/foto_02_wings_hd_1796545542323.jpg',
  },
  {
    id: 'foto-03',
    title: 'Restaurante Cielito Lindo',
    tag: 'Gastronomía',
    imageUrl: '/src/assets/images/foto_03_cielito_hd_1796545542962.jpg',
  },
  {
    id: 'foto-04',
    title: 'Quesería Emporio',
    tag: 'Producto',
    imageUrl: '/src/assets/images/foto_04_emporio_hd_1796545545387.jpg',
  },
  {
    id: 'foto-05',
    title: 'La Ruca',
    tag: 'Cocina Local',
    imageUrl: '/src/assets/images/foto_05_laruca_hd_1796545543789.jpg',
  },
  {
    id: 'foto-06',
    title: 'Carnicería Los Jarochos',
    tag: 'Parrilla',
    imageUrl: '/src/assets/images/foto_06_jarochos_hd_1796545545592.jpg',
  },
  {
    id: 'foto-07',
    title: 'Construye Mavs',
    tag: 'Arquitectura',
    imageUrl: '/src/assets/images/foto_07_mavs_hd_1796545612263.jpg',
  },
  {
    id: 'foto-08',
    title: 'Servihogar Cárdenas',
    tag: 'Interiorismo',
    imageUrl: '/src/assets/images/foto_08_servihogar_hd_1796545613094.jpg',
  },
  {
    id: 'foto-09',
    title: 'Catering Elixir',
    tag: 'Eventos',
    imageUrl: '/src/assets/images/foto_09_elixir_hd_1796545617414.jpg',
  },
];

export interface PdfReelItem {
  id: string;
  title: string;
  platform: 'Facebook' | 'TikTok';
  format: 'reel' | 'top3';
  url: string;
  imageUrl: string;
}

// Page 5 — Reels & Producciones Audiovisuales (9 EXACT real links + UNALTERED original link preview covers)
export const PDF_REELS_ITEMS: PdfReelItem[] = [
  {
    id: 'reel-01',
    title: 'Los amigos · Nutrición animal',
    platform: 'Facebook',
    format: 'reel',
    url: 'https://www.facebook.com/share/r/14tkT3yvCjW/',
    imageUrl: '/assets/pdf-media/reel-01-los-amigos.jpg',
  },
  {
    id: 'reel-02',
    title: 'Cielito Lindo Restaurante',
    platform: 'Facebook',
    format: 'reel',
    url: 'https://www.facebook.com/share/r/1GwbKoTkZY/',
    imageUrl: '/assets/pdf-media/reel-02-cielito.jpg',
  },
  {
    id: 'reel-03',
    title: 'Autotyre Busfal',
    platform: 'Facebook',
    format: 'reel',
    url: 'https://www.facebook.com/share/r/1F5yqN2wQv/',
    imageUrl: '/assets/pdf-media/reel-03-autotyre.jpg',
  },
  {
    id: 'top3-milagrito',
    title: 'Milagrito Bar',
    platform: 'Facebook',
    format: 'top3',
    url: 'https://www.facebook.com/share/v/19moTv8iUq/',
    imageUrl: '/assets/pdf-media/top3-milagrito.jpg',
  },
  {
    id: 'top3-flipout',
    title: 'Flip Out Villahermosa',
    platform: 'Facebook',
    format: 'top3',
    url: 'https://www.facebook.com/share/v/1FEnvUKqu9/',
    imageUrl: '/assets/pdf-media/top3-flipout.jpg',
  },
  {
    id: 'reel-06',
    title: 'Joyería 3 de Mayo',
    platform: 'Facebook',
    format: 'reel',
    url: 'https://www.facebook.com/share/r/14uqUDHyR5y/',
    imageUrl: '/assets/pdf-media/reel-06-joyeria.jpg',
  },
  {
    id: 'reel-07',
    title: 'Tacos El Tizón',
    platform: 'Facebook',
    format: 'reel',
    url: 'https://www.facebook.com/share/r/1Cxed1Jvvj/',
    imageUrl: '/assets/pdf-media/reel-07-tizon.jpg',
  },
  {
    id: 'reel-08',
    title: 'El Sabor de Jalpa',
    platform: 'TikTok',
    format: 'reel',
    url: 'https://vt.tiktok.com/ZSbKhUKGV/',
    imageUrl: '/assets/pdf-media/reel-08-jalpa.jpg',
  },
  {
    id: 'reel-09',
    title: 'Muebles Servihogar',
    platform: 'Facebook',
    format: 'reel',
    url: 'https://www.facebook.com/share/r/1GYTT28RVj/',
    imageUrl: '/assets/pdf-media/reel-09-servihogar.jpg',
  },
];

// Exact Essential Services (Pago único · Sin IVA) — Strict Black, White & Matte Red
export interface EssentialTier {
  label: string;
  price: number;
  priceText: string;
  note?: string;
}

export interface EssentialServiceBlock {
  id: string;
  title: string;
  subtitleItalic: string;
  bgColor: string;
  badgeNote: string;
  bullets?: string[];
  tiers: EssentialTier[];
  optionalAddon?: {
    label: string;
    price: number;
  };
}

export const ESSENTIAL_SERVICES_PDF: EssentialServiceBlock[] = [
  {
    id: 'ess-pauta',
    title: 'PAUTA PUBLICITARIA',
    subtitleItalic: 'Interacción y exposición de marca',
    bgColor: '#161618',
    badgeNote: 'PAGO ÚNICO · SIN IVA',
    bullets: [
      'Diseño y creación de pauta publicitaria',
      'Segmentación de público',
      'Campaña en Meta Ads y administrador',
      'Seguimiento y análisis',
    ],
    tiers: [
      {
        label: 'Campaña completa',
        price: 1500,
        priceText: '$1,500',
        note: 'No incluye presupuesto de pauta',
      },
    ],
  },
  {
    id: 'ess-fotografia',
    title: 'FOTOGRAFÍA PROFESIONAL',
    subtitleItalic: 'Renueva tu imagen y estilo visual',
    bgColor: '#E11D2E',
    badgeNote: 'PAGO ÚNICO · SIN IVA',
    tiers: [
      { label: '15 fotografías', price: 3750, priceText: '$3,750' },
      { label: '20 fotografías', price: 4500, priceText: '$4,500' },
      { label: '25 fotografías', price: 5000, priceText: '$5,000' },
      { label: '30 fotografías', price: 5500, priceText: '$5,500' },
    ],
  },
  {
    id: 'ess-video',
    title: 'VIDEO PUBLICITARIO',
    subtitleItalic: 'Promoción y difusión',
    bgColor: '#0B0B0D',
    badgeNote: 'PAGO ÚNICO',
    tiers: [
      {
        label: 'Página de Tuespacio',
        price: 2000,
        priceText: '$2,000',
        note: 'Visita a marca + video máx. 1:30 s + video interactivo (TikTok, IG, FB)',
      },
      {
        label: 'Creador de contenido',
        price: 1000,
        priceText: '$1,000',
        note: '+ precio de influencer · tarifas preferenciales',
      },
    ],
  },
  {
    id: 'ess-contenido',
    title: 'CREACIÓN DE CONTENIDO',
    subtitleItalic: 'Crea experiencia de tu marca',
    bgColor: '#9F1220',
    badgeNote: 'PAGO ÚNICO · SIN IVA',
    tiers: [
      { label: '2 reels / tiktok', price: 1500, priceText: '$1,500' },
      { label: '4 reels / tiktok', price: 2600, priceText: '$2,600' },
      { label: '6 reels / tiktok', price: 4000, priceText: '$4,000' },
      { label: '8 reels / tiktok', price: 5500, priceText: '$5,500' },
    ],
    optionalAddon: {
      label: 'Llamado de talento (opcional)',
      price: 700,
    },
  },
];

// Compact list for Contact Form chips
export const ADDITIONAL_SERVICES = [
  { id: 'add-pauta', title: 'Pauta Publicitaria', price: '$1,500' },
  { id: 'add-fotografia', title: 'Fotografía Profesional', price: 'Desde $3,750' },
  { id: 'add-video-pub', title: 'Video Publicitario', price: '$2,000' },
  { id: 'add-creadores', title: 'Creador de Contenido', price: '$1,000 + influencer' },
  { id: 'add-reels', title: 'Creación de Contenido (Reels)', price: 'Desde $1,500' },
];

export const CONTENT_PILLARS_TOP3 = [
  {
    title: 'Retos y Rondas',
    cadence: '3 × semana',
    format: '9:16',
    accent: '#E11D2E',
  },
  {
    title: 'Sabores Locales',
    cadence: '2 × semana',
    format: 'En sitio',
    accent: '#FFFFFF',
  },
  {
    title: 'Comunidad',
    cadence: '1 × semana',
    format: 'Documental',
    accent: '#9F1220',
  },
  {
    title: 'Detrás de Cámaras',
    cadence: '1 × semana',
    format: 'Rodaje',
    accent: '#52525B',
  },
];

export interface Top3CategoryRound {
  id: string;
  seriesName: string;
  seriesColor: string;
  category: string;
  promptQuestion: string;
  featuredPlaces: string[];
}

export const TOP3_ROUNDS: Top3CategoryRound[] = [
  {
    id: 'ronda-pizza',
    seriesName: 'Serie Roja',
    seriesColor: '#E11D2E',
    category: 'Pizzerías de Villahermosa',
    promptQuestion: '¿Horno artesanal o clásica para compartir?',
    featuredPlaces: ['Di Bari Pizzería', 'Nueve 37', "Jhonny's Pizza House"],
  },
  {
    id: 'ronda-alitas-parrilla',
    seriesName: 'Serie Negra',
    seriesColor: '#161618',
    category: 'Alitas, Bar & Parrilla',
    promptQuestion: '¿Dónde se arma mejor el fin de semana?',
    featuredPlaces: ['Milagrito Bar', "Wing's Búnker", 'Toro Bravo'],
  },
  {
    id: 'ronda-experiencias',
    seriesName: 'Serie Blanca',
    seriesColor: '#FFFFFF',
    category: 'Tacos, Sushi & Planes',
    promptQuestion: 'Clásicos locales y experiencias en Tabasco.',
    featuredPlaces: ['Flip Out Villahermosa', 'Karukay Sushi', 'Tacos El Tizón'],
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroTitle: 'Somos tuespacio.',
  heroSubtitle: 'Productora audiovisual y agencia de marketing en Tabasco.',
  heroCtaLabel: 'Cotizar',
  clientsMetricValue: '132 MIL',
  clientsMetricLabel: 'Facebook',
  yearsMetricValue: '147 MIL',
  yearsMetricLabel: 'TikTok',
  productionsMetricValue: '6 M',
  productionsMetricLabel: 'de likes',
  whatsappNumber: '+52 993 208 1074',
  contactEmail: 'tuespaciogc@gmail.com',
  location: 'Villahermosa, Tabasco',
  instagramHandle: '@tuespaciomedios_',
  seeded: false,
};

// Exact Packages ("TUAGENCIA · PAQUETES") — Editable via Admin CMS
export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'plan-tu-marketing',
    order: 1,
    title: 'BÁSICO',
    category: 'Estrategia',
    summary: 'Necesario para destacar',
    deliverables: [
      '9 publicaciones mensuales',
      '9 piezas de diseño gráfico profesional genéricas',
      'Posteo programado',
      '4 stories (historias 9:16)',
    ],
    timeline: '$1,000 · SEMANAL · SIN IVA',
    published: true,
  },
  {
    id: 'plan-tu-negocio',
    order: 2,
    title: 'IDEAL',
    category: 'Audiovisual',
    summary: 'Para marcas serias e ideal para ventas',
    deliverables: [
      '12 publicaciones mensuales',
      '1 sesión fotográfica y de video',
      '2 carruseles fotográficos',
      '4 videos reel creativos',
      '4 piezas de diseño',
      '2 post publicitario (pauta · no incluye presupuesto)',
      'Posteo programado · 8 stories (9:16)',
    ],
    timeline: '$3,500 · QUINCENAL · SIN IVA',
    published: true,
  },
  {
    id: 'plan-tu-empresa',
    order: 3,
    title: 'PLUS',
    category: 'Branding',
    summary: 'Solo empresas y corporativos',
    deliverables: [
      '14 publicaciones mensuales',
      '1 sesión fotográfica y de video',
      '4 carruseles fotográficos',
      '4 videos reel creativos',
      '4 piezas de diseño',
      '1 post publicitario (pauta · $400 de presupuesto)',
      'Modelo / talento · Posteo programado · 12 stories (9:16)',
    ],
    timeline: '$9,000 · MENSUAL · SIN IVA',
    published: true,
  },
];

// CMS-editable projects
export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-tizon',
    order: 1,
    clientName: 'Tacos El Tizón',
    industry: 'Gastronomía',
    category: 'Audiovisual',
    headlineMetric: 'Foto · Diseño · Reel Viral',
    summary: 'Producción visual completa en sitio, diseño gráfico y reel de alto alcance.',
    challenge: 'Elevar la percepción visual y atraer tráfico nocturno constante.',
    solution: 'Sesión fotográfica editorial, piezas gráficas y reels en barra.',
    imageUrl: '/src/assets/images/foto_01_tizon_hd_1796545541189.jpg',
    featured: true,
    published: true,
  },
  {
    id: 'proj-wings',
    order: 2,
    clientName: "Wing's Búnker",
    industry: 'Alitas & Bar',
    category: 'Audiovisual',
    headlineMetric: '+210 mil vistas locales',
    summary: 'Fotografía editorial de barra y producción mensual de contenido.',
    challenge: 'Destacar en fines de semana frente a la competencia local.',
    solution: 'Iluminación de producto en barra, reels cortos y pauta local.',
    imageUrl: '/src/assets/images/foto_02_wings_hd_1796545542323.jpg',
    featured: true,
    published: true,
  },
  {
    id: 'proj-marulio',
    order: 3,
    clientName: 'Restaurante Marulio',
    industry: 'Cocina de Autor',
    category: 'Branding',
    headlineMetric: 'Dirección visual integral',
    summary: 'Piezas de diseño gráfico editorial y presencia mensual consistente.',
    challenge: 'Reflejar la experiencia gastronómica en cada publicación.',
    solution: 'Sistema gráfico limpio con fotografía en locación y posteo programado.',
    imageUrl: '/assets/pdf-media/diseno-06-marulio.jpg',
    featured: true,
    published: true,
  },
  {
    id: 'proj-cielito',
    order: 4,
    clientName: 'Restaurante Cielito Lindo',
    industry: 'Restaurante',
    category: 'Estrategia',
    headlineMetric: 'Foto en sitio + Reel Facebook',
    summary: 'Cobertura gastronómica en mesa y cápsula con audiencia local.',
    challenge: 'Incrementar visitas familiares y reservas entre semana.',
    solution: 'Sesión de platillos insignia + video interactivo en comunidad.',
    imageUrl: '/src/assets/images/foto_03_cielito_hd_1796545542962.jpg',
    featured: false,
    published: true,
  },
  {
    id: 'proj-servihogar',
    order: 5,
    clientName: 'Muebles Servihogar',
    industry: 'Interiorismo',
    category: 'Digitalización',
    headlineMetric: 'Catálogo visual + Pauta Meta',
    summary: 'Fotografía de showroom y reel promocional directo a WhatsApp.',
    challenge: 'Mostrar la calidad real de mobiliario en redes sociales.',
    solution: 'Producción fotográfica en tienda y video corto orientado a ventas.',
    imageUrl: '/src/assets/images/foto_08_servihogar_hd_1796545613094.jpg',
    featured: false,
    published: true,
  },
  {
    id: 'proj-elixir',
    order: 6,
    clientName: 'Catering Elixir',
    industry: 'Eventos',
    category: 'Branding',
    headlineMetric: 'Fotografía editorial de eventos',
    summary: 'Captura de barras, montaje y experiencia para clientes corporativos.',
    challenge: 'Comunicar nivel premium para eventos privados y empresariales.',
    solution: 'Sesión fotográfica con estética cinematográfica y carruseles.',
    imageUrl: '/src/assets/images/foto_09_elixir_hd_1796545617414.jpg',
    featured: false,
    published: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-carlos-gastronomia',
    order: 1,
    clientName: 'Carlos Hernández',
    role: 'Socio Director',
    company: 'Grupo Gastronómico Tabasco',
    quote: 'Llenamos miércoles y jueves desde el primer trimestre con video en sitio y pauta.',
    outcomeMetric: '+138% reservas',
    videoUrl: 'story://carlos-vertical',
    posterUrl: '/src/assets/images/foto_05_laruca_hd_1796545543789.jpg',
    orientation: 'vertical',
    duration: '0:48',
    published: true,
  },
  {
    id: 'test-sofia-retail',
    order: 2,
    clientName: 'Sofía Castellanos',
    role: 'Fundadora',
    company: 'Comercio Local Villahermosa',
    quote: 'Entienden a la gente de aquí. El video interactivo trajo clientes desde la primera semana.',
    outcomeMetric: '3.4× mensajes',
    videoUrl: 'story://sofia-horizontal',
    posterUrl: '/assets/pdf-media/top3-milagrito.jpg',
    orientation: 'horizontal',
    duration: '1:15',
    published: true,
  },
  {
    id: 'test-rodrigo-grill',
    order: 3,
    clientName: 'Rodrigo Priego',
    role: 'Director Operativo',
    company: 'Parrilla & Cocina Tabasco',
    quote: 'Llegan puntuales, graban sin frenar cocina y entregan reels que sí venden.',
    outcomeMetric: '+64% alcance',
    videoUrl: 'story://rodrigo-vertical',
    posterUrl: '/src/assets/images/foto_06_jarochos_hd_1796545545592.jpg',
    orientation: 'vertical',
    duration: '0:52',
    published: true,
  },
];
