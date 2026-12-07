import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, Pause, Play } from 'lucide-react';
import { OFFICIAL_LINKS, PDF_REELS_ITEMS } from '../data/defaultContent';
import {
  TOP3_CAP7_POSTER,
  TOP3_CAP7_POSTER_FALLBACK,
  TOP3_CHAPTERS,
  TOP3_CREDITS,
  TOP3_HOW_IT_WORKS,
  TOP3_LOGO_URL,
  TOP3_SEDES,
  TOP3_TEAMS,
  TOP3_YOUTUBE_CHANNEL,
  TOP3_YOUTUBE_EMBED,
  TOP3_YOUTUBE_HOME,
} from '../data/top3Data';
import { SiteConfig } from '../types';
import {
  DiagonalArrowIcon,
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './BrandIcons';
import { CountUpMetric, EDITORIAL_EASE, WordReveal } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface Top3PageProps {
  config: SiteConfig;
  onBackHome: () => void;
  onApplyTop3: () => void;
}

// Strictly Matte Red & Crisp White speed rays
const RAYS = [
  { left: '8%', top: '22%', width: 120, delay: '0s', accent: true },
  { left: '14%', top: '70%', width: 180, delay: '0.6s', accent: false },
  { left: '78%', top: '28%', width: 140, delay: '1.1s', accent: true },
  { left: '84%', top: '74%', width: 200, delay: '1.7s', accent: false },
  { left: '22%', top: '86%', width: 90, delay: '2.2s', accent: true },
  { left: '70%', top: '12%', width: 110, delay: '2.6s', accent: false },
];

export function Top3Page({ config, onBackHome, onApplyTop3 }: Top3PageProps) {
  const prefersReduced = useReducedMotion();
  const [logoError, setLogoError] = useState(false);
  const [ytPosterSrc, setYtPosterSrc] = useState(TOP3_CAP7_POSTER);
  const [activeChapterIdx, setActiveChapterIdx] = useState(10); // Default: #11 Marulio
  const [ytLoaded, setYtLoaded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dims, setDims] = useState({ w: 1400, h: 860 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLElement | null>(null);
  const vpRef = useRef<HTMLDivElement | null>(null);
  const logoTiltRef = useRef<HTMLDivElement | null>(null);
  const chapterSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = heroStageRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth || 1200;
      const h = el.clientHeight || 820;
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

  const tunnel = useMemo(() => {
    const w = dims.w;
    const h = dims.h;
    const d = Math.round(Math.max(w, h) * 1.15);
    const f = Math.round(Math.min(w * 0.082, h * 0.14));
    const perspective = Math.round(Math.max(380, Math.min(620, w * 0.36)));
    const rows = Math.min(20, Math.max(8, Math.ceil(d / Math.max(24, f * 0.8 * 1.04)) + 1));
    const wallRows = Math.min(6, Math.max(3, Math.floor(h / Math.max(32, f * 1.2))));
    const wallRepeats = Math.min(9, Math.max(4, Math.ceil(d / Math.max(80, f * 3.6)) + 1));
    return { w, h, d, f, perspective, rows, wallRows, wallRepeats };
  }, [dims]);

  const floorLines = useMemo(() => Array.from({ length: tunnel.rows * 2 }, (_, i) => i), [tunnel.rows]);
  const sideRows = useMemo(() => Array.from({ length: tunnel.wallRows }, (_, i) => i), [tunnel.wallRows]);
  const wallTokens = useMemo(
    () => Array.from({ length: tunnel.wallRepeats * 2 }, (_, i) => i),
    [tunnel.wallRepeats]
  );

  const activeChapter = TOP3_CHAPTERS[activeChapterIdx] || TOP3_CHAPTERS[0];
  const upcomingSedes = TOP3_SEDES.filter((s) => s.status !== 'pub');
  const fbFeaturedEpisodes = PDF_REELS_ITEMS.filter((r) => r.format === 'top3');

  const whatsappDigits = (config.whatsappNumber || '529932081074').replace(/\D/g, '');
  const sedeWhatsappLink = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    'Hola Tuespacio, quiero que mi negocio sea sede de Top 3'
  )}`;

  // GSAP ScrollTrigger reveals across Top 3 sections
  useEffect(() => {
    if (prefersReduced || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.js-t3-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      gsap.fromTo(
        '.js-t3-bar',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          stagger: 0.045,
          ease: 'power3.out',
          transformOrigin: 'left center',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.js-t3-chart',
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  // Smooth 3D pointer tilt on the Top 3 Logo Stage + 3D corridor camera
  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return;
    const hero = heroStageRef.current;
    const tilt = logoTiltRef.current;
    const vp = vpRef.current;
    if (!hero || !tilt) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let rafId = 0;
    let running = false;

    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      tilt.style.transform = `rotateX(${cy.toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg)`;
      if (vp) {
        vp.style.perspectiveOrigin = `${(50 - cx * 0.9).toFixed(2)}% ${(50 + cy * 1.1).toFixed(2)}%`;
      }
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02) {
        rafId = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (paused) return;
      const b = hero.getBoundingClientRect();
      tx = ((e.clientX - b.left) / b.width - 0.5) * 14;
      ty = -((e.clientY - b.top) / b.height - 0.5) * 10;
      start();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      start();
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, paused]);

  const jumpToChapter = (chapterIndex: number) => {
    setActiveChapterIdx(chapterIndex);
    chapterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleChipKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveChapterIdx(Math.min(TOP3_CHAPTERS.length - 1, idx + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveChapterIdx(Math.max(0, idx - 1));
    }
  };

  return (
    <div ref={rootRef} className="bg-[#0B0B0D] text-white overflow-x-clip">
      {/* 1. KINETIC TOP 3 HERO STAGE (Matching Home 3D Corridor + Floating Logo) */}
      <section
        ref={heroStageRef}
        className={`relative min-h-[min(100svh,920px)] flex flex-col justify-center items-center px-5 sm:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24 overflow-hidden border-b border-white/10 ${
          paused ? 'te-tunnel-paused' : ''
        }`}
      >
        {/* Subtle Architectural Grid */}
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

        {/* Softly Blurred Moving 3D Perspective Typographic Corridor */}
        <div
          ref={vpRef}
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none blur-[2px] opacity-85"
          style={{ perspective: `${tunnel.perspective}px`, perspectiveOrigin: '50% 50%' }}
        >
          <div
            className="absolute left-1/2 top-1/2 w-0 h-0"
            style={{ transformStyle: 'preserve-3d' }}
          >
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
                {floorLines.map((i) => (
                  <div key={`t3-fl-${i}`} className="h-[1.08em] leading-[1.08em]">
                    {i % 2 === 0 ? (
                      <span className="font-display font-extrabold tracking-[-0.04em] text-white/[0.05]">
                        top 3
                      </span>
                    ) : (
                      <span className="font-editorial italic font-normal text-[#E11D2E]/[0.11]">
                        tuespacio
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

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
                  <div key={`t3-ce-${i}`} className="h-[1.08em] leading-[1.08em]">
                    <span
                      className="font-display font-extrabold tracking-[-0.04em] text-transparent"
                      style={{ WebkitTextStroke: '1px rgba(255,255,255,0.055)' }}
                    >
                      {i % 2 === 0 ? 'top 3' : 'tabasco'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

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
                  <div key={`t3-lw-${row}`} className="h-[1.08em] leading-[1.08em] flex items-baseline gap-[0.42em]">
                    {wallTokens.map((t) => (
                      <span
                        key={`t3-l-${row}-${t}`}
                        className="font-display font-extrabold tracking-[-0.04em] text-transparent"
                        style={{ WebkitTextStroke: '1px rgba(255,255,255,0.055)' }}
                      >
                        {(row + t) % 2 === 0 ? 'top 3' : 'tuespacio'}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>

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
                  <div key={`t3-rw-${row}`} className="h-[1.08em] leading-[1.08em] flex items-baseline gap-[0.42em]">
                    {wallTokens.map((t) => (
                      <span
                        key={`t3-r-${row}-${t}`}
                        className={
                          (row + t) % 2 === 0
                            ? 'font-editorial font-normal text-white/[0.055]'
                            : 'font-sans font-light tracking-[0.18em] uppercase text-[0.68em] text-[#E11D2E]/[0.1]'
                        }
                      >
                        {(row + t) % 2 === 0 ? 'tabasco' : 'top 3'}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Optical Depth Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 52% 48% at 50% 44%, rgba(11,11,13,0.78) 18%, rgba(11,11,13,0.48) 56%, rgba(11,11,13,0.12) 100%), linear-gradient(#0B0B0D, rgba(11,11,13,0) 14%, rgba(11,11,13,0) 84%, #0B0B0D)',
          }}
        />

        {/* Kinetic Speed Rays (Dominant White + Minimal Vivid Red) */}
        <div aria-hidden="true" className="absolute inset-0 z-[3] pointer-events-none overflow-hidden">
          {RAYS.map((ray, i) => (
            <i
              key={i}
              style={{
                left: ray.left,
                top: ray.top,
                width: `${ray.width}px`,
                animationDelay: ray.delay,
                backgroundColor: ray.accent ? '#E11D2E' : 'rgba(255,255,255,0.24)',
              }}
              className="t3-ray-anim absolute h-[2.5px] rounded-full opacity-0"
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-[1160px] mx-auto flex flex-col items-center text-center">
          <div className="w-full flex justify-start mb-6">
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[42px] inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al inicio</span>
            </button>
          </div>

          {/* 3D Tilt Official Top 3 Logo */}
          <div className="relative w-[min(660px,84vw)]" style={{ perspective: '1000px' }}>
            <div
              ref={logoTiltRef}
              className="transition-transform duration-300 ease-out"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {!logoError ? (
                <motion.img
                  initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
                  src={TOP3_LOGO_URL}
                  alt="Top 3 Tabasco"
                  width={1116}
                  height={587}
                  onError={() => setLogoError(true)}
                  className="t3-logo-float block w-full h-auto drop-shadow-[0_24px_44px_rgba(0,0,0,0.65)]"
                />
              ) : (
                <h1 className="font-display text-6xl sm:text-8xl font-bold tracking-tight text-white py-6">
                  TOP <span className="text-[#E11D2E]">3</span>
                </h1>
              )}
            </div>

            {/* Minimal Twinkling Star Sparks (White dominant + minimal Vivid Red) */}
            {[
              { className: 'left-[-2%] top-[18%] w-5 h-5 text-white/75', delay: '0.8s' },
              { className: 'right-[-3%] top-[58%] w-4 h-4 text-[#E11D2E]', delay: '1.4s' },
              { className: 'left-[46%] top-[-6%] w-4 h-4 text-white/60', delay: '2.0s' },
              { className: 'left-[12%] bottom-[-4%] w-3.5 h-3.5 text-[#E11D2E]', delay: '1.1s' },
            ].map((sp, i) => (
              <span
                key={i}
                aria-hidden="true"
                style={{ animationDelay: sp.delay }}
                className={`t3-twinkle-anim absolute pointer-events-none ${sp.className}`}
              >
                <svg viewBox="0 0 24 24" className="w-full h-full fill-current">
                  <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
                </svg>
              </span>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: EDITORIAL_EASE }}
            className="mt-7 font-display text-lg sm:text-2xl font-semibold tracking-[-0.02em] leading-snug max-w-[30ch] text-white"
          >
            El reality que busca a los 3 mejores creadores de contenido de Tabasco.
          </motion.p>

          {/* Editorial Credits Bar */}
          <motion.dl
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.42, ease: EDITORIAL_EASE }}
            aria-label="Créditos de Top 3"
            className="mt-7 w-full max-w-[940px] grid grid-cols-1 md:grid-cols-3 border-y border-white/12 py-4"
          >
            <div className="py-2 md:py-1 px-4 flex flex-col items-center gap-1">
              <dt className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E11D2E]">
                Escrito por
              </dt>
              <dd className="font-display text-base sm:text-lg font-semibold text-white">
                <a
                  href={TOP3_CREDITS.writer.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E11D2E] transition-colors underline-offset-4 hover:underline decoration-[#E11D2E]"
                >
                  {TOP3_CREDITS.writer.name}
                </a>
                <small className="block font-sans font-normal text-[11px] text-neutral-400 mt-0.5">
                  {TOP3_CREDITS.writer.role}
                </small>
              </dd>
            </div>

            <div className="py-3 md:py-1 px-4 border-t md:border-t-0 md:border-l border-white/12 flex flex-col items-center gap-1">
              <dt className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E11D2E]">
                Producido por
              </dt>
              <dd className="font-display text-base sm:text-lg font-semibold text-white">
                <a
                  href={TOP3_CREDITS.producers[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E11D2E] transition-colors underline-offset-4 hover:underline decoration-[#E11D2E]"
                >
                  {TOP3_CREDITS.producers[0].name}
                </a>
                <span className="font-sans font-normal text-xs text-neutral-500 mx-2">y</span>
                <a
                  href={TOP3_CREDITS.producers[1].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E11D2E] transition-colors underline-offset-4 hover:underline decoration-[#E11D2E]"
                >
                  {TOP3_CREDITS.producers[1].name}
                </a>
              </dd>
            </div>

            <div className="py-3 md:py-1 px-4 border-t md:border-t-0 md:border-l border-white/12 flex flex-col items-center gap-1">
              <dt className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E11D2E]">
                Dirigido por
              </dt>
              <dd className="font-display text-base sm:text-lg font-semibold text-white flex flex-wrap justify-center gap-x-5 gap-y-2">
                {TOP3_CREDITS.directors.map((dir) => (
                  <span key={dir.name} className="block text-center">
                    <a
                      href={dir.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#E11D2E] transition-colors underline-offset-4 hover:underline decoration-[#E11D2E]"
                    >
                      {dir.name}
                    </a>
                    <small className="block font-sans font-normal text-[11px] text-neutral-400 mt-0.5">
                      {dir.role}
                    </small>
                  </span>
                ))}
              </dd>
            </div>
          </motion.dl>

          {/* 4-Stat Tabular KPI Rail */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.52, ease: EDITORIAL_EASE }}
            className="mt-8 w-full max-w-[900px] grid grid-cols-2 md:grid-cols-4 rounded-2xl border border-white/12 bg-[#141416] overflow-hidden"
          >
            {[
              { val: '11 de 17', label: 'sedes publicadas' },
              { val: '+960 mil', label: 'vistas en TikTok' },
              { val: '+250 mil', label: 'reproducciones en Facebook' },
              { val: '7', label: 'capítulos en YouTube' },
            ].map((kpi, idx) => (
              <div
                key={kpi.label}
                className={`p-5 text-center border-white/10 ${
                  idx < 2 ? 'border-b md:border-b-0' : ''
                } ${idx % 2 === 0 ? 'border-r' : 'md:border-r md:last:border-r-0'}`}
              >
                <b className="block text-2xl sm:text-4xl font-bold tracking-tight text-white">
                  <CountUpMetric value={kpi.val} />
                </b>
                <span className="block text-xs text-neutral-400 mt-1.5">{kpi.label}</span>
              </div>
            ))}
          </motion.div>

          {/* Hero CTAs (White dominant primary button + subtle outline) */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#t3yt"
              className="min-h-[50px] inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm sm:text-base font-semibold bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Ver el último capítulo</span>
            </a>
            <a
              href={sedeWhatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[50px] inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm sm:text-base font-semibold text-white border border-white/25 hover:bg-white hover:text-[#0B0B0D] hover:border-white transition-colors whitespace-nowrap"
            >
              <span>¿Quieres ser sede?</span>
              <DiagonalArrowIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Bottom Left: Pause / Resume Motion Toggle */}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? 'Reanudar animación de portada' : 'Pausar animación de portada'}
          className="absolute z-[12] left-5 bottom-5 w-10 h-10 rounded-full bg-[#141416] hover:bg-white border border-white/15 text-white/85 hover:text-[#0B0B0D] grid place-items-center transition-colors"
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
          className="te-scroll-drop hidden sm:block absolute z-[12] left-1/2 bottom-6 w-px h-10 bg-white/15 overflow-hidden"
        />
      </section>

      {/* MAIN CONTENT RAIL */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-24 sm:space-y-32">
        {/* 2. NUEVO EN YOUTUBE (UNALTERED Official YouTube Cover) + EPISODIOS FACEBOOK (UNALTERED Covers) */}
        <section id="t3yt" className="js-t3-reveal">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] mb-6">
            <WordReveal text="Nuevo en" />{' '}
            <span className="font-editorial italic font-normal text-[#E11D2E]">YouTube.</span>
          </h2>

          <div
            data-cursor="Play"
            className="relative rounded-3xl overflow-hidden bg-black aspect-video border border-white/12"
          >
            {ytLoaded ? (
              <iframe
                src={`${TOP3_YOUTUBE_EMBED}&autoplay=1`}
                title="Top 3 Tabasco · Capítulo 7 · Jhonny's Pizza House"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setYtLoaded(true)}
                aria-label="Reproducir Capítulo 7 · Jhonny's Pizza House en YouTube"
                className="group relative w-full h-full flex flex-col items-center justify-center bg-[#0B0B0D] p-6 text-center overflow-hidden"
              >
                <img
                  src={ytPosterSrc}
                  onError={() => {
                    if (ytPosterSrc !== TOP3_CAP7_POSTER_FALLBACK) {
                      setYtPosterSrc(TOP3_CAP7_POSTER_FALLBACK);
                    }
                  }}
                  alt="Capítulo 7 · Jhonny's Pizza House"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <span className="relative z-10 w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#E11D2E] text-white grid place-items-center transition-transform duration-300 group-hover:scale-110">
                  <Play className="w-6 h-6 sm:w-8 sm:h-8 fill-current ml-0.5 sm:ml-1" />
                </span>
                <p className="relative z-10 mt-3 sm:mt-5 font-display text-base sm:text-3xl font-bold tracking-tight text-white">
                  Capítulo 7 · Jhonny&apos;s Pizza House
                </p>
                <p className="relative z-10 text-xs sm:text-base text-white/85 mt-1 sm:mt-1.5">
                  Capítulo completo · 45 minutos
                </p>
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <strong className="font-display text-lg font-bold text-white block">
                Capítulo 7 · Jhonny&apos;s Pizza House
              </strong>
              <span className="text-sm text-neutral-400">El capítulo completo, 45 minutos.</span>
            </div>
            <a
              href={TOP3_YOUTUBE_CHANNEL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold border border-white/20 hover:bg-white hover:text-[#0B0B0D] transition-colors whitespace-nowrap"
            >
              <span>Ver todos en YouTube</span>
              <DiagonalArrowIcon className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Real Top 3 Facebook Video Cards with Unaltered Link Preview Covers */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {fbFeaturedEpisodes.map((ep) => (
              <a
                key={ep.id}
                href={ep.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Play"
                className="group relative aspect-video rounded-2xl overflow-hidden border border-white/12 bg-[#141416] block hover:-translate-y-1 transition-transform duration-300"
              >
                <img
                  src={ep.imageUrl}
                  alt={`Top 3 en ${ep.title}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-14 h-14 rounded-full bg-[#E11D2E] text-white grid place-items-center transition-transform duration-200 group-hover:scale-110">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                      Top 3 · Facebook
                    </p>
                    <p className="font-display text-lg font-bold text-white mt-0.5">{ep.title}</p>
                  </div>
                  <DiagonalArrowIcon className="w-4 h-4 text-white/75 group-hover:text-white" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 3. 17 SEDES SEASON TRACKER (Strictly Matte Red, Pure White, Obsidian Black) */}
        <section className="js-t3-reveal">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98]">
                17 sedes. <span className="text-[#E11D2E]">Así va.</span>
              </h2>
              <p className="text-sm sm:text-base text-neutral-400 mt-2">
                Toca cualquier sede publicada para abrir sus retos y resultados.
              </p>
            </div>
            <p className="font-display tabular-nums text-2xl sm:text-3xl font-bold text-white">
              11 <span className="text-neutral-500 font-normal">/ 17</span>
            </p>
          </div>

          {/* Vivid Red Hairline Progress Bar */}
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-7">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 1.1, ease: EDITORIAL_EASE }}
              style={{ width: '64.7%' }}
              className="h-full origin-left rounded-full bg-[#E11D2E]"
            />
          </div>

          <ol className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {TOP3_SEDES.map((sede) => {
              const isPub = sede.status === 'pub';
              const isNow = sede.status === 'now';
              const isTbd = sede.status === 'tbd';

              const cardStyle = isPub
                ? 'bg-white border-white text-[#0B0B0D] hover:border-[#E11D2E] cursor-pointer'
                : isNow
                  ? 'bg-[#141416] border-[#E11D2E] text-white'
                  : isTbd
                    ? 'bg-transparent border-dashed border-white/20 text-white/55'
                    : 'bg-[#141416] border-white/12 text-white';

              const Inner = (
                <>
                  <div className="flex items-center justify-between gap-2 w-full">
                    <b
                      className={`font-display tabular-nums text-xs ${
                        isPub
                          ? 'text-[#E11D2E]'
                          : isNow
                            ? 'text-[#FF2438]'
                            : 'text-neutral-500'
                      }`}
                    >
                      {String(sede.num).padStart(2, '0')}
                    </b>
                    {isNow && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF2438]">
                        AHORA
                      </span>
                    )}
                  </div>
                  <span className="font-display text-sm font-bold leading-tight mt-1 block">
                    {sede.name}
                  </span>
                  <small
                    className={`mt-auto pt-3 text-[11px] block ${
                      isPub
                        ? 'text-neutral-500'
                        : isNow
                          ? 'text-neutral-300'
                          : 'text-neutral-500'
                    }`}
                  >
                    {sede.dates}
                  </small>
                </>
              );

              return (
                <li key={sede.num}>
                  {isPub && typeof sede.chapterIndex === 'number' ? (
                    <motion.button
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => jumpToChapter(sede.chapterIndex!)}
                      className={`w-full h-full min-h-[108px] p-4 rounded-2xl border text-left flex flex-col transition-all ${cardStyle}`}
                    >
                      {Inner}
                    </motion.button>
                  ) : (
                    <div
                      className={`w-full h-full min-h-[108px] p-4 rounded-2xl border text-left flex flex-col ${cardStyle}`}
                    >
                      {Inner}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap gap-5 mt-5 text-xs text-neutral-400">
            <span className="inline-flex items-center gap-2">
              <i className="w-3 h-3 rounded-xs bg-white" /> Publicada
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="w-3 h-3 rounded-xs bg-[#141416] border border-[#E11D2E]" /> Publicándose ahora
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="w-3 h-3 rounded-xs bg-[#141416] border border-white/25" /> Próxima
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="w-3 h-3 rounded-xs border border-dashed border-white/30" /> Por confirmar
            </span>
          </div>
        </section>

        {/* 4. TIKTOK VIEWS ANALYTICS CHART (Monochrome Bars + Vivid Red Leader) */}
        <section className="js-t3-chart js-t3-reveal">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] mb-8">
            Vistas en TikTok <span className="text-[#E11D2E]">por capítulo.</span>
          </h2>

          <ul className="space-y-2.5">
            {TOP3_CHAPTERS.map((chap, idx) => (
              <li
                key={chap.num}
                onClick={() => jumpToChapter(idx)}
                className="group grid grid-cols-12 gap-3 items-center cursor-pointer py-1"
              >
                <span className="col-span-4 sm:col-span-3 text-xs sm:text-sm text-neutral-300 group-hover:text-white transition-colors truncate">
                  {Number(chap.num)}. {chap.name}
                </span>
                <div className="col-span-5 sm:col-span-7 h-5 rounded-md bg-[#161618] overflow-hidden">
                  <div
                    style={{
                      width: `${chap.tiktokPercent}%`,
                      backgroundColor: chap.isTopTikTok
                        ? '#E11D2E'
                        : idx % 2 === 0
                          ? '#FFFFFF'
                          : '#A1A1AA',
                    }}
                    className="js-t3-bar h-full rounded-md transition-opacity group-hover:opacity-85"
                  />
                </div>
                <b
                  className={`col-span-3 sm:col-span-2 text-right font-display tabular-nums text-xs sm:text-sm font-bold whitespace-nowrap ${
                    chap.isTopTikTok ? 'text-white' : 'text-neutral-300'
                  }`}
                >
                  {chap.tiktokViews}
                </b>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-neutral-500">
            Vistas aproximadas: suma de los clips de cada sede según TikTok. Marulio sigue sumando.
          </p>
        </section>

        {/* 5. INTERACTIVE CAPÍTULO POR CAPÍTULO EXPLORER */}
        <section ref={chapterSectionRef} className="js-t3-reveal scroll-mt-24">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] mb-3">
            Capítulo por <span className="text-[#E11D2E]">capítulo.</span>
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 mb-7">
            Elenco, retos y resultados reales de cada sede.
          </p>

          {/* Scrollable Pill Selector */}
          <div
            role="tablist"
            aria-label="Sedes publicadas"
            className="flex items-center gap-2 overflow-x-auto pb-4"
          >
            {TOP3_CHAPTERS.map((chap, idx) => {
              const selected = idx === activeChapterIdx;
              return (
                <button
                  key={chap.num}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveChapterIdx(idx)}
                  onKeyDown={(e) => handleChipKeyDown(e, idx)}
                  className={`relative flex-none inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
                    selected
                      ? 'text-[#0B0B0D] border-white'
                      : 'bg-[#141416] text-neutral-300 border-white/12 hover:border-white/40'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="t3-chapter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-white rounded-full"
                    />
                  )}
                  <span
                    className={`relative z-10 w-6 h-6 rounded-full grid place-items-center text-[11px] font-bold tabular-nums ${
                      selected ? 'bg-[#E11D2E] text-white' : 'bg-white/10 text-white'
                    }`}
                  >
                    {Number(chap.num)}
                  </span>
                  <span className="relative z-10">{chap.name}</span>
                </button>
              );
            })}
          </div>

          {/* Animated Chapter Detail Card */}
          <AnimatePresence mode="wait">
            <motion.article
              key={activeChapter.num}
              role="tabpanel"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="rounded-3xl bg-[#141416] border border-white/12 p-6 sm:p-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 sm:gap-5">
                  <span className="font-display tabular-nums text-4xl sm:text-6xl font-bold tracking-tight leading-none text-[#E11D2E]">
                    {activeChapter.num}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-none text-white">
                      {activeChapter.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-400 mt-1.5 font-medium">
                      {activeChapter.dates}
                    </p>
                  </div>
                </div>

                {activeChapter.facebookEpisodeUrl && (
                  <a
                    href={activeChapter.facebookEpisodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#E11D2E] hover:bg-white hover:text-[#0B0B0D] text-white transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Ver episodio</span>
                    <DiagonalArrowIcon className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <p className="mt-5 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-[60ch]">
                {activeChapter.description}
              </p>

              {activeChapter.thumbnailUrl && (
                <div className="mt-6 rounded-2xl overflow-hidden aspect-[16/8] sm:aspect-[21/9] bg-black border border-white/10">
                  <img
                    src={activeChapter.thumbnailUrl}
                    alt={`Top 3 en ${activeChapter.name}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E11D2E] mb-3">
                    Elenco
                  </h4>
                  <ul className="divide-y divide-white/10">
                    {activeChapter.cast.map((member) => (
                      <li key={member} className="py-2.5 text-sm font-medium text-white">
                        {member}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E11D2E] mb-3">
                    Retos
                  </h4>
                  <ul className="divide-y divide-white/10">
                    {activeChapter.challenges.map((ch) => (
                      <li key={ch} className="py-2.5 text-sm font-medium text-white">
                        {ch}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#0B0B0D] border border-white/10 p-4">
                  <b className="block font-display tabular-nums text-2xl sm:text-3xl font-bold text-white">
                    {activeChapter.tiktokViews}
                  </b>
                  <span className="text-xs text-neutral-400">vistas en TikTok</span>
                </div>
                <div className="rounded-2xl bg-[#0B0B0D] border border-white/10 p-4">
                  <b className="block font-display tabular-nums text-2xl sm:text-3xl font-bold text-white">
                    {activeChapter.facebookViews}
                  </b>
                  <span className="text-xs text-neutral-400">en Facebook</span>
                </div>
                <div className="rounded-2xl bg-[#0B0B0D] border border-white/10 p-4">
                  <b className="block font-display tabular-nums text-2xl sm:text-3xl font-bold text-white">
                    {activeChapter.youtubeViews}
                  </b>
                  <span className="text-xs text-neutral-400">capítulo en YouTube</span>
                </div>
              </div>

              {/* Top Clip Banner */}
              <div className="mt-4 rounded-2xl p-4 sm:p-5 bg-[#E11D2E]/15 border border-[#E11D2E]/40 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-white/70">
                    Clip más visto
                  </span>
                  <strong className="font-display text-base sm:text-lg font-bold text-white mt-0.5 block">
                    {activeChapter.topClipTitle}
                  </strong>
                </div>
                <b className="font-display tabular-nums text-sm sm:text-base font-bold text-white">
                  {activeChapter.topClipViews}
                </b>
              </div>
            </motion.article>
          </AnimatePresence>
        </section>

        {/* 6. LO QUE VIENE */}
        <section className="js-t3-reveal">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] mb-8">
            Lo que <span className="text-[#E11D2E]">viene.</span>
          </h2>

          <ul className="border-t border-white/12 divide-y divide-white/12">
            {upcomingSedes.map((sede) => (
              <li
                key={sede.num}
                className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5 items-baseline"
              >
                <span
                  className={`sm:col-span-3 font-sans tabular-nums text-sm font-semibold ${
                    sede.status === 'tbd' ? 'text-neutral-500' : 'text-[#E11D2E]'
                  }`}
                >
                  {sede.dates}
                </span>
                <div className="sm:col-span-9">
                  <strong className="font-display text-lg font-bold text-white inline-flex items-center gap-3">
                    <span>
                      {sede.num}. {sede.name}
                    </span>
                    {sede.status === 'now' && (
                      <span className="text-[11px] font-bold tracking-widest uppercase text-[#E11D2E]">
                        · AHORA
                      </span>
                    )}
                  </strong>
                  {sede.scheduleNote && (
                    <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">{sede.scheduleNote}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-neutral-500">
            Fechas estimadas; pueden moverse. Última actualización: 30 de noviembre de 2026.
          </p>
        </section>

        {/* 7. CÓMO SE JUEGA */}
        <section className="js-t3-reveal">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] mb-8">
            Cómo se <span className="text-[#E11D2E]">juega.</span>
          </h2>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TOP3_HOW_IT_WORKS.map((rule, idx) => {
              const badgeColors = [
                'bg-[#E11D2E] text-white',
                'bg-white text-[#0B0B0D]',
                'bg-[#262629] text-white',
                'bg-[#E11D2E] text-white',
              ];
              return (
                <li
                  key={idx}
                  className="rounded-2xl bg-[#141416] border border-white/12 p-6 flex flex-col gap-4 hover:-translate-y-1 transition-transform duration-300"
                >
                  <span
                    className={`w-10 h-10 rounded-xl font-display tabular-nums font-bold text-sm grid place-items-center ${badgeColors[idx]}`}
                  >
                    0{idx + 1}
                  </span>
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">{rule}</p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 8. LOS EQUIPOS */}
        <section className="js-t3-reveal">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] mb-8">
            Los <span className="text-[#E11D2E]">equipos.</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TOP3_TEAMS.map((team) => (
              <article
                key={team.name}
                className="relative overflow-hidden rounded-3xl bg-[#141416] border border-white/12 p-7 flex flex-col justify-between gap-6 hover:-translate-y-1 transition-transform duration-300"
              >
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: team.accent }}
                  className="absolute -right-14 -top-14 w-36 h-36 rounded-full opacity-15 pointer-events-none"
                />
                <div className="relative">
                  <div
                    aria-hidden="true"
                    style={{ backgroundColor: team.accent }}
                    className="w-8 h-[2.5px] mb-4"
                  />
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {team.name}
                  </h3>
                  <p className="text-sm text-neutral-400 mt-2 leading-relaxed">
                    {team.tagline}
                  </p>
                </div>

                <ul className="relative flex flex-wrap gap-2">
                  {team.members.map((m) => (
                    <li
                      key={m}
                      className="px-3 py-1.5 rounded-full bg-[#0B0B0D] border border-white/12 text-xs font-medium text-white"
                    >
                      {m}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* 9. DÓNDE VERLO */}
        <section className="js-t3-reveal">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] mb-8">
            Dónde <span className="text-[#E11D2E]">verlo.</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'TikTok', desc: 'Los retos, día a día', href: OFFICIAL_LINKS.tiktok, Icon: TikTokIcon },
              { name: 'Facebook', desc: 'Retos y capítulos completos', href: OFFICIAL_LINKS.facebook, Icon: FacebookIcon },
              { name: 'YouTube', desc: 'Capítulos completos', href: TOP3_YOUTUBE_HOME, Icon: YouTubeIcon },
              { name: 'Instagram', desc: '@tuespaciomedios_', href: OFFICIAL_LINKS.instagram, Icon: InstagramIcon },
            ].map(({ name, desc, href, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl bg-[#141416] border border-white/12 hover:border-[#E11D2E] p-6 flex flex-col justify-between min-h-[132px] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4.5 h-4.5 text-[#E11D2E]" />
                    <strong className="font-display text-lg font-bold text-white">{name}</strong>
                  </span>
                  <DiagonalArrowIcon className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
                </div>
                <span className="text-sm text-neutral-400">{desc}</span>
              </a>
            ))}
          </div>
        </section>

        {/* 10. FINAL SEDE CTA CARD (Monochrome Obsidian with Vivid Red Hairline) */}
        <section className="js-t3-reveal relative rounded-3xl bg-[#121215] border border-white/15 p-8 sm:p-14 overflow-hidden">
          {!logoError && (
            <img
              src={TOP3_LOGO_URL}
              alt=""
              aria-hidden="true"
              className="hidden sm:block absolute -right-8 -bottom-10 w-[clamp(220px,28vw,340px)] opacity-15 lg:opacity-35 rotate-[8deg] pointer-events-none select-none"
            />
          )}
          <div className="relative z-10 max-w-xl">
            <div className="w-10 h-[2px] bg-[#E11D2E] mb-5" />
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.96] text-white">
              ¿Quieres que tu negocio sea{' '}
              <span className="font-editorial italic font-normal text-[#E11D2E]">sede?</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-neutral-400 leading-relaxed max-w-[44ch]">
              Llevamos a los equipos a tu negocio y tu marca sale en cada reto, en TikTok, Facebook
              y YouTube.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={sedeWhatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[52px] inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-white text-[#0B0B0D] font-bold text-sm sm:text-base hover:bg-[#E11D2E] hover:text-white transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4.5 h-4.5" />
                <span>Escríbenos por WhatsApp</span>
                <DiagonalArrowIcon className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={onApplyTop3}
                className="min-h-[52px] inline-flex items-center px-6 py-3 rounded-full border border-white/25 text-white font-semibold text-sm hover:border-white hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                Formulario web
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
