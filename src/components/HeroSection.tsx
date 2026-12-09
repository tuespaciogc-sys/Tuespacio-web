import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Pause, Play, RefreshCw } from 'lucide-react';
import {
  CLIENT_LOGOS_ROW_1,
  CLIENT_LOGOS_ROW_2,
  OFFICIAL_LINKS,
} from '../data/defaultContent';
import { SiteConfig } from '../types';
import { DiagonalArrowIcon, FacebookIcon, TikTokIcon } from './BrandIcons';
import { useCesUpdatedDate } from './CESPage';
import { CountUpMetric } from './MotionPrimitives';
import { ActiveRoute } from './Navbar';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  config: SiteConfig;
  onNavigate: (route: ActiveRoute) => void;
}

const ROTATING_PHRASES = [
  'somos tuagencia',
  'somos tuproducción',
  'somos tuasesoría',
] as const;

// 4 curated direct routes (Podcast, Paquetes, Portafolio y Campaña CES)
const DIRECT_ROUTES: {
  num: string;
  route: ActiveRoute;
  title: string;
  accentWord: string;
  subtitle: string;
  cursor: string;
}[] = [
  {
    num: '01',
    route: '/podcast',
    title: 'Podcast',
    accentWord: 'Nuestra voz',
    subtitle:
      'Conversaciones sin filtro desde julio de 2020: más de 100 episodios, nuestra evolución y los momentos más virales.',
    cursor: 'Oír',
  },
  {
    num: '02',
    route: '/paquetes',
    title: 'Paquetes',
    accentWord: '& Esenciales',
    subtitle:
      'Planes claros para escalar tu marca con gestión mensual, pauta digital, fotografía profesional y producción a tu medida.',
    cursor: 'Ver',
  },
  {
    num: '03',
    route: '/portafolio',
    title: 'Portafolio',
    accentWord: 'en acción',
    subtitle:
      'Selección real de fotografía editorial, diseño gráfico y producción audiovisual creada para marcas que destacan.',
    cursor: 'Abrir',
  },
  {
    num: '04',
    route: '/ces',
    title: 'Campaña CES',
    accentWord: '— Especialistas de la salud',
    subtitle:
      'Estrategia digital para médicos y especialistas. Cupo limitado: 5 de 12 lugares ocupados.',
    cursor: 'CES',
  },
];

