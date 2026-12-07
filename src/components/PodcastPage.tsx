import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Eye, Play, X } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/defaultContent';
import {
  PODCAST_EPISODES,
  PODCAST_STUDIO_PHOTOS,
  PODCAST_TIMELINE,
  PODCAST_VIRAL_EPISODE,
  PodcastEpisodeItem,
} from '../data/podcastData';
import { SiteConfig } from '../types';
import {
  DiagonalArrowIcon,
  FacebookIcon,
  TikTokIcon,
  WaveformIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './BrandIcons';
import { HeroThreeCanvas } from './HeroThreeCanvas';
import { CountUpMetric, EDITORIAL_EASE, ParallaxMedia } from './MotionPrimitives';
import { PageHeroCover } from './PageHeroCover';

gsap.registerPlugin(ScrollTrigger);

interface PodcastPageProps {
  config: SiteConfig;
  onBackHome: () => void;
  onBookPodcast: () => void;
}

type EpisodeFilter = 'todos' | 'Video' | 'Publicación';

const TICKER_ITEMS = [
  '23 JUL 2020 · GENTE COOL',
  'ENE 2024 · TUESPACIO',
  'MAY 2024 · 100 EPISODIOS',
  '2025 · +100K EN FB Y TIKTOK',
  'MAR 2025 · AGENCIA DE MARKETING',
  '2026 · PRODUCTORA AUDIOVISUAL',
];

function MinimalEqualizer({ light = false }: { light?: boolean }) {
  const delays = ['0s', '0.18s', '0.34s', '0.12s', '0.26s'];
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-[2.5px] h-3.5">
      {delays.map((delay, idx) => (
        <span
          key={delay}
          style={{ animationDelay: delay }}
          className={`pod-eq-bar w-[2px] h-full rounded-full ${
            idx === 2 ? 'bg-[#E11D2E]' : light ? 'bg-[#0B0B0D]/75' : 'bg-white/80'
          }`}
        />
      ))}
    </span>
  );
}

