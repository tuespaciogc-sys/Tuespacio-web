import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowLeft, ArrowUpRight, RefreshCw } from 'lucide-react';
import {
  CES_EASE,
  DESKTOP_SPECIALTY_ROWS,
  DIAGNOSTIC_PANELS,
  ECG_ROADMAP_MONTHS,
  GIANT_METRICS,
  MOBILE_SPECIALTY_ROWS,
  OCCUPIED_SLOTS,
  REMAINING_SLOTS,
  RX_INSTRUCTIONS,
  TOTAL_SLOTS,
  getCesUpdatedDate,
  useCesUpdatedDate,
  useDesktopInteractive,
  useOnScreen,
  useVisibleOnce,
} from './ces/cesData';
import { CesPreConsultaModal } from './ces/CesPreConsultaModal';
import {
  ClinicalSlotBoxes,
  ContentReelsShowcase,
  DiagnosticIllustration,
  LensSpecialtyWall,
  MagneticWrap,
  ReactiveAudioWave,
  RegistrationGrid,
  RubberInkStamp,
  SectionFolioBar,
  SpringMetricNumber,
  TuespacioSignature,
} from './ces/CesIllustrations';

gsap.registerPlugin(ScrollTrigger);

// Re-export so HeroSection.tsx and external consumers keep working seamlessly
export { getCesUpdatedDate, useCesUpdatedDate };

interface CESPageProps {
  onBackHome: () => void;
}

const PRELOADER_STORAGE_KEY = 'ces_expediente_preloader_seen';

const HERO_ECG_PATH =
  'M 0 64 L 220 64 L 240 64 L 252 46 L 264 78 L 278 14 L 292 80 L 304 54 L 316 64 L 540 64 L 560 64 L 572 48 L 584 76 L 598 18 L 612 78 L 624 56 L 638 64 C 750 64, 860 58, 975 44 C 1075 31, 1175 18, 1266 10';

const ROADMAP_ECG_PATH =
  'M 0 58 L 116 58 L 128 46 L 138 72 L 150 14 L 162 76 L 172 48 L 184 58 L 416 58 L 428 46 L 438 72 L 450 14 L 462 76 L 472 48 L 484 58 L 716 58 L 728 46 L 738 72 L 750 14 L 762 76 L 772 48 L 784 58 L 900 58';

/* ============================================================================
   A. 1-SECOND SESSION PRELOADER (ECG Heartbeat Curtain)
   ============================================================================ */
function CesPreloader({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 960);
    return () => window.clearTimeout(id);
  }, [onDone]);

  return (
    <motion.div
      aria-hidden="true"
      initial={{ y: 0 }}
      exit={{ y: '-100%' }}
      transition={{ duration: 0.65, ease: CES_EASE }}
      className="fixed inset-0 z-[120] bg-[#0B0B0D] flex flex-col items-center justify-center px-6"
    >
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.24em] uppercase text-neutral-400">
          <span>FOLIO CES-2027</span>
          <span className="text-[#FF2438]">EXPEDIENTE CLÍNICO</span>
        </div>

        <svg viewBox="0 0 420 64" fill="none" className="w-full h-14 overflow-visible">
          <path
            d="M 0 36 L 420 36"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
          />
          <motion.path
            d="M 0 36 L 96 36 L 108 26 L 116 48 L 126 8 L 136 52 L 144 30 L 154 36 L 246 36 L 258 26 L 266 48 L 276 8 L 286 52 L 294 30 L 304 36 C 345 36, 382 26, 420 14"
            stroke="#FF2438"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.82, ease: CES_EASE }}
          />
        </svg>

        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-neutral-500">
          <span>DIAGNÓSTICO · TRATAMIENTO · SEGUIMIENTO</span>
          <span>12 CUPOS</span>
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================================
   C. VELOCITY-REACTIVE TILTED CRIMSON MARQUEE RIBBON (-2deg)
   ============================================================================ */