export function HeroSection({ config, onNavigate }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const cesUpdatedDate = useCesUpdatedDate();
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const vpRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [dims, setDims] = useState({ w: 1400, h: 800 });

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 60);
    return () => window.clearTimeout(id);
  }, []);

  // Measure hero viewport for exact 3D typographic corridor geometry
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth || 1200;
      const h = el.clientHeight || 760;
      setDims((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // 3D rotating phrase timer ("somos tuagencia" -> "somos tuproducción" -> "somos tuasesoría")
  useEffect(() => {
    if (prefersReduced || paused) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setPhraseIdx((idx) => (idx + 1) % ROTATING_PHRASES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [prefersReduced, paused]);

  // GSAP ScrollTrigger choreography for Hero flythrough, Metrics, Logos & Direct Directory
  useEffect(() => {
    if (prefersReduced) return;
    const root = rootRef.current;
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const content = contentRef.current;
    if (!root || !stage || !scene || !content) return;

    const ctx = gsap.context(() => {
      gsap.to(scene, {
        z: 680,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      gsap.to(content, {
        y: -76,
        opacity: 0,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '72% top',
          scrub: 0.6,
        },
      });

      gsap.fromTo(
        '.js-home-metric',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.js-home-metrics',
            start: 'top 92%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.js-home-logos-head',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.js-home-logos',
            start: 'top 88%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.js-home-route-row',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.js-home-directory',
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, [prefersReduced]);

  // Smooth pointer-driven perspective camera on the 3D typographic corridor
  useEffect(() => {
    if (prefersReduced) return;
    const stage = stageRef.current;
    const vp = vpRef.current;
    if (!stage || !vp) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let tx = 50;
    let ty = 50;
    let cx = 50;
    let cy = 50;
    let rafId = 0;
    let running = false;

    const loop = () => {
      cx += (tx - cx) * 0.075;
      cy += (ty - cy) * 0.075;
      vp.style.perspectiveOrigin = `${cx.toFixed(2)}% ${cy.toFixed(2)}%`;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.04) {
        rafId = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const startLoop = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (paused) return;
      const b = stage.getBoundingClientRect();
      tx = 50 - ((e.clientX - b.left) / b.width - 0.5) * 14;
      ty = 50 - ((e.clientY - b.top) / b.height - 0.5) * 14;
      startLoop();
    };

    const onLeave = () => {
      tx = 50;
      ty = 50;
      startLoop();
    };

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, paused]);

  const tunnel = useMemo(() => {
    const w = dims.w;
    const h = dims.h;
    const d = Math.round(Math.max(w, h) * 1.15);
    const f = Math.round(Math.min(w * 0.09, h * 0.16));
    const perspective = Math.round(Math.max(380, Math.min(620, w * 0.36)));
    const rows = Math.min(24, Math.max(8, Math.ceil(d / Math.max(24, f * 0.8 * 1.04)) + 1));
    const wallRows = Math.min(8, Math.max(3, Math.floor(h / Math.max(32, f * 1.15))));
    const wallRepeats = Math.min(10, Math.max(4, Math.ceil(d / Math.max(80, f * 3.6)) + 1));
    return { w, h, d, f, perspective, rows, wallRows, wallRepeats };
  }, [dims]);

  const floorLines = useMemo(() => Array.from({ length: tunnel.rows * 2 }, (_, i) => i), [tunnel.rows]);
  const sideRows = useMemo(() => Array.from({ length: tunnel.wallRows }, (_, i) => i), [tunnel.wallRows]);
  const wallTokens = useMemo(
    () => Array.from({ length: tunnel.wallRepeats * 2 }, (_, i) => i),
    [tunnel.wallRepeats]
  );

  return (
    <section ref={rootRef} id="inicio" className="bg-[#0B0B0D] text-white overflow-x-clip">
      {/* 1. FULL-VIEWPORT 3D PODCAST MICROPHONE + SOFTLY BLURRED DEPTH CORRIDOR HERO */}
      <div
        ref={stageRef}
        className={`relative h-[calc(100svh-56px)] sm:h-[calc(100svh-64px)] min-h-[600px] max-h-[1040px] bg-[#0B0B0D] overflow-hidden isolate select-none ${
          paused ? 'te-tunnel-paused' : ''
        }`}
      >
        {/* Subtle Architectural Grid (slightly softened for depth) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 blur-[0.8px]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            backgroundPosition: 'center',
            WebkitMaskImage: 'radial-gradient(ellipse at center, #000 18%, transparent 72%)',
            maskImage: 'radial-gradient(ellipse at center, #000 18%, transparent 72%)',
          }}
        />

        {/* 3D Perspective Typographic Corridor — softly blurred low-opacity "tuespacio" */}
        <div
          ref={vpRef}
          aria-hidden="true"
          className={`absolute inset-0 z-[2] pointer-events-none blur-[2px] transition-[opacity,transform] duration-[1600ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
            mounted ? 'opacity-90 scale-100' : 'opacity-0 scale-[1.12]'
          }`}
          style={{
            perspective: `${tunnel.perspective}px`,
            perspectiveOrigin: '50% 50%',
          }}
        >
          <div
            ref={sceneRef}
            className="absolute left-1/2 top-1/2 w-0 h-0 will-change-transform"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Floor Wall */}
            <div
              className="absolute overflow-hidden whitespace-nowrap leading-none"
              style={{
                width: `${tunnel.w}px`,
                height: `${tunnel.d}px`,
                left: `${-tunnel.w / 2}px`,
                top: `${tunnel.h / 2 - tunnel.d}px`,
                transformOrigin: '50% 100%',
                transform: 'rotateX(90deg)',
              }}
            >
              <div
                className="te-tunnel-floor absolute left-0 top-0 w-full flex flex-col items-center will-change-transform"
                style={{ fontSize: `${Math.round(tunnel.f * 0.78)}px` }}
              >
                {floorLines.map((i) => {
                  const mod = i % 4;
                  return (
                    <div key={`fl-${i}`} className="h-[1.08em] leading-[1.08em]">
                      {mod === 0 && (
                        <span className="font-display font-extrabold tracking-[-0.04em] text-white/[0.05]">
                          tuespacio
                        </span>
                      )}
                      {mod === 1 && (
                        <span className="font-editorial italic font-normal tracking-[0.02em] text-[#E11D2E]/[0.11]">
                          tuespacio
                        </span>
                      )}
                      {mod === 2 && (
                        <span className="font-sans font-light tracking-[0.2em] uppercase text-[0.68em] text-white/[0.045]">
                          TUESPACIO
                        </span>
                      )}
                      {mod === 3 && (
                        <span className="font-editorial font-normal tracking-[0.04em] text-white/[0.055]">
                          tuespacio
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ceiling Wall */}
            <div
              className="absolute overflow-hidden whitespace-nowrap leading-none"
              style={{
                width: `${tunnel.w}px`,
                height: `${tunnel.d}px`,
                left: `${-tunnel.w / 2}px`,
                top: `${-tunnel.h / 2}px`,
                transformOrigin: '50% 0%',
                transform: 'rotateX(-90deg)',
              }}
            >
              <div
                className="te-tunnel-ceiling absolute left-0 top-0 w-full flex flex-col items-center will-change-transform"
                style={{ fontSize: `${Math.round(tunnel.f * 0.78)}px` }}
              >
                {floorLines.map((i) => (
                  <div key={`ce-${i}`} className="h-[1.08em] leading-[1.08em]">
                    {i % 2 === 0 ? (
                      <span
                        className="font-display font-extrabold tracking-[-0.04em] text-transparent"
                        style={{ WebkitTextStroke: '1px rgba(255,255,255,0.055)' }}
                      >
                        tuespacio
                      </span>
                    ) : (
                      <span className="font-editorial font-normal text-white/[0.05]">
                        tuespacio
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Left Wall */}
            <div
              className="absolute overflow-hidden whitespace-nowrap leading-none"
              style={{
                width: `${tunnel.d}px`,
                height: `${tunnel.h}px`,
                left: `${-tunnel.w / 2}px`,
                top: `${-tunnel.h / 2}px`,
                transformOrigin: '0% 50%',
                transform: 'rotateY(90deg)',
              }}
            >
              <div
                className="te-tunnel-left absolute left-0 top-0 h-full flex flex-col justify-between will-change-transform"
                style={{ fontSize: `${tunnel.f}px` }}
              >
                {sideRows.map((row) => (
                  <div key={`lw-${row}`} className="h-[1.08em] leading-[1.08em] flex items-baseline gap-[0.42em]">
                    {wallTokens.map((t) => {
                      const styleIdx = (row + t) % 3;
                      if (styleIdx === 0) {
                        return (
                          <span
                            key={`l-${row}-${t}`}
                            className="font-display font-extrabold tracking-[-0.04em] text-transparent"
                            style={{ WebkitTextStroke: '1px rgba(255,255,255,0.06)' }}
                          >
                            tuespacio
                          </span>
                        );
                      }
                      if (styleIdx === 1) {
                        return (
                          <span
                            key={`l-${row}-${t}`}
                            className="font-editorial font-normal text-white/[0.055]"
                          >
                            tuespacio
                          </span>
                        );
                      }
                      return (
                        <span
                          key={`l-${row}-${t}`}
                          className="font-sans font-light tracking-[0.18em] uppercase text-[0.68em] text-white/[0.045]"
                        >
                          tuespacio
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Wall */}
            <div
              className="absolute overflow-hidden whitespace-nowrap leading-none"
              style={{
                width: `${tunnel.d}px`,
                height: `${tunnel.h}px`,
                left: `${tunnel.w / 2 - tunnel.d}px`,
                top: `${-tunnel.h / 2}px`,
                transformOrigin: '100% 50%',
                transform: 'rotateY(-90deg)',
              }}
            >
              <div
                className="te-tunnel-right absolute left-0 top-0 h-full flex flex-col justify-between will-change-transform"
                style={{ fontSize: `${tunnel.f}px` }}
              >
                {sideRows.map((row) => (
                  <div key={`rw-${row}`} className="h-[1.08em] leading-[1.08em] flex items-baseline gap-[0.42em]">
                    {wallTokens.map((t) => {
                      const styleIdx = (row + t + 1) % 3;
                      if (styleIdx === 0) {
                        return (
                          <span
                            key={`r-${row}-${t}`}
                            className="font-editorial font-normal text-white/[0.055]"
                          >
                            tuespacio
                          </span>
                        );
                      }
                      if (styleIdx === 1) {
                        return (
                          <span
                            key={`r-${row}-${t}`}
                            className="font-display font-extrabold tracking-[-0.04em] text-transparent"
                            style={{ WebkitTextStroke: '1px rgba(255,255,255,0.06)' }}
                          >
                            tuespacio
                          </span>
                        );
                      }
                      return (
                        <span
                          key={`r-${row}-${t}`}
                          className="font-sans font-light tracking-[0.18em] uppercase text-[0.68em] text-[#E11D2E]/[0.1]"
                        >
                          tuespacio
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Soft Center Optical Depth Vignette — lifts hero phrase contrast cleanly without harsh edges */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[3] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 52% 46% at 50% 50%, rgba(11,11,13,0.84) 18%, rgba(11,11,13,0.58) 54%, rgba(11,11,13,0.12) 100%), linear-gradient(#0B0B0D, rgba(11,11,13,0) 14%, rgba(11,11,13,0) 84%, #0B0B0D)',
          }}
        />

        {/* Foreground Kinetic Editorial Headline (No location subtitle, No hero buttons) */}
        <div
          ref={contentRef}
          className="absolute inset-0 z-[4] flex flex-col items-center justify-center px-5 sm:px-8 text-center will-change-transform"
        >
          <h1
            className="font-display font-bold tracking-[-0.04em] leading-[1.02] sm:leading-[0.98] text-white w-full max-w-[1120px]"
            style={{ fontSize: 'clamp(1.9rem, 7.2vw, 6.2rem)' }}
          >
            {/* 3D Vertical Flip Drum: somos tuagencia / somos tuproducción / somos tuasesoría */}
            <span
              className={`block transition-[opacity,transform,filter] duration-[1000ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                mounted ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-6 blur-[10px]'
              }`}
            >
              <span
                aria-live="polite"
                className="relative inline-grid place-items-center h-[1.16em] w-full overflow-hidden align-bottom"
                style={{ perspective: '1600px' }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={ROTATING_PHRASES[phraseIdx]}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { rotateX: 88, y: '44%', opacity: 0 }
                    }
                    animate={{ rotateX: 0, y: '0%', opacity: 1 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { rotateX: -88, y: '-44%', opacity: 0 }
                    }
                    transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
                    style={{
                      transformOrigin: '50% 50% -0.45em',
                      backfaceVisibility: 'hidden',
                      textShadow: '0 8px 34px rgba(225, 29, 46, 0.32)',
                    }}
                    className="col-start-1 row-start-1 font-editorial italic font-normal tracking-[-0.01em] text-[#FF2438] whitespace-nowrap"
                  >
                    {ROTATING_PHRASES[phraseIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>

            {/* Bottom Anchoring Phrase: somos tuespacio. with playful bouncing red dot */}
            <span
              className={`block mt-1.5 overflow-visible transition-[opacity,transform,filter] duration-[1100ms] delay-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                mounted ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-6 blur-[10px]'
              }`}
              style={{ textShadow: '0 10px 36px rgba(0, 0, 0, 0.65)' }}
            >
              somos tuespacio
              <span className="relative inline-block overflow-visible align-baseline">
                <span aria-hidden="true" className="te-hero-dot-ripple" />
                <span aria-hidden="true" className="te-hero-dot" />
                <span className="sr-only">.</span>
              </span>
            </span>
          </h1>
        </div>

        {/* Bottom Left: Accessible Pause / Resume 3D Motion Toggle */}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? 'Reanudar animación 3D' : 'Pausar animación 3D'}
          className="absolute z-[5] left-5 bottom-5 w-10 h-10 rounded-full bg-[#141416] hover:bg-white border border-white/15 text-white/85 hover:text-[#0B0B0D] grid place-items-center transition-colors"
        >
          {paused ? (
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          ) : (
            <Pause className="w-3.5 h-3.5" strokeWidth={1.8} />
          )}
        </button>

        {/* Bottom Center: Minimalist Scroll Hairline Drop */}
        <span
          aria-hidden="true"
          className="te-scroll-drop hidden sm:block absolute z-[5] left-1/2 bottom-6 w-px h-10 bg-white/15 overflow-hidden"
        />
      </div>

      {/* 2. COMPACT REACH METRICS RAIL (Crisp White Facebook & TikTok Buttons + Likes + Marcas) */}
      <div className="js-home-metrics bg-[#0B0B0D] text-white border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-10">
          <a
            href={OFFICIAL_LINKS.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="js-home-metric group block pt-4 border-t border-white/30 hover:border-white transition-colors duration-200"
          >
            <p className="text-2xl sm:text-3xl font-bold text-white">
              <CountUpMetric value={config.clientsMetricValue} />
            </p>
            <span className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#0B0B0D] group-hover:bg-[#E11D2E] group-hover:text-white text-xs sm:text-sm font-semibold transition-colors duration-200">
              <FacebookIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{config.clientsMetricLabel}</span>
              <DiagonalArrowIcon className="w-3 h-3 shrink-0" />
            </span>
          </a>

          <a
            href={OFFICIAL_LINKS.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="js-home-metric group block pt-4 border-t border-white/30 hover:border-white transition-colors duration-200"
          >
            <p className="text-2xl sm:text-3xl font-bold text-white">
              <CountUpMetric value={config.yearsMetricValue} />
            </p>
            <span className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#0B0B0D] group-hover:bg-[#E11D2E] group-hover:text-white text-xs sm:text-sm font-semibold transition-colors duration-200">
              <TikTokIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{config.yearsMetricLabel}</span>
              <DiagonalArrowIcon className="w-3 h-3 shrink-0" />
            </span>
          </a>

          <div className="js-home-metric pt-4 border-t border-white/25">
            <p className="text-2xl sm:text-3xl font-bold text-white">
              <CountUpMetric value={config.productionsMetricValue} />
            </p>
            <p className="text-xs sm:text-sm text-white/85 mt-3 font-medium">
              {config.productionsMetricLabel}
            </p>
          </div>

          <div className="js-home-metric pt-4 border-t border-[#E11D2E]">
            <p className="text-2xl sm:text-3xl font-bold text-white">
              <CountUpMetric value="+60" />
            </p>
            <p className="text-xs sm:text-sm text-white/85 mt-3 font-medium">
              marcas
            </p>
          </div>
        </div>
      </div>

      {/* 3. MARCAS QUE SON NUESTRA HISTORIA (Placed ABOVE Accesos Directos) */}
      <div
        id="marcas"
        className={`js-home-logos relative bg-white text-[#0B0B0D] py-16 sm:py-22 border-b border-black/10 marquee-wrapper overflow-hidden ${
          marqueePaused ? 'marquee-paused' : ''
        }`}
      >
        <div className="js-home-logos-head max-w-[1200px] mx-auto px-5 sm:px-8 mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
              Trayectoria
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.035em] text-[#0B0B0D]">
              Marcas que son nuestra historia
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/portafolio')}
              className="text-xs font-semibold text-neutral-500 hover:text-[#0B0B0D] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <span>Ver portafolio</span>
              <DiagonalArrowIcon className="w-3.5 h-3.5 text-[#E11D2E]" />
            </button>
            <button
              type="button"
              onClick={() => setMarqueePaused((p) => !p)}
              aria-pressed={marqueePaused}
              aria-label={marqueePaused ? 'Reanudar logos de marcas' : 'Pausar logos de marcas'}
              className="w-9 h-9 rounded-full border border-black/15 hover:border-[#0B0B0D] text-neutral-600 hover:text-[#0B0B0D] grid place-items-center transition-colors shrink-0"
            >
              {marqueePaused ? (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>

        <div
          className="space-y-6"
          style={{
            WebkitMaskImage:
              'linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)',
            maskImage: 'linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)',
          }}
        >
          {/* Row 1 — Stutter-Free Twin GPU Tracks (22 Real Client Logos) */}
          <div className="flex overflow-hidden" style={{ contain: 'layout style' }}>
            {[0, 1].map((dup) => (
              <div
                key={`r1-track-${dup}`}
                aria-hidden={dup === 1 ? 'true' : undefined}
                className="marquee-track-left"
              >
                {CLIENT_LOGOS_ROW_1.map((brand) => (
                  <div
                    key={`logo-r1-${dup}-${brand.name}`}
                    className="w-[136px] sm:w-[164px] h-14 sm:h-16 px-4 flex items-center justify-center shrink-0"
                  >
                    <img
                      src={brand.logoUrl}
                      alt={dup === 0 ? brand.name : ''}
                      title={brand.name}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="max-h-11 sm:max-h-13 max-w-full w-auto h-auto object-contain opacity-85 hover:opacity-100 transition-opacity duration-200 select-none"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Row 2 — Stutter-Free Twin GPU Tracks (22 Real Client Logos) */}
          <div className="flex overflow-hidden" style={{ contain: 'layout style' }}>
            {[0, 1].map((dup) => (
              <div
                key={`r2-track-${dup}`}
                aria-hidden={dup === 1 ? 'true' : undefined}
                className="marquee-track-right"
              >
                {CLIENT_LOGOS_ROW_2.map((brand) => (
                  <div
                    key={`logo-r2-${dup}-${brand.name}`}
                    className="w-[136px] sm:w-[164px] h-14 sm:h-16 px-4 flex items-center justify-center shrink-0"
                  >
                    <img
                      src={brand.logoUrl}
                      alt={dup === 0 ? brand.name : ''}
                      title={brand.name}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="max-h-11 sm:max-h-13 max-w-full w-auto h-auto object-contain opacity-85 hover:opacity-100 transition-opacity duration-200 select-none"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. ULTRA-MINIMALIST DIRECT-LINKS DIRECTORY (Only Podcast, Paquetes & Portafolio) */}
      <div className="js-home-directory bg-white text-[#0B0B0D]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
                Explora
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.02]">
                Accesos{' '}
                <span className="font-editorial italic font-normal text-[#E11D2E] text-[1.08em]">
                  directos.
                </span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-neutral-500 max-w-[34ch]">
              Elige por dónde empezar: escucha nuestra historia, conoce nuestros planes o mira lo que producimos.
            </p>
          </div>

          <div className="border-t border-black/12 divide-y divide-black/12">
            {DIRECT_ROUTES.map((item) => (
              <button
                key={item.route}
                type="button"
                data-cursor={item.cursor}
                onClick={() => onNavigate(item.route)}
                className="js-home-route-row editorial-link-row group w-full py-7 sm:py-10 px-1 sm:px-4 text-left grid grid-cols-12 gap-3 sm:gap-4 items-center hover:bg-[#F6F6F5] focus-visible:outline-2 focus-visible:outline-[#E11D2E]"
              >
                <span className="col-span-2 sm:col-span-1 font-display tabular-nums text-xs sm:text-sm font-semibold text-neutral-400 group-hover:text-[#E11D2E] transition-colors self-start sm:self-center pt-1 sm:pt-0">
                  {item.num}
                </span>

                <div className="col-span-8 sm:col-span-4">
                  <span className="font-display text-xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.03em] text-[#0B0B0D] block leading-[1.12]">
                    {item.title}{' '}
                    <span className="font-editorial font-normal text-neutral-500 group-hover:text-[#E11D2E] transition-colors">
                      {item.accentWord}
                    </span>
                  </span>
                  <p className="sm:hidden mt-2 text-xs text-neutral-600 leading-relaxed pr-2">
                    {item.subtitle}
                  </p>
                  {item.route === '/ces' && (
                    <span className="sm:hidden mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-neutral-400 tabular-nums">
                      <RefreshCw className="w-3 h-3 text-[#E11D2E] shrink-0" strokeWidth={2} />
                      <span>Actualizado al {cesUpdatedDate} · 00:00 h</span>
                    </span>
                  )}
                  <span className="sm:hidden block mt-2 text-[11px] font-semibold tracking-wider uppercase text-neutral-400">
                    {item.route}
                  </span>
                </div>

                <div className="hidden sm:block sm:col-span-5 pr-4">
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {item.subtitle}
                  </p>
                  {item.route === '/ces' && (
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-neutral-400 tabular-nums">
                      <RefreshCw className="w-3 h-3 text-[#E11D2E] shrink-0" strokeWidth={2} />
                      <span>Actualizado al {cesUpdatedDate} · 00:00 h</span>
                    </span>
                  )}
                </div>

                <div className="col-span-2 flex items-center justify-end gap-3">
                  <span className="hidden md:inline text-xs font-medium tracking-wider uppercase text-neutral-400 group-hover:text-[#0B0B0D] transition-colors whitespace-nowrap">
                    {item.route}
                  </span>
                  <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-black/15 group-hover:border-[#0B0B0D] group-hover:bg-[#0B0B0D] text-[#0B0B0D] group-hover:text-white inline-flex items-center justify-center transition-all duration-300 shrink-0">
                    <DiagonalArrowIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