export function PodcastPage({ config, onBackHome, onBookPodcast }: PodcastPageProps) {
  const prefersReduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const timelineLineRef = useRef<HTMLDivElement | null>(null);

  const [episodeFilter, setEpisodeFilter] = useState<EpisodeFilter>('todos');
  const [previewEpisode, setPreviewEpisode] = useState<PodcastEpisodeItem | null>(null);

  const allEpisodes = useMemo<PodcastEpisodeItem[]>(
    () => [PODCAST_VIRAL_EPISODE, ...PODCAST_EPISODES],
    []
  );

  const filteredEpisodes = useMemo(() => {
    if (episodeFilter === 'todos') return PODCAST_EPISODES;
    return PODCAST_EPISODES.filter((ep) => ep.format === episodeFilter);
  }, [episodeFilter]);

  const previewIndex = previewEpisode
    ? allEpisodes.findIndex((item) => item.id === previewEpisode.id)
    : -1;

  const whatsappDigits = (config.whatsappNumber || '529932081074').replace(/\D/g, '');
  const podcastWhatsappLink = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    'Hola Tuespacio, quiero colaborar o patrocinar un episodio del Podcast'
  )}`;

  // Keyboard navigation for Episode Preview Modal
  useEffect(() => {
    if (!previewEpisode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewEpisode(null);
      } else if (e.key === 'ArrowRight' && previewIndex >= 0) {
        const next = allEpisodes[(previewIndex + 1) % allEpisodes.length];
        setPreviewEpisode(next);
      } else if (e.key === 'ArrowLeft' && previewIndex >= 0) {
        const prev = allEpisodes[(previewIndex - 1 + allEpisodes.length) % allEpisodes.length];
        setPreviewEpisode(prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewEpisode, previewIndex, allEpisodes]);

  // GSAP ScrollTrigger choreography for studio photos, scrubbed timeline & viral spotlight
  useEffect(() => {
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.js-pod-photo',
        { clipPath: 'inset(14% 0% 0% 0% round 16px)', opacity: 0, y: 24 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '.js-pod-studio',
            start: 'top 88%',
            once: true,
          },
        }
      );

      if (timelineWrapRef.current && timelineLineRef.current) {
        gsap.fromTo(
          timelineLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: {
              trigger: timelineWrapRef.current,
              start: 'top 72%',
              end: 'bottom 70%',
              scrub: 0.4,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('.js-pod-milestone').forEach((row) => {
        gsap.fromTo(
          row,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: row,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.js-pod-dot').forEach((dot) => {
        gsap.fromTo(
          dot,
          { scale: 0 },
          {
            scale: 1,
            duration: 0.45,
            ease: 'back.out(2.4)',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: dot,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      gsap.fromTo(
        '.js-pod-viral',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.js-pod-viral',
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div ref={rootRef} className="bg-[#0B0B0D] text-white overflow-x-clip">
      {/* 1. FULL-VIEWPORT ANIMATED COVER WITH 3D PODCAST MICROPHONE */}
      <PageHeroCover
        eyebrow="/podcast"
        title="El podcast"
        accentWord="Tuespacio."
        subtitle="Desde julio de 2020: conversaciones sin filtro, más de 100 episodios y la comunidad que dio origen a nuestra agencia y productora."
        corridorWords={['podcast', 'tuespacio', 'al aire']}
        onBackHome={onBackHome}
        topRightBadge={
          <div className="inline-flex items-center gap-2.5 text-[11px] font-medium tracking-[0.18em] uppercase text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-[#E11D2E] animate-pulse" />
            <span className="hidden sm:inline">Al aire desde 2020</span>
            <MinimalEqualizer />
          </div>
        }
        renderBackground={(paused) => (
          <div className="w-full h-full blur-[0.4px] opacity-95">
            <HeroThreeCanvas paused={paused} />
          </div>
        )}
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <motion.a
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            href="#episodio-viral"
            className="min-h-[46px] inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-sm font-semibold bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Ver el más viral</span>
          </motion.a>
          <a
            href="#historia-podcast"
            className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium bg-[#141416] border border-white/20 text-white hover:border-white hover:bg-white hover:text-[#0B0B0D] transition-colors whitespace-nowrap"
          >
            <WaveformIcon className="w-4 h-4 text-[#E11D2E]" />
            <span>Línea del tiempo</span>
          </a>
        </div>
      </PageHeroCover>

      {/* KINETIC MINIMALIST MILESTONE TICKER */}
      <div
        aria-hidden="true"
        className="border-b border-white/10 bg-[#111113] py-3.5 overflow-hidden select-none"
      >
        <div className="animate-podcast-ticker items-center gap-10">
          {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((label, idx) => (
            <span
              key={`tk-${idx}`}
              className="inline-flex items-center gap-10 text-[11px] font-medium tracking-[0.22em] uppercase text-neutral-400 whitespace-nowrap"
            >
              <span>{label}</span>
              <span className="w-1 h-1 rounded-full bg-[#E11D2E]" />
            </span>
          ))}
        </div>
      </div>

      {/* 2. STUDIO SHOWCASE & REAL CABIN PHOTOS */}
      <section className="js-pod-studio py-18 sm:py-26 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-7">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
                En cabina
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] text-white">
                Audio real, producción{' '}
                <span className="font-editorial italic font-normal text-[#FF2438]">
                  multicámara.
                </span>
              </h2>
            </div>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              Cada episodio se graba en nuestro estudio con microfonía profesional, dirección de
              cámaras y clips diseñados para Facebook, TikTok y YouTube.
            </p>

            {/* Hairline Minimalist Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/12">
              <div>
                <p className="font-display tabular-nums text-2xl sm:text-3xl font-bold text-white">
                  <CountUpMetric value="100+" />
                </p>
                <p className="text-xs text-neutral-500 mt-1">Episodios</p>
              </div>
              <div>
                <p className="font-display tabular-nums text-2xl sm:text-3xl font-bold text-white">
                  <CountUpMetric value="100K+" />
                </p>
                <p className="text-xs text-neutral-500 mt-1">FB y TikTok</p>
              </div>
              <div>
                <p className="font-display tabular-nums text-2xl sm:text-3xl font-bold text-white">
                  2020<span className="text-[#E11D2E]">—</span>26
                </p>
                <p className="text-xs text-neutral-500 mt-1">Historia</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-12 gap-3 sm:gap-4 items-end">
            <figure className="js-pod-photo col-span-7 relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/12 bg-[#141416]">
              <ParallaxMedia offset={16} className="w-full h-full">
                <img
                  src={PODCAST_STUDIO_PHOTOS.hostPortrait}
                  alt="Saúl de la Cruz grabando el podcast Tuespacio en estudio"
                  className="w-full h-[112%] -mt-[6%] object-cover object-top"
                />
              </ParallaxMedia>
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between text-[11px] font-medium text-white/85">
                <span>Cabina Tuespacio</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#E11D2E]" />
              </figcaption>
            </figure>

            <figure className="js-pod-photo col-span-5 relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/12 bg-[#141416] sm:-mb-4">
              <ParallaxMedia offset={22} className="w-full h-full">
                <img
                  src={PODCAST_STUDIO_PHOTOS.studioMonitor}
                  alt="Producción multicámara del podcast Tuespacio"
                  className="w-full h-[114%] -mt-[7%] object-cover object-center"
                />
              </ParallaxMedia>
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent px-3.5 py-2.5 text-[11px] font-medium text-white/85">
                Multicámara
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 3. MINIMALIST SWISS EDITORIAL TIMELINE (2020 → 2026) ON CRISP WHITE */}
      <section
        id="historia-podcast"
        className="bg-white text-[#0B0B0D] py-22 sm:py-32 border-b border-black/10"
      >
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 sm:mb-22">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
                Línea del tiempo · 2020 — 2026
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] text-[#0B0B0D]">
                De un micrófono a una{' '}
                <span className="font-editorial italic font-normal text-[#E11D2E]">
                  productora.
                </span>
              </h2>
            </div>
            <p className="text-sm text-neutral-500 max-w-[34ch] leading-relaxed">
              Seis momentos clave que transformaron un podcast en un ecosistema de medios.
            </p>
          </div>

          <div ref={timelineWrapRef} className="relative pl-8 sm:pl-12">
            <div
              aria-hidden="true"
              className="absolute left-[7px] top-3 bottom-3 w-px bg-black/12"
            />
            <div
              ref={timelineLineRef}
              aria-hidden="true"
              className="absolute left-[6.5px] top-3 bottom-3 w-[2px] bg-[#E11D2E] origin-top"
            />

            <ol className="divide-y divide-black/10 border-t border-black/10">
              {PODCAST_TIMELINE.map((item, idx) => (
                <li
                  key={item.id}
                  className="js-pod-milestone relative py-9 sm:py-11 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline group"
                >
                  <span
                    aria-hidden="true"
                    className="js-pod-dot absolute -left-8 sm:-left-12 top-11 w-[15px] h-[15px] rounded-full bg-white border-2 border-[#0B0B0D] group-hover:border-[#E11D2E] transition-colors flex items-center justify-center"
                  >
                    <span className="w-[5px] h-[5px] rounded-full bg-[#E11D2E]" />
                  </span>

                  <div className="md:col-span-4 flex items-baseline gap-4">
                    <span className="font-display tabular-nums text-xs font-semibold text-neutral-400">
                      0{idx + 1}
                    </span>
                    <div>
                      <p className="font-display tabular-nums text-sm font-bold text-[#0B0B0D]">
                        {item.date}
                      </p>
                      {item.highlight && (
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E11D2E] mt-0.5">
                          {item.highlight}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-8">
                    <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#0B0B0D]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed max-w-[56ch]">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4. MOST VIRAL EPISODE SPOTLIGHT (ENHANCED INTERACTIVE PREVIEW + UNALTERED COVER) */}
      <section id="episodio-viral" className="py-20 sm:py-28 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
                Episodio más viral
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] text-white">
                El más visto<span className="text-[#E11D2E]">.</span>
              </h2>
            </div>
            <p className="font-display tabular-nums text-sm font-medium text-neutral-400">
              {PODCAST_VIRAL_EPISODE.metric}
            </p>
          </div>

          <div className="js-pod-viral group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-[#121215] border border-white/12 hover:border-white/30 transition-colors">
            {/* Unaltered Original Facebook Video Cover with Ambient Framing (Zero awkward crop) */}
            <button
              type="button"
              onClick={() => setPreviewEpisode(PODCAST_VIRAL_EPISODE)}
              data-cursor="Vista"
              className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px] bg-black overflow-hidden text-left"
            >
              {/* Soft blurred ambient backing so portrait/square covers fill cinema frame cleanly */}
              <img
                src={PODCAST_VIRAL_EPISODE.coverUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35"
              />
              {/* Crisp full unaltered original cover */}
              <img
                src={PODCAST_VIRAL_EPISODE.coverUrl}
                alt={PODCAST_VIRAL_EPISODE.title}
                className="relative z-[1] w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/70 via-black/10 to-black/25" />

              {/* Center Play / Preview Trigger */}
              <div className="absolute inset-0 z-[3] flex items-center justify-center">
                <span className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-white text-[#0B0B0D] group-hover:bg-[#E11D2E] group-hover:text-white grid place-items-center transition-all duration-300 group-hover:scale-110 shadow-2xl">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </div>

              <span className="absolute top-4 left-4 z-[3] px-3 py-1.5 rounded-full bg-[#0B0B0D]/90 border border-white/15 text-[11px] font-semibold uppercase tracking-wider text-white inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E11D2E]" />
                <span>Más viral · Facebook</span>
              </span>

              <span className="absolute bottom-4 right-4 z-[3] px-3 py-1.5 rounded-full bg-[#0B0B0D]/85 border border-white/15 text-[11px] font-medium text-white/90 inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#E11D2E]" />
                <span>Ampliar vista previa</span>
              </span>
            </button>

            {/* Minimalist Editorial Meta + Dual Actions */}
            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2.5 text-xs font-semibold tabular-nums text-neutral-300">
                  <MinimalEqualizer />
                  <span>{PODCAST_VIRAL_EPISODE.metric}</span>
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E11D2E]">
                  Invitada · {PODCAST_VIRAL_EPISODE.guest}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-white">
                  {PODCAST_VIRAL_EPISODE.title}
                </h3>
                <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                  {PODCAST_VIRAL_EPISODE.summary}
                </p>
              </div>

              <div className="pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
                <a
                  href={PODCAST_VIRAL_EPISODE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <FacebookIcon className="w-4 h-4" />
                  <span>Ver en Facebook</span>
                  <DiagonalArrowIcon className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewEpisode(PODCAST_VIRAL_EPISODE)}
                  className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/18 text-white hover:border-white text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <Eye className="w-4 h-4 text-[#E11D2E]" />
                  <span>Vista previa</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. UPGRADED EPISODES & MOMENTS PREVIEW GALLERY (UNALTERED ORIGINAL FACEBOOK COVERS) */}
      <section className="py-20 sm:py-28 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
                Archivo oficial · Previsualización
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] text-white">
                Episodios y momentos.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
              {/* Interactive Format Filter */}
              <div
                role="tablist"
                aria-label="Filtrar episodios del podcast"
                className="flex items-center gap-1 p-1 rounded-full bg-[#141416] border border-white/12 overflow-x-auto max-w-full"
              >
                {(
                  [
                    { id: 'todos', label: `Todos (${PODCAST_EPISODES.length})` },
                    { id: 'Video', label: 'Videos' },
                    { id: 'Publicación', label: 'Publicaciones' },
                  ] as const
                ).map((tab) => {
                  const active = episodeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setEpisodeFilter(tab.id)}
                      className={`relative min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                        active ? 'text-[#0B0B0D]' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="podcast-filter-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 bg-white rounded-full"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={OFFICIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook oficial"
                  className="w-10 h-10 rounded-full bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white inline-flex items-center justify-center transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
                <a
                  href={OFFICIAL_LINKS.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok oficial"
                  className="w-10 h-10 rounded-full bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white inline-flex items-center justify-center transition-colors"
                >
                  <TikTokIcon className="w-4 h-4" />
                </a>
                <a
                  href={OFFICIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube oficial"
                  className="w-10 h-10 rounded-full bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white inline-flex items-center justify-center transition-colors"
                >
                  <YouTubeIcon className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredEpisodes.map((ep, idx) => (
                <motion.article
                  layout
                  key={ep.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, delay: idx * 0.04, ease: EDITORIAL_EASE }}
                  className="group rounded-2xl overflow-hidden bg-[#121215] border border-white/10 hover:border-white/30 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300"
                >
                  <div>
                    {/* Crisp Unaltered Cover Preview Frame with Blurred Ambient Fill */}
                    <button
                      type="button"
                      onClick={() => setPreviewEpisode(ep)}
                      data-cursor={ep.format === 'Video' ? 'Play' : 'Vista'}
                      className="relative block w-full aspect-[4/3] bg-black overflow-hidden text-left"
                    >
                      <img
                        src={ep.coverUrl}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35"
                      />
                      <img
                        src={ep.coverUrl}
                        alt={ep.title}
                        loading="lazy"
                        decoding="async"
                        className="relative z-[1] w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/75 via-transparent to-black/20" />

                      {/* Format Chip */}
                      <div className="absolute top-3 left-3 z-[3] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B0B0D]/88 border border-white/15 text-[11px] font-semibold text-white">
                        <FacebookIcon className="w-3 h-3 text-white/80" />
                        <span>{ep.format}</span>
                      </div>

                      {/* Metric or Equalizer Chip */}
                      {ep.format === 'Video' && (
                        <span className="absolute top-3 right-3 z-[3] px-2.5 py-1 rounded-full bg-[#0B0B0D]/88 border border-white/15 inline-flex items-center gap-1.5">
                          <MinimalEqualizer />
                        </span>
                      )}

                      {/* Hover Quick-Preview Pill */}
                      <div className="absolute inset-x-3 bottom-3 z-[3] flex items-center justify-between gap-2">
                        <span className="px-3 py-1.5 rounded-full bg-[#0B0B0D]/88 border border-white/15 text-[11px] font-medium text-white inline-flex items-center gap-1.5 opacity-95 group-hover:bg-white group-hover:text-[#0B0B0D] transition-colors">
                          <Eye className="w-3.5 h-3.5 text-[#E11D2E]" />
                          <span>Vista previa</span>
                        </span>

                        {ep.format === 'Video' && (
                          <span className="w-9 h-9 rounded-full bg-white text-[#0B0B0D] group-hover:bg-[#E11D2E] group-hover:text-white grid place-items-center transition-all duration-200 group-hover:scale-105">
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </span>
                        )}
                      </div>
                    </button>

                    <div className="p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E11D2E] truncate">
                          {ep.guest}
                        </p>
                        {ep.metric && (
                          <p className="text-[11px] font-semibold tabular-nums text-neutral-400 shrink-0">
                            {ep.metric}
                          </p>
                        )}
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-white leading-snug">
                        {ep.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-neutral-400 leading-relaxed line-clamp-3">
                        {ep.summary}
                      </p>
                    </div>
                  </div>

                  {/* Clean Card Footer: Preview Trigger + Direct Facebook Link */}
                  <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-white/8 flex items-center justify-between gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setPreviewEpisode(ep)}
                      className="text-neutral-400 hover:text-white transition-colors"
                    >
                      Ver detalle
                    </button>
                    <a
                      href={ep.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-white hover:text-[#FF2438] transition-colors"
                    >
                      <span>Abrir en Facebook</span>
                      <DiagonalArrowIcon className="w-3.5 h-3.5 text-[#E11D2E]" />
                    </a>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 6. MINIMALIST MONOCHROME FINAL CTA */}
      <section className="py-18 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-[#121215] border border-white/15 p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <div className="w-10 h-[2px] bg-[#E11D2E] mb-5" />
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-neutral-400 mb-2">
                Estudio & Colaboraciones
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] text-white">
                ¿Quieres patrocinar o grabar un episodio?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-neutral-400 leading-relaxed">
                Lleva tu marca o historia al estudio de Tuespacio con producción multicámara, audio
                profesional y distribución en nuestras plataformas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={podcastWhatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[50px] inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-white text-[#0B0B0D] font-bold text-sm hover:bg-[#E11D2E] hover:text-white transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp directo</span>
                <DiagonalArrowIcon className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={onBookPodcast}
                className="min-h-[50px] inline-flex items-center px-6 py-3 rounded-full border border-white/25 text-white font-semibold text-sm hover:border-white hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                Formulario web
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE CINEMA EPISODE PREVIEW MODAL */}
      <AnimatePresence>
        {previewEpisode && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Vista previa de ${previewEpisode.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setPreviewEpisode(null)}
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              key={previewEpisode.id}
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[92svh] overflow-y-auto bg-[#0B0B0D] text-white rounded-3xl border border-white/15 grid grid-cols-1 lg:grid-cols-12 shadow-2xl"
            >
              {/* Left: Full Uncropped Original Cover */}
              <div className="lg:col-span-7 relative bg-black flex items-center justify-center min-h-[220px] max-h-[42vh] lg:max-h-[560px] overflow-hidden">
                <img
                  src={previewEpisode.coverUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30"
                />
                <img
                  src={previewEpisode.coverUrl}
                  alt={previewEpisode.title}
                  className="relative z-[1] max-h-[42vh] lg:max-h-[540px] w-full h-full object-contain"
                />
                <span className="absolute top-4 left-4 z-[2] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B0B0D]/90 border border-white/15 text-[11px] font-semibold text-white">
                  <FacebookIcon className="w-3 h-3" />
                  <span>{previewEpisode.isViral ? 'Más viral · Video' : previewEpisode.format}</span>
                </span>
              </div>

              {/* Right: Episode Details + Controls */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-white/10">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E11D2E]">
                      <MinimalEqualizer />
                      <span>
                        {String(previewIndex + 1).padStart(2, '0')} /{' '}
                        {String(allEpisodes.length).padStart(2, '0')}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewEpisode(null)}
                      aria-label="Cerrar vista previa"
                      className="w-9 h-9 rounded-full border border-white/15 hover:bg-white hover:text-[#0B0B0D] inline-flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs font-medium text-neutral-400 mb-1">
                    {previewEpisode.guest}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-white">
                    {previewEpisode.title}
                  </h3>

                  {previewEpisode.metric && (
                    <p className="mt-3 inline-flex items-center gap-2 text-xs font-semibold tabular-nums text-white bg-white/8 border border-white/12 px-3 py-1.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E11D2E]" />
                      <span>{previewEpisode.metric}</span>
                    </p>
                  )}

                  <p className="mt-4 text-sm text-neutral-300 leading-relaxed">
                    {previewEpisode.summary}
                  </p>
                </div>

                <div className="space-y-4 pt-5 border-t border-white/10">
                  <a
                    href={previewEpisode.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white font-semibold text-sm transition-colors"
                  >
                    <FacebookIcon className="w-4 h-4" />
                    <span>Ver completo en Facebook</span>
                    <DiagonalArrowIcon className="w-3.5 h-3.5" />
                  </a>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewEpisode(
                          allEpisodes[(previewIndex - 1 + allEpisodes.length) % allEpisodes.length]
                        )
                      }
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 hover:border-white text-xs font-medium text-neutral-300 hover:text-white transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Anterior</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewEpisode(allEpisodes[(previewIndex + 1) % allEpisodes.length])
                      }
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 hover:border-white text-xs font-medium text-neutral-300 hover:text-white transition-colors"
                    >
                      <span>Siguiente</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