function VelocityCrimsonRibbon({ paused }: { paused: boolean }) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const boostRef = useRef(0);

  useEffect(() => {
    if (prefersReduced || paused) return;

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const vel = Math.abs(self.getVelocity());
        boostRef.current = Math.min(22, Math.max(boostRef.current, vel / 130));
      },
    });

    const tick = (_time: number, deltaTime: number) => {
      const el = trackRef.current;
      if (!el) return;
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth <= 0) return;

      const dt = Math.min(50, deltaTime) / 16.666;
      const speed = (1.15 + boostRef.current) * dt;
      boostRef.current *= 0.91;

      offsetRef.current += speed;
      if (offsetRef.current >= halfWidth) {
        offsetRef.current -= halfWidth;
      }

      el.style.transform = `translate3d(-${offsetRef.current.toFixed(2)}px, 0, 0)`;
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, [paused, prefersReduced]);

  const phrases = Array.from({ length: 6 }, () => '12 LUGARES · 1 TEMPORADA · ENERO–MARZO 2027 ·');

  return (
    <div
      aria-label="12 lugares, 1 temporada, enero a marzo 2027"
      className="relative z-[12] -my-5 overflow-hidden py-5 select-none"
    >
      <div className="-mx-8 -rotate-2 bg-[#E11D2E] text-[#0B0B0D] border-y border-black/25 py-3.5 sm:py-4">
        <div
          ref={trackRef}
          className="flex w-max whitespace-nowrap will-change-transform"
        >
          {[0, 1].map((dup) => (
            <div key={`ribbon-dup-${dup}`} className="flex items-center shrink-0">
              {phrases.map((text, idx) => (
                <span
                  key={`ribbon-${dup}-${idx}`}
                  className="inline-flex items-center gap-6 pr-6 font-display font-extrabold text-sm sm:text-base md:text-lg tracking-[0.14em] uppercase"
                >
                  <span>{text}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN PAGE — EXPEDIENTE CES
   ============================================================================ */
export function CESPage({ onBackHome }: CESPageProps) {
  const prefersReduced = useReducedMotion();
  const isDesktop = useDesktopInteractive();
  const updatedDate = useCesUpdatedDate();

  const [showPreloader, setShowPreloader] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
      if (window.sessionStorage.getItem(PRELOADER_STORAGE_KEY) === '1') {
        return false;
      }
      window.sessionStorage.setItem(PRELOADER_STORAGE_KEY, '1');
      return true;
    } catch {
      return false;
    }
  });

  const [preConsultaOpen, setPreConsultaOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash.toLowerCase() === '#diagnostico';
  });

  const openPreConsulta = () => {
    setPreConsultaOpen(true);
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() !== '#diagnostico') {
      window.history.replaceState(null, '', '/ces#diagnostico');
    }
  };

  const closePreConsulta = () => {
    setPreConsultaOpen(false);
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#diagnostico') {
      window.history.replaceState(null, '', '/ces');
    }
  };

  const preConsultaOpenRef = useRef(preConsultaOpen);
  useEffect(() => {
    preConsultaOpenRef.current = preConsultaOpen;
  }, [preConsultaOpen]);

  // Keep /ces#diagnostico hash synchronized
  useEffect(() => {
    const syncHash = () => {
      setPreConsultaOpen(window.location.hash.toLowerCase() === '#diagnostico');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  // Structural refs
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroWallParallaxRef = useRef<HTMLDivElement | null>(null);
  const ribbonWrapRef = useRef<HTMLDivElement | null>(null);
  const slotsSectionRef = useRef<HTMLElement | null>(null);
  const hScrollWrapRef = useRef<HTMLDivElement | null>(null);
  const hScrollTrackRef = useRef<HTMLDivElement | null>(null);
  const hProgressBarRef = useRef<HTMLDivElement | null>(null);
  const rxSectionRef = useRef<HTMLElement | null>(null);
  const reelsSectionRef = useRef<HTMLElement | null>(null);
  const metricsSectionRef = useRef<HTMLElement | null>(null);
  const waveWrapRef = useRef<HTMLDivElement | null>(null);
  const roadmapSectionRef = useRef<HTMLElement | null>(null);
  const roadmapPathRef = useRef<SVGPathElement | null>(null);
  const roadmapDotRef = useRef<SVGCircleElement | null>(null);
  const closingSectionRef = useRef<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Visibility & interactive state
  const heroOnScreen = useOnScreen(heroRef, '180px');
  const ribbonOnScreen = useOnScreen(ribbonWrapRef, '160px');
  const reelsOnScreen = useOnScreen(reelsSectionRef, '160px');
  const waveOnScreen = useOnScreen(waveWrapRef, '160px');
  const closingOnScreen = useOnScreen(closingSectionRef, '180px');

  const slotsVisible = useVisibleOnce(slotsSectionRef, 0.14);
  const rxVisible = useVisibleOnce(rxSectionRef, 0.14);
  const metricsVisible = useVisibleOnce(metricsSectionRef, 0.1);

  const [activeDiagIdx, setActiveDiagIdx] = useState(0);
  const [activeRoadmapIdx, setActiveRoadmapIdx] = useState(prefersReduced ? 2 : 0);

  // 1. Lenis smooth scroll synced with GSAP ScrollTrigger (Desktop only, !reducedMotion)
  useEffect(() => {
    if (!isDesktop || prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    if (preConsultaOpenRef.current) {
      lenis.stop();
    }

    lenis.on('scroll', ScrollTrigger.update);

    const rafCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafCb);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafCb);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isDesktop, prefersReduced]);

  // Pause/resume Lenis cleanly whenever the full-screen pre-consulta modal toggles
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (preConsultaOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [preConsultaOpen, isDesktop, prefersReduced]);

  // 2. GSAP ScrollTrigger animations: Hero wall parallax, Desktop Horizontal Pinned Panels, ECG Roadmap Scrub
  useEffect(() => {
    if (prefersReduced) {
      setActiveRoadmapIdx(2);
      return;
    }

    const ctx = gsap.context(() => {
      // Hero specialty wall gentle vertical scroll parallax
      if (heroRef.current && heroWallParallaxRef.current) {
        gsap.to(heroWallParallaxRef.current, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.45,
          },
        });
      }

      // Desktop pinned horizontal 5-panel scroll (Part E)
      if (isDesktop && hScrollWrapRef.current && hScrollTrackRef.current) {
        const track = hScrollTrackRef.current;
        const getScrollDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: hScrollWrapRef.current,
            start: 'top top',
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (hProgressBarRef.current) {
                hProgressBarRef.current.style.transform = `scaleX(${Math.max(
                  0.04,
                  self.progress
                ).toFixed(4)})`;
              }
              const idx = Math.min(
                DIAGNOSTIC_PANELS.length - 1,
                Math.round(self.progress * (DIAGNOSTIC_PANELS.length - 1))
              );
              setActiveDiagIdx(idx);
            },
          },
        });
      }

      // ECG Roadmap scrub (Part I — desktop horizontal path)
      if (roadmapSectionRef.current && roadmapPathRef.current) {
        const pathEl = roadmapPathRef.current;
        const totalLength = pathEl.getTotalLength();
        gsap.set(pathEl, {
          strokeDasharray: totalLength,
          strokeDashoffset: totalLength,
        });

        ScrollTrigger.create({
          trigger: roadmapSectionRef.current,
          start: 'top 76%',
          end: 'bottom 58%',
          scrub: 0.45,
          onUpdate: (self) => {
            const p = self.progress;
            pathEl.style.strokeDashoffset = `${(totalLength * (1 - p)).toFixed(2)}`;
            if (roadmapDotRef.current) {
              const pt = pathEl.getPointAtLength(totalLength * p);
              roadmapDotRef.current.setAttribute('cx', pt.x.toFixed(1));
              roadmapDotRef.current.setAttribute('cy', pt.y.toFixed(1));
            }
            if (p >= 0.72) {
              setActiveRoadmapIdx(2);
            } else if (p >= 0.36) {
              setActiveRoadmapIdx(1);
            } else {
              setActiveRoadmapIdx(0);
            }
          },
        });
      }
    }, pageRef);

    // Refresh after route transition (App.tsx 280ms enter) and font loading
    const settleTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 380);

    let fontsCancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!fontsCancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      fontsCancelled = true;
      window.clearTimeout(settleTimer);
      ctx.revert();
    };
  }, [isDesktop, prefersReduced]);

  const scrollToSlots = () => {
    const target = slotsSectionRef.current;
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <div
      ref={pageRef}
      className="relative bg-[#0B0B0D] text-white overflow-x-clip selection:bg-[#E11D2E] selection:text-white"
    >
      {/* Subtle Page-Wide Editorial Film Grain Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[45] opacity-[0.042]"
      >
        <svg className="w-full h-full">
          <filter id="ces-page-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#ces-page-grain)" />
        </svg>
      </div>

      {/* A. 1-SECOND SESSION PRELOADER */}
      <AnimatePresence>
        {showPreloader && (
          <CesPreloader onDone={() => setShowPreloader(false)} />
        )}
      </AnimatePresence>

      {/* ====================================================================
          B. HERO — EXPEDIENTE CES (01/07 · OBSIDIAN + MAGNIFYING LENS WALL)
          ==================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] pt-24 pb-10 sm:pt-28 sm:pb-12 flex flex-col justify-between overflow-hidden bg-[#0B0B0D]"
      >
        {/* Dual-Layer Specialty Wall with ~184px Crisp Crimson Magnifying Lens */}
        <LensSpecialtyWall
          isDesktop={isDesktop}
          stageRef={heroRef}
          parallaxRef={heroWallParallaxRef}
          paused={!heroOnScreen}
        />

        {/* Asymmetric Dark Readability Vignette (Stronger Left, Breathing Right) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'radial-gradient(ellipse 68% 72% at 24% 50%, rgba(11,11,13,0.94) 0%, rgba(11,11,13,0.78) 54%, rgba(11,11,13,0.48) 100%), linear-gradient(180deg, rgba(11,11,13,0.76) 0%, rgba(11,11,13,0.18) 38%, rgba(11,11,13,0.92) 100%)',
          }}
        />

        {/* Architectural Registration Grid */}
        <div className="pointer-events-none absolute inset-0 z-[3]">
          <RegistrationGrid tone="dark" />
        </div>

        {/* Top Folio Navigation Bar */}
        <div className="relative z-[4] max-w-[1360px] w-full mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/12">
            <button
              type="button"
              onClick={onBackHome}
              data-cursor="VER"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#FF2438]" />
              <span>Volver al inicio</span>
            </button>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-400">
              <span className="text-[#FF2438] font-semibold">01/07</span>
              <span>CAMPAÑA CES · TEMPORADA ENERO–MARZO 2027</span>
            </div>
          </div>
        </div>

        {/* Main Asymmetric Editorial Composition */}
        <div className="relative z-[4] max-w-[1360px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-14 my-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-end">
            {/* Left Dominant Editorial Headline */}
            <div className="lg:col-span-9">
              <div className="inline-flex items-center gap-3 mb-6 font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-300">
                <span className="w-2 h-2 bg-[#FF2438]" />
                <span>EXPEDIENTE CES · ESPECIALISTAS DE LA SALUD</span>
              </div>

              <h1
                className="font-display font-extrabold tracking-[-0.045em] leading-[0.94] text-white"
                style={{ fontSize: 'clamp(2.55rem, 7.1vw, 6.85rem)' }}
              >
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={prefersReduced ? { y: 0 } : { y: '108%' }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.85,
                      delay: showPreloader ? 0.72 : 0.08,
                      ease: CES_EASE,
                    }}
                  >
                    Más pacientes que
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={prefersReduced ? { y: 0 } : { y: '108%' }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.85,
                      delay: showPreloader ? 0.82 : 0.18,
                      ease: CES_EASE,
                    }}
                  >
                    te conocen,{' '}
                    <em className="font-editorial italic font-normal text-[#FF2438] pr-1">
                      confían
                    </em>
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={prefersReduced ? { y: 0 } : { y: '108%' }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.85,
                      delay: showPreloader ? 0.92 : 0.28,
                      ease: CES_EASE,
                    }}
                  >
                    y eligen tu consulta.
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReduced ? 0.01 : 0.75,
                  delay: showPreloader ? 1.02 : 0.4,
                  ease: CES_EASE,
                }}
                className="mt-7 max-w-xl text-base sm:text-lg text-neutral-300 leading-relaxed font-normal"
              >
                Una estrategia digital para médicos y especialistas de la salud en
                Tabasco, creada por el podcast más visto del estado.
              </motion.p>

              {/* Hero Actions */}
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReduced ? 0.01 : 0.7,
                  delay: showPreloader ? 1.12 : 0.5,
                  ease: CES_EASE,
                }}
                className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6"
              >
                <MagneticWrap enabled={isDesktop}>
                  <button
                    type="button"
                    onClick={openPreConsulta}
                    data-cursor="VER"
                    className="inline-flex items-center gap-3 bg-[#E11D2E] hover:bg-[#FF2438] text-white font-display font-semibold text-sm sm:text-base tracking-[-0.01em] px-7 py-4 transition-colors"
                  >
                    <span>Solicita tu diagnóstico</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </MagneticWrap>

                <button
                  type="button"
                  onClick={scrollToSlots}
                  data-cursor="VER"
                  className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-neutral-300 hover:text-white border-b border-white/25 hover:border-[#FF2438] pb-1.5 transition-colors"
                >
                  <span>Abrir expediente</span>
                  <ArrowDown className="w-3.5 h-3.5 text-[#FF2438]" />
                </button>
              </motion.div>
            </div>

            {/* Right Clinical Dossier Metadata Column */}
            <motion.aside
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReduced ? 0.01 : 0.8,
                delay: showPreloader ? 1.05 : 0.45,
                ease: CES_EASE,
              }}
              className="lg:col-span-3 border-l border-white/15 pl-5 space-y-4 font-mono text-[11px] uppercase tracking-[0.18em]"
            >
              <div>
                <p className="text-neutral-500">FOLIO</p>
                <p className="text-white mt-0.5 font-semibold">CES-2027</p>
              </div>
              <div>
                <p className="text-neutral-500">PACIENTE</p>
                <p className="text-white mt-0.5 font-semibold">TU CONSULTA</p>
              </div>
              <div>
                <p className="text-neutral-500">CUPO DE TEMPORADA</p>
                <p className="text-[#FF2438] mt-0.5 font-semibold">
                  {OCCUPIED_SLOTS} / {TOTAL_SLOTS} OCUPADOS
                </p>
              </div>
              <div>
                <p className="text-neutral-500">SEDE</p>
                <p className="text-neutral-300 mt-0.5">VILLAHERMOSA, TABASCO</p>
              </div>
            </motion.aside>
          </div>
        </div>

        {/* Bottom Signature ECG Heartbeat -> Growth Curve SVG */}
        <div className="relative z-[4] max-w-[1360px] w-full mx-auto px-5 sm:px-8 pt-2">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-2">
            <span>PULSO · DX → CRECIMIENTO</span>
            <span className="text-[#FF2438]">ENE–MAR 2027</span>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 1280 88"
            fill="none"
            className="w-full h-14 sm:h-16 overflow-visible"
          >
            <line
              x1="0"
              y1="64"
              x2="1280"
              y2="64"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <motion.path
              d={HERO_ECG_PATH}
              stroke="#FF2438"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: prefersReduced ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: prefersReduced ? 0.01 : 1.5,
                delay: showPreloader ? 0.95 : 0.35,
                ease: CES_EASE,
              }}
            />
            <motion.circle
              cx="1266"
              cy="10"
              r="4.5"
              fill="#FF2438"
              initial={{ scale: prefersReduced ? 1 : 0 }}
              animate={{ scale: 1 }}
              transition={{
                duration: 0.4,
                delay: showPreloader ? 2.1 : 1.55,
                ease: CES_EASE,
              }}
            />
          </svg>
        </div>
      </section>

      {/* ====================================================================
          C. VELOCITY-REACTIVE TILTED CRIMSON MARQUEE RIBBON (-2deg)
          ==================================================================== */}
      <div ref={ribbonWrapRef}>
        <VelocityCrimsonRibbon paused={!ribbonOnScreen} />
      </div>

      {/* ====================================================================
          D. CUPOS COMO SELLO CLÍNICO (02/07 · CLINICAL PAPER #F2EFEA)
          ==================================================================== */}
      <section
        id="cupos-ces"
        ref={slotsSectionRef}
        className="relative bg-[#F2EFEA] text-[#0B0B0D] py-20 sm:py-28 lg:py-32"
      >
        <RegistrationGrid tone="paper" />

        <div
          className={`relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8 ${
            slotsVisible ? 'ces-stamp-impact' : ''
          }`}
        >
          <SectionFolioBar
            index="02/07"
            code="CONTROL DE CUPO · CAMPAÑA CES"
            label="CIERRE 21 DE DICIEMBRE DE 2026"
            tone="paper"
          />

          <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
            {/* Left Editorial Claim & Stamp */}
            <div className="lg:col-span-6 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C81424] font-semibold">
                    DISPONIBILIDAD DE TEMPORADA
                  </p>
                  <h2
                    className="mt-3 font-display font-extrabold tracking-[-0.04em] leading-[0.98] text-[#0B0B0D]"
                    style={{ fontSize: 'clamp(2.2rem, 5.2vw, 4.5rem)' }}
                  >
                    Cupo limitado:{' '}
                    <em className="font-editorial italic font-normal text-[#C81424]">
                      {TOTAL_SLOTS} especialistas
                    </em>{' '}
                    por temporada.
                  </h2>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8 pt-2">
                <RubberInkStamp active={slotsVisible} />

                <div className="space-y-3 border-l border-black/15 pl-5">
                  <p className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0B0B0D]">
                    {OCCUPIED_SLOTS} de {TOTAL_SLOTS} cupos ocupados ·{' '}
                    <span className="text-[#C81424]">quedan {REMAINING_SLOTS}</span>
                  </p>
                  <p className="text-sm sm:text-base text-black/70 leading-relaxed max-w-md">
                    Trabajamos con una matrícula cerrada para cuidar la estrategia,
                    producción y diferenciación de cada consultorio en Tabasco.
                  </p>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-black/65">
                    CIERRE DE LUGARES: 21 DE DICIEMBRE DE 2026
                  </p>
                </div>
              </div>
            </div>

            {/* Right 12 Clinical Form Checkboxes + Verification Date Stamp */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-black/55 pb-2 border-b border-black/15">
                <span>REGISTRO DE ESPECIALISTAS (01—12)</span>
                <span className="text-[#C81424] font-semibold">
                  {OCCUPIED_SLOTS} MARCADOS · {REMAINING_SLOTS} LIBRES
                </span>
              </div>

              <ClinicalSlotBoxes
                total={TOTAL_SLOTS}
                occupied={OCCUPIED_SLOTS}
                active={slotsVisible}
              />

              {/* Verification Seal Line (Mexico City Timezone Auto-Update) */}
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={
                  slotsVisible
                    ? { opacity: 1, y: 0 }
                    : { opacity: prefersReduced ? 1 : 0, y: prefersReduced ? 0 : 8 }
                }
                transition={{
                  duration: prefersReduced ? 0.01 : 0.55,
                  delay: prefersReduced ? 0 : 0.95,
                  ease: CES_EASE,
                }}
                className="pt-4 border-t border-black/15 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-black/65">
                  <motion.span
                    aria-hidden="true"
                    initial={{ rotate: 0 }}
                    animate={slotsVisible && !prefersReduced ? { rotate: 360 } : { rotate: 0 }}
                    transition={{ duration: 0.75, delay: 1.0, ease: CES_EASE }}
                    className="inline-flex text-[#C81424]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </motion.span>
                  <span>Actualizado al {updatedDate} · 00:00 h</span>
                </div>

                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/45">
                  SELLO VERIFICADO · HORA CDMX
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          E. DIAGNÓSTICO -> QUÉ INCLUYE (03/07 · OBSIDIAN · PINNED H-SCROLL ON DESKTOP)
          ==================================================================== */}
      <section className="relative bg-[#0B0B0D] text-white">
        {/* Intro Header Strip */}
        <div className="relative pt-20 pb-12 sm:pt-28 sm:pb-14">
          <RegistrationGrid tone="dark" />
          <div className="relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8">
            <SectionFolioBar
              index="03/07"
              code="DX · DIAGNÓSTICO DE TEMPORADA"
              label="QUÉ INCLUYE · 5 ENTREGABLES"
              tone="dark"
            />
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-8">
                <h2
                  className="font-display font-extrabold tracking-[-0.045em] leading-[0.95] text-white"
                  style={{ fontSize: 'clamp(2.3rem, 6vw, 5.4rem)' }}
                >
                  Qué incluye tu{' '}
                  <em className="font-editorial italic font-normal text-[#FF2438]">
                    expediente
                  </em>{' '}
                  mensual.
                </h2>
              </div>
              <div className="lg:col-span-4 font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-400 lg:text-right">
                {isDesktop && !prefersReduced
                  ? 'DESPLAZA HACIA ABAJO PARA RECORRER LOS 5 CAMPOS →'
                  : '5 CAMPOS ESTRATÉGICOS · ENE–MAR 2027'}
              </div>
            </div>
          </div>
        </div>

        {/* DESKTOP: ScrollTrigger-Pinned Horizontal 5-Panel Track */}
        {isDesktop && !prefersReduced ? (
          <div
            ref={hScrollWrapRef}
            data-cursor="DESPLAZA"
            className="relative h-[100svh] overflow-hidden bg-[#0B0B0D] border-y border-white/10 flex flex-col justify-between"
          >
            <RegistrationGrid tone="dark" />

            <div
              ref={hScrollTrackRef}
              className="relative z-[2] flex h-full items-center will-change-transform"
              style={{ width: `${DIAGNOSTIC_PANELS.length * 100}vw` }}
            >
              {DIAGNOSTIC_PANELS.map((panel, idx) => {
                const isPanelActive = idx <= activeDiagIdx;
                return (
                  <article
                    key={panel.num}
                    className="w-screen h-full shrink-0 flex items-center px-8 lg:px-14"
                  >
                    <div className="max-w-[1360px] w-full mx-auto grid grid-cols-12 gap-8 items-center">
                      {/* Left Giant Outlined Number + Editorial Copy */}
                      <div className="col-span-7 relative">
                        <span
                          aria-hidden="true"
                          className="block font-display font-extrabold leading-[0.8] tracking-[-0.06em] text-transparent select-none -ml-2 mb-4"
                          style={{
                            fontSize: 'clamp(6rem, 15vw, 13.5rem)',
                            WebkitTextStroke:
                              idx === activeDiagIdx
                                ? '1.5px rgba(255, 36, 56, 0.72)'
                                : '1.5px rgba(255, 255, 255, 0.2)',
                          }}
                        >
                          {panel.num}
                        </span>

                        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF2438]">
                          {panel.fieldTag}
                        </p>

                        <h3
                          className="mt-3 font-display font-extrabold tracking-[-0.035em] leading-[1.02] text-white max-w-2xl"
                          style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3.3rem)' }}
                        >
                          {panel.title}
                        </h3>

                        <p className="mt-3 font-editorial italic text-2xl sm:text-3xl text-[#FF2438]">
                          {panel.accentWord}
                        </p>

                        <p className="mt-5 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
                          {panel.detail}
                        </p>

                        <p className="mt-7 pt-4 border-t border-white/12 font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                          {panel.spec}
                        </p>
                      </div>

                      {/* Right Dedicated Fine-Line Animated SVG Illustration */}
                      <div className="col-span-5 flex flex-col items-center justify-center border-l border-white/10 pl-8 py-6">
                        <DiagnosticIllustration
                          kind={panel.key}
                          active={isPanelActive}
                        />
                        <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                          FIG. {panel.num} · EXPEDIENTE CES
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Bottom Horizontal Progress Bar HUD */}
            <div className="relative z-[3] max-w-[1360px] w-full mx-auto px-8 pb-7">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-400 mb-2.5">
                <span>
                  CAMPO ACTIVO:{' '}
                  <strong className="text-white">
                    {DIAGNOSTIC_PANELS[activeDiagIdx]?.num} / 0{DIAGNOSTIC_PANELS.length}
                  </strong>
                </span>
                <span className="text-[#FF2438]">
                  {DIAGNOSTIC_PANELS[activeDiagIdx]?.fieldTag}
                </span>
              </div>
              <div className="h-[2px] w-full bg-white/12 overflow-hidden">
                <div
                  ref={hProgressBarRef}
                  className="h-full w-full origin-left bg-[#FF2438] will-change-transform"
                  style={{ transform: 'scaleX(0.04)' }}
                />
              </div>
            </div>
          </div>
        ) : (
          /* MOBILE / REDUCED MOTION: Clean Vertical Asymmetric Editorial Stack */
          <div className="relative border-t border-white/10">
            <RegistrationGrid tone="dark" />
            <div className="relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8 divide-y divide-white/10">
              {DIAGNOSTIC_PANELS.map((panel) => (
                <article
                  key={`mobile-panel-${panel.num}`}
                  className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
                >
                  <div className="md:col-span-7">
                    <div className="flex items-baseline gap-4 mb-3">
                      <span
                        className="font-display font-extrabold text-5xl sm:text-6xl leading-none text-transparent"
                        style={{ WebkitTextStroke: '1.3px rgba(255, 36, 56, 0.72)' }}
                      >
                        {panel.num}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF2438]">
                        {panel.fieldTag}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-[1.08] text-white">
                      {panel.title}
                    </h3>

                    <p className="mt-2 font-editorial italic text-xl sm:text-2xl text-[#FF2438]">
                      {panel.accentWord}
                    </p>

                    <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed">
                      {panel.detail}
                    </p>

                    <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                      {panel.spec}
                    </p>
                  </div>

                  <div className="md:col-span-5 flex justify-start md:justify-center">
                    <DiagnosticIllustration kind={panel.key} active={true} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ====================================================================
          F. TRATAMIENTO -> CÓMO FUNCIONA (04/07 · CLINICAL PAPER RX PRESCRIPTION)
          ==================================================================== */}
      <section
        ref={rxSectionRef}
        className="relative bg-[#F2EFEA] text-[#0B0B0D] py-20 sm:py-28 lg:py-32"
      >
        <RegistrationGrid tone="paper" />

        <div className="relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8">
          <SectionFolioBar
            index="04/07"
            code="RX · TRATAMIENTO · CÓMO FUNCIONA"
            label="PROTOCOLO DE 3 MESES"
            tone="paper"
          />

          {/* Prescription Masthead */}
          <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-b border-black/20 pb-10">
            <div className="lg:col-span-3 flex items-start gap-4">
              <span
                aria-hidden="true"
                className="font-editorial italic text-[#C81424] leading-[0.82] select-none"
                style={{ fontSize: 'clamp(4.8rem, 10.5vw, 8.8rem)' }}
              >
                Rx
              </span>
            </div>

            <div className="lg:col-span-9 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-black/15 font-mono text-[11px] uppercase tracking-[0.16em]">
                <div>
                  <span className="text-black/45 block">DX</span>
                  <span className="text-black font-semibold mt-0.5 block">
                    PRESENCIA DIGITAL MÉDICA
                  </span>
                </div>
                <div>
                  <span className="text-black/45 block">DURACIÓN</span>
                  <span className="text-black font-semibold mt-0.5 block">
                    ENERO–MARZO 2027 (3 MESES)
                  </span>
                </div>
                <div>
                  <span className="text-black/45 block">REVISIÓN</span>
                  <span className="text-[#C81424] font-semibold mt-0.5 block">
                    REPORTE CADA 30 DÍAS
                  </span>
                </div>
              </div>

              <h2
                className="font-display font-extrabold tracking-[-0.045em] leading-[0.98] text-[#0B0B0D]"
                style={{ fontSize: 'clamp(2.2rem, 5.2vw, 4.4rem)' }}
              >
                Metas claras por escrito.{' '}
                <em className="font-editorial italic font-normal text-[#C81424]">
                  Sin improvisar.
                </em>
              </h2>
            </div>
          </div>

          {/* 3 Numbered Medical Indications */}
          <div className="divide-y divide-black/15">
            {RX_INSTRUCTIONS.map((item, idx) => (
              <motion.div
                key={item.num}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={
                  rxVisible
                    ? { opacity: 1, y: 0 }
                    : { opacity: prefersReduced ? 1 : 0, y: prefersReduced ? 0 : 20 }
                }
                transition={{
                  duration: prefersReduced ? 0.01 : 0.65,
                  delay: prefersReduced ? 0 : idx * 0.14,
                  ease: CES_EASE,
                }}
                className="py-8 sm:py-10 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline"
              >
                <div className="md:col-span-3 flex items-baseline gap-4">
                  <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#C81424] tabular-nums">
                    {item.num}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/50">
                    {item.code}
                  </span>
                </div>

                <div className="md:col-span-5">
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] leading-snug text-[#0B0B0D]">
                    {item.title}
                  </h3>
                </div>

                <div className="md:col-span-4">
                  <p className="text-sm sm:text-base text-black/70 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Prescription Signature Footer */}
          <div className="mt-10 pt-8 border-t border-black/25 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/55 space-y-1">
              <p className="text-black font-semibold">EXPEDIDO POR · AGENCIA TUESPACIO</p>
              <p>VILLAHERMOSA, TABASCO · FOLIO CES-2027</p>
            </div>

            <div className="flex flex-col items-start sm:items-end">
              <TuespacioSignature active={rxVisible} />
              <span className="mt-1 pt-2 border-t border-black/25 w-56 font-mono text-[10px] uppercase tracking-[0.2em] text-black/55 sm:text-right">
                FIRMA DE COMPROMISO · METAS POR ESCRITO
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          G. IDEAS DE CONTENIDO (05/07 · OBSIDIAN · PHONE REELS MOCKUP)
          ==================================================================== */}
      <section
        ref={reelsSectionRef}
        className="relative bg-[#0B0B0D] text-white py-20 sm:py-28 lg:py-32"
      >
        <RegistrationGrid tone="dark" />

        <div className="relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8">
          <SectionFolioBar
            index="05/07"
            code="CONTENIDO CLÍNICO · FORMATO VERTICAL"
            label="6 LÍNEAS EDITORIALES"
            tone="dark"
          />

          <div className="mt-12 mb-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8">
              <h2
                className="font-display font-extrabold tracking-[-0.045em] leading-[0.96] text-white"
                style={{ fontSize: 'clamp(2.2rem, 5.8vw, 5.1rem)' }}
              >
                Contenido que{' '}
                <em className="font-editorial italic font-normal text-[#FF2438]">
                  educa
                </em>{' '}
                antes de la primera cita.
              </h2>
            </div>
            <p className="lg:col-span-4 text-sm sm:text-base text-neutral-400 leading-relaxed">
              Cada guion se adapta a tu especialidad médica. Selecciona cualquier
              línea editorial para previsualizar el ritmo en pantalla.
            </p>
          </div>

          <ContentReelsShowcase paused={!reelsOnScreen} />
        </div>
      </section>

      {/* ====================================================================
          H. NÚMEROS GIGANTES & VENTAJAS SIN COSTO EXTRA (06/07 · OBSIDIAN)
          ==================================================================== */}
      <section
        ref={metricsSectionRef}
        className="relative bg-[#0B0B0D] text-white py-20 sm:py-28 lg:py-32 border-t border-white/10"
      >
        <RegistrationGrid tone="dark" />

        <div className="relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8">
          <SectionFolioBar
            index="06/07"
            code="RESPALDO TUESPACIO · ALCANCE EN TABASCO"
            label="AUDIENCIA VERIFICABLE"
            tone="dark"
          />

          <div className="mt-12 mb-12 max-w-4xl">
            <h2
              className="font-display font-extrabold tracking-[-0.045em] leading-[0.96] text-white"
              style={{ fontSize: 'clamp(2.2rem, 5.8vw, 5rem)' }}
            >
              El respaldo del podcast{' '}
              <em className="font-editorial italic font-normal text-[#FF2438]">
                más visto
              </em>{' '}
              de Tabasco.
            </h2>
          </div>

          {/* 4 Full-Width Brutalist Giant Metric Rows */}
          <div className="border-t border-white/15 divide-y divide-white/15">
            {GIANT_METRICS.map((metric) => (
              <div
                key={metric.index}
                className="py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-baseline"
              >
                <div className="lg:col-span-8 overflow-hidden">
                  <p
                    className="font-display font-extrabold tracking-[-0.055em] leading-[0.88] text-white -ml-1"
                    style={{ fontSize: 'clamp(3.6rem, 13.8vw, 11.8rem)' }}
                  >
                    {metric.prefix && (
                      <span className="text-[#FF2438]">{metric.prefix}</span>
                    )}
                    <SpringMetricNumber
                      target={metric.value}
                      active={metricsVisible}
                      decimals={metric.decimals}
                    />
                    {metric.suffix && (
                      <span className="text-[#FF2438] font-editorial italic font-normal">
                        {metric.suffix}
                      </span>
                    )}
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col lg:items-end justify-end gap-1.5 font-mono">
                  <span className="text-[11px] tracking-[0.22em] text-[#FF2438]">
                    {metric.index}
                  </span>
                  <span className="text-xs sm:text-[13px] tracking-[0.16em] uppercase text-neutral-300 lg:text-right max-w-xs">
                    {metric.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Two Advantages Included Without Extra Cost (Hairline Architectural Bands) */}
          <div className="mt-16 sm:mt-20 pt-10 border-t border-white/15">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF2438] mb-8">
              INCLUIDO EN LA TEMPORADA · SIN COSTO EXTRA
            </p>

            <div className="divide-y divide-white/12 border-y border-white/12">
              {/* Advantage 1: 2 Podcast Interviews + Reactive Audio Wave */}
              <div
                ref={waveWrapRef}
                className="py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-7 space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                    VENTAJA 01 · DIFUSIÓN EN PODCAST
                  </span>
                  <h3 className="font-display text-2xl sm:text-4xl font-extrabold tracking-[-0.035em] leading-[1.06] text-white">
                    2 entrevistas en el{' '}
                    <em className="font-editorial italic font-normal text-[#FF2438]">
                      podcast
                    </em>{' '}
                    de Tuespacio.
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
                    Una en enero y otra entre febrero y marzo para conversar a fondo
                    sobre tu especialidad, humanizar tu consulta y posicionarte ante
                    miles de personas en Tabasco.
                  </p>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                    <span>SEÑAL DE ESTUDIO · INTERACTIVA</span>
                    <span className="text-[#FF2438]">ENE + FEB/MAR</span>
                  </div>
                  <ReactiveAudioWave
                    isDesktop={isDesktop}
                    paused={!waveOnScreen}
                  />
                </div>
              </div>

              {/* Advantage 2: Reels Republished on Tuespacio Socials */}
              <div className="py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                    VENTAJA 02 · AMPLIFICACIÓN ORGÁNICA
                  </span>
                  <h3 className="font-display text-2xl sm:text-4xl font-extrabold tracking-[-0.035em] leading-[1.06] text-white">
                    Reels republicados en las{' '}
                    <em className="font-editorial italic font-normal text-[#FF2438]">
                      redes
                    </em>{' '}
                    de Tuespacio.
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
                    Llevamos piezas seleccionadas de tu temporada directamente a
                    nuestras cuentas oficiales en TikTok y Facebook para multiplicar tu
                    alcance local desde el primer mes.
                  </p>
                </div>

                <div className="lg:col-span-5 border-l border-white/12 pl-6 space-y-3 font-mono text-xs uppercase tracking-[0.18em]">
                  <p className="text-neutral-500">CANALES DE AMPLIFICACIÓN</p>
                  <p className="text-white">TIKTOK · 148 MIL SEGUIDORES</p>
                  <p className="text-white">FACEBOOK · 132 MIL SEGUIDORES</p>
                  <p className="text-[#FF2438]">COSTO ADICIONAL: $0</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          I. SEGUIMIENTO -> RUTA EN 3 PULSOS ECG (07/07 · OBSIDIAN)
          ==================================================================== */}
      <section
        ref={roadmapSectionRef}
        className="relative bg-[#0B0B0D] text-white py-20 sm:py-28 lg:py-32 border-t border-white/10"
      >
        <RegistrationGrid tone="dark" />

        <div className="relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8">
          <SectionFolioBar
            index="07/07"
            code="SEGUIMIENTO · RUTA EN 3 PASOS"
            label="DICIEMBRE → ENERO → MARZO"
            tone="dark"
          />

          <div className="mt-12 mb-14 max-w-3xl">
            <h2
              className="font-display font-extrabold tracking-[-0.045em] leading-[0.96] text-white"
              style={{ fontSize: 'clamp(2.2rem, 5.8vw, 5rem)' }}
            >
              Tu ruta en{' '}
              <em className="font-editorial italic font-normal text-[#FF2438]">
                3 pulsos.
              </em>
            </h2>
          </div>

          {/* DESKTOP: Horizontal ECG Scrub Path Aligned Exactly Above 3 Columns */}
          <div className="hidden md:block mb-8">
            <svg
              aria-hidden="true"
              viewBox="0 0 900 92"
              fill="none"
              className="w-full h-24 overflow-visible"
            >
              {/* Faint background trace */}
              <path
                d={ROADMAP_ECG_PATH}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Scrubbed crimson ECG pulse */}
              <path
                ref={roadmapPathRef}
                d={ROADMAP_ECG_PATH}
                stroke="#FF2438"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 3 Exact Peak Nodes at x=150, 450, 750 */}
              {[150, 450, 750].map((cx, idx) => {
                const lit = idx <= activeRoadmapIdx;
                return (
                  <g key={`ecg-node-${cx}`}>
                    <line
                      x1={cx}
                      y1="76"
                      x2={cx}
                      y2="92"
                      stroke={lit ? '#FF2438' : 'rgba(255,255,255,0.16)'}
                      strokeWidth="1"
                    />
                    <circle
                      cx={cx}
                      cy="14"
                      r={lit ? 5.5 : 4}
                      fill={lit ? '#FF2438' : '#0B0B0D'}
                      stroke={lit ? '#FF2438' : 'rgba(255,255,255,0.35)'}
                      strokeWidth="1.6"
                    />
                  </g>
                );
              })}
              {!prefersReduced && (
                <circle
                  ref={roadmapDotRef}
                  cx="0"
                  cy="58"
                  r="4"
                  fill="#FFFFFF"
                />
              )}
            </svg>
          </div>

          {/* Desktop 3-Column Aligned Months */}
          <div className="hidden md:grid grid-cols-3 gap-8">
            {ECG_ROADMAP_MONTHS.map((phase, idx) => {
              const lit = idx <= activeRoadmapIdx;
              return (
                <article
                  key={phase.month}
                  className={`pt-6 border-t transition-colors duration-500 ${
                    lit ? 'border-[#FF2438]' : 'border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
                    <span className={lit ? 'text-[#FF2438]' : 'text-neutral-500'}>
                      {phase.step}
                    </span>
                    <span className="text-neutral-500">{phase.code}</span>
                  </div>
                  <h3 className="mt-4 font-display text-3xl lg:text-4xl font-extrabold tracking-[-0.035em] text-white">
                    {phase.month}
                  </h3>
                  <p className="mt-2 font-editorial italic text-xl text-[#FF2438]">
                    {phase.action}
                  </p>
                  <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                    {phase.detail}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Mobile: Vertical ECG Spine Beside the 3 Phases */}
          <div className="md:hidden relative pl-9 space-y-10">
            <div
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-3 w-px bg-gradient-to-b from-[#FF2438] via-[#FF2438]/60 to-white/15"
            />
            {ECG_ROADMAP_MONTHS.map((phase) => (
              <article key={`m-phase-${phase.month}`} className="relative">
                {/* Mini QRS heartbeat node on vertical spine */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] top-1.5 w-3 h-3 rounded-full bg-[#FF2438] ring-4 ring-[#0B0B0D]"
                />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF2438]">
                  {phase.step} · {phase.code}
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-white">
                  {phase.month}
                </h3>
                <p className="mt-1 font-editorial italic text-lg text-[#FF2438]">
                  {phase.action}
                </p>
                <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
                  {phase.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          J. CONFIANZA — PIE DE EXPEDIENTE CLÍNICO (COFEPRIS + CFDI)
          ==================================================================== */}
      <section className="relative bg-[#08080A] text-white border-y border-white/12 py-12 sm:py-14">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <div className="space-y-2 border-l-2 border-[#FF2438] pl-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF2438]">
              CUMPLIMIENTO · COFEPRIS
            </p>
            <p className="font-mono text-xs sm:text-[13px] text-neutral-300 leading-relaxed">
              Contenido responsable apegado a COFEPRIS: información médica veraz,
              sin promesas irreales y con tu cédula profesional siempre visible.
            </p>
          </div>

          <div className="space-y-2 border-l-2 border-white/25 pl-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400">
              FACTURACIÓN · CFDI
            </p>
            <p className="font-mono text-xs sm:text-[13px] text-neutral-300 leading-relaxed">
              Facturamos como agencia de publicidad (CFDI).
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          K. CIERRE FULL-BLEED CRIMSON (#E11D2E + DARK BLURRED WALL + ECG LINE)
          ==================================================================== */}
      <section
        ref={closingSectionRef}
        className="relative bg-[#E11D2E] text-[#0B0B0D] py-24 sm:py-32 lg:py-36 overflow-hidden"
      >
        {/* Blurred Black Specialty Wall at Low Opacity */}
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${
            !closingOnScreen ? 'ces-offscreen' : ''
          }`}
          style={{ filter: 'blur(3px)' }}
        >
          <div className="flex flex-col justify-between h-full py-2 gap-1">
            {(isDesktop ? DESKTOP_SPECIALTY_ROWS.slice(0, 6) : MOBILE_SPECIALTY_ROWS).map((row) => {
              const trackClass =
                row.direction === 'left' ? 'ces-marquee-track-left' : 'ces-marquee-track-right';
              return (
                <div
                  key={`closing-${row.id}`}
                  className="flex overflow-hidden whitespace-nowrap leading-[0.95] text-[#0B0B0D]"
                  style={{ opacity: 0.14, fontSize: row.size }}
                >
                  {[0, 1].map((dup) => (
                    <div
                      key={`closing-${row.id}-${dup}`}
                      className={`${trackClass} gap-6 pr-6`}
                      style={{ '--ces-dur': `${row.duration + 12}s` } as React.CSSProperties}
                    >
                      {row.tokens.map((token, idx) => (
                        <span
                          key={`closing-tk-${row.id}-${dup}-${idx}`}
                          className={`inline-flex items-baseline gap-6 ${
                            token.variant === 'serif-italic' || token.variant === 'crimson-serif'
                              ? 'font-editorial italic font-normal'
                              : token.variant === 'mono-caps'
                                ? 'font-mono uppercase tracking-[0.24em] text-[0.55em]'
                                : 'font-display font-extrabold tracking-[-0.04em]'
                          }`}
                        >
                          <span>{token.label}</span>
                          <span className="text-[0.35em]">·</span>
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Left Crimson Readability Gradient so Headline Stays Crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(95deg, rgba(225,29,46,0.92) 0%, rgba(225,29,46,0.78) 52%, rgba(225,29,46,0.36) 100%)',
          }}
        />

        <div className="pointer-events-none absolute inset-0 z-[1]">
          <RegistrationGrid tone="crimson" />
        </div>

        <div className="relative z-[2] max-w-[1360px] mx-auto px-5 sm:px-8">
          <SectionFolioBar
            index="CES"
            code={`CIERRE 21 DE DICIEMBRE DE 2026 · QUEDAN ${REMAINING_SLOTS} CUPOS`}
            label="TEMPORADA ENERO–MARZO 2027"
            tone="crimson"
          />

          <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-end">
            {/* Left Dominant Copy & CTA */}
            <div className="lg:col-span-8">
              <h2
                className="font-display font-extrabold tracking-[-0.045em] leading-[0.94] text-[#0B0B0D]"
                style={{ fontSize: 'clamp(2.45rem, 6.8vw, 6.2rem)' }}
              >
                Reserva tu espacio en la temporada{' '}
                <em className="font-editorial italic font-normal">
                  enero–marzo 2027.
                </em>
              </h2>

              <p className="mt-8 font-mono text-xs sm:text-sm uppercase tracking-[0.18em] text-[#0B0B0D] font-semibold border-y border-black/25 py-3.5 inline-block">
                Inversión desde $7,000 + IVA al mes · temporada de 3 meses
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <MagneticWrap enabled={isDesktop} strength={0.28}>
                  <button
                    type="button"
                    onClick={openPreConsulta}
                    data-cursor="VER"
                    className="inline-flex items-center gap-4 bg-[#0B0B0D] hover:bg-black text-white font-display font-bold text-base sm:text-lg tracking-[-0.015em] px-9 py-5 transition-colors"
                  >
                    <span>Solicita tu diagnóstico</span>
                    <ArrowUpRight className="w-5 h-5 text-[#FF2438]" />
                  </button>
                </MagneticWrap>

                <button
                  type="button"
                  onClick={onBackHome}
                  data-cursor="VER"
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#0B0B0D] border-b border-black/45 hover:border-black pb-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Volver al inicio</span>
                </button>
              </div>
            </div>

            {/* Right Architectural ECG Pulse Line Sweeping Toward the CTA */}
            <div
              aria-hidden="true"
              className="hidden lg:flex lg:col-span-4 flex-col justify-end gap-5 pl-6 border-l border-black/20 pb-2"
            >
              <div className="space-y-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#0B0B0D]/80">
                <p className="font-bold text-[#0B0B0D]">PRE-CONSULTA · EXPEDIENTE CES</p>
                <p>DIAGNÓSTICO PERSONALIZADO DE TUS REDES</p>
                <p>RESPUESTA DIRECTA POR WHATSAPP</p>
              </div>

              <svg
                viewBox="0 0 380 120"
                fill="none"
                className="w-full h-28 overflow-visible"
              >
                <line
                  x1="0"
                  y1="78"
                  x2="380"
                  y2="78"
                  stroke="rgba(11,11,13,0.18)"
                  strokeWidth="1"
                />
                <motion.path
                  d="M 380 78 L 298 78 L 284 62 L 272 96 L 256 16 L 240 102 L 226 68 L 210 78 L 128 78 L 114 64 L 102 92 L 88 26 L 74 96 L 62 72 L 46 78 L 8 78"
                  stroke="#0B0B0D"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: prefersReduced ? 1 : 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: prefersReduced ? 0.01 : 1.35, ease: CES_EASE }}
                />
                <path
                  d="M 18 70 L 6 78 L 18 86"
                  stroke="#0B0B0D"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#0B0B0D]/70">
                PULSO ACTIVO · FOLIO CES-2027
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-SCREEN PRE-CONSULTA CES QUESTIONNAIRE */}
      <CesPreConsultaModal open={preConsultaOpen} onClose={closePreConsulta} />
    </div>
  );
}
