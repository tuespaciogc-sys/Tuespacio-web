export interface PodcastTimelineMilestone {
  id: string;
  date: string;
  year: string;
  title: string;
  description: string;
  highlight?: string;
}

export interface PodcastEpisodeItem {
  id: string;
  title: string;
  guest: string;
  summary: string;
  url: string;
  coverUrl: string;
  format: 'Video' | 'Publicación';
  metric?: string;
  isViral?: boolean;
}

export const PODCAST_STUDIO_PHOTOS = {
  hostPortrait: '/assets/aistudio/image_2dc359ab.png',
  studioMonitor: '/assets/aistudio/image_fe930a42.png',
} as const;

export const PODCAST_TIMELINE: PodcastTimelineMilestone[] = [
  {
    id: 'ms-2020',
    date: '23 de julio de 2020',
    year: '2020',
    title: 'Nace Gente Cool',
    description:
      'Arranca el podcast con conversaciones reales, talento local y entrevistas cercanas desde Tabasco.',
    highlight: 'Episodio 01',
  },
  {
    id: 'ms-2024-ene',
    date: 'Enero de 2024',
    year: '2024',
    title: 'Evolución a Tuespacio',
    description:
      'El proyecto cambia oficialmente su nombre a Tuespacio, consolidando su identidad editorial y audiovisual.',
    highlight: 'Nueva identidad',
  },
  {
    id: 'ms-2024-may',
    date: 'Mayo de 2024',
    year: '2024',
    title: '100 episodios al aire',
    description:
      'Se alcanza la marca de los primeros 100 episodios publicados con invitados, artistas, creadores y emprendedores.',
    highlight: '100 episodios',
  },
  {
    id: 'ms-2025-comunidad',
    date: '2025',
    year: '2025',
    title: 'Más de 100 mil seguidores',
    description:
      'Las plataformas de Facebook y TikTok superan los 100 mil seguidores orgánicos, consolidando una de las comunidades digitales más activas de la región.',
    highlight: '+100K en FB y TikTok',
  },
  {
    id: 'ms-2025-agencia',
    date: 'Marzo de 2025',
    year: '2025',
    title: 'Nace la agencia de marketing',
    description:
      'Toda la experiencia creando audiencias se convierte en Agencia Tuespacio: estrategia, contenido y crecimiento para marcas.',
    highlight: 'Tuagencia',
  },
  {
    id: 'ms-2026-productora',
    date: '2026',
    year: '2026',
    title: 'Productora de medios audiovisuales',
    description:
      'Tuespacio evoluciona a productora de medios audiovisuales con formato propio, realities como Top 3 y producción cinematográfica en sitio.',
    highlight: 'Tuproducción',
  },
];

// Episodio más viral — portada original sin alterar
export const PODCAST_VIRAL_EPISODE: PodcastEpisodeItem = {
  id: 'ep-viral-pamela',
  title: 'Pamela Castellanos · Embajadora de Tacotalpa',
  guest: 'Pamela Castellanos',
  summary:
    'Pamela Castellanos nos cuenta su anécdota como embajadora de Tacotalpa en la Feria Tabasco 2023. El clip más visto y compartido del podcast.',
  url: 'https://www.facebook.com/share/v/1EEXk46ipH/',
  coverUrl: '/assets/podcast-covers/ep-viral-pamela.jpg',
  format: 'Video',
  metric: '74K+ vistas · 3.8K reacciones',
  isViral: true,
};

// 7 episodios y publicaciones adicionales de Facebook — portadas originales sin alterar
export const PODCAST_EPISODES: PodcastEpisodeItem[] = [
  {
    id: 'ep-juan-manuel-vane',
    title: 'Juan Manuel y Vane',
    guest: 'Juan Manuel & Vane',
    summary:
      'La pareja más cool de Tabasco platica cómo se conocieron, el amor en los jóvenes, la familia y los aprendizajes de la vida en pareja.',
    url: 'https://www.facebook.com/share/v/1EY4aibxRP/',
    coverUrl: '/assets/podcast-covers/ep-juan-manuel-vane.jpg',
    format: 'Video',
    metric: '15K+ vistas · 477 reacciones',
  },
  {
    id: 'ep-vibras-dance',
    title: 'Vibras Dance Studio',
    guest: 'Directoras de Vibras Dance Studio',
    summary:
      'Regresamos al micrófono con las dos directoras detrás de Vibras Dance Studio, compartiendo la energía de liderar un estudio de baile en Tabasco.',
    url: 'https://www.facebook.com/share/v/18G6kpcRTk/',
    coverUrl: '/assets/podcast-covers/ep-vibras-dance.jpg',
    format: 'Video',
    metric: '4.7K+ vistas · 63 reacciones',
  },
  {
    id: 'ep-remambaramba',
    title: 'La Remambaramba',
    guest: 'La Remambaramba',
    summary:
      'Un episodio memorable en cabina con La Remambaramba, lleno de anécdotas, humor y momentos virales de la escena local.',
    url: 'https://www.facebook.com/share/p/1NAnWvvbDo/',
    coverUrl: '/assets/podcast-covers/ep-remambaramba.jpg',
    format: 'Publicación',
  },
  {
    id: 'ep-mani-entrevista',
    title: 'Mani Colash · Entrevista exclusiva',
    guest: 'Mani Colash',
    summary:
      'Conversación sin filtros con Mani Colash en el estudio de Tuespacio sobre su trayectoria, personajes y conexión con el público.',
    url: 'https://www.facebook.com/share/p/1D6HmmWxMg/',
    coverUrl: '/assets/podcast-covers/ep-mani-entrevista.jpg',
    format: 'Publicación',
  },
  {
    id: 'ep-mani-adelanto',
    title: 'Mani Colash · Previa en estudio',
    guest: 'Mani Colash',
    summary:
      'Adelanto y detrás de cámaras de la grabación con Mani Colash desde nuestra mesa de grabación.',
    url: 'https://www.facebook.com/share/p/1CKLVuA3c8/',
    coverUrl: '/assets/podcast-covers/ep-mani-adelanto.jpg',
    format: 'Publicación',
  },
  {
    id: 'ep-asi-iniciaron',
    title: 'Así iniciaron los podcasts',
    guest: 'Archivo Gente Cool → Tuespacio',
    summary:
      'Un vistazo a los primeros episodios que dieron origen a esta comunidad desde julio de 2020.',
    url: 'https://www.facebook.com/share/p/1EKXHXjp9t/',
    coverUrl: '/assets/podcast-covers/ep-asi-iniciaron.jpg',
    format: 'Publicación',
  },
  {
    id: 'ep-comunidad',
    title: 'Comunidad, libros y dinámicas',
    guest: 'Comunidad Tuespacio',
    summary:
      'Encuentros con seguidores, recomendaciones de libros y dinámicas que han conectado al podcast fuera de pantalla.',
    url: 'https://www.facebook.com/share/p/1JUa6hx2fb/',
    coverUrl: '/assets/podcast-covers/ep-comunidad.jpg',
    format: 'Publicación',
  },
];
