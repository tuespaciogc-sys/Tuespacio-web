import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, Pause, Play } from 'lucide-react';
import { EDITORIAL_EASE } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface PageHeroCoverProps {
  eyebrow: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  corridorWords?: [string, string, string];
  onBackHome: () => void;
  topRightBadge?: React.ReactNode;
  renderBackground?: (paused: boolean) => React.ReactNode;
  children?: React.ReactNode;
}

export function PageHeroCover({
  eyebrow,
  title,
  accentWord,
  subtitle,
  corridorWords = ['tuespacio', 'tuespacio', 'tuespacio'],
  onBackHome,
  topRightBadge,
  renderBackground,
  children,
}: PageHeroCoverProps) {
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const vpRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dims, setDims] = useState({ w: 1400, h: 760 });

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 50);
    return () => window.clearTimeout(id);
  }, []);

  // Measure cover viewport for exact 3D typographic corridor geometry
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth || 1200;
      const h = el.clientHeight || 720;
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

  // GSAP ScrollTrigger depth flythrough matching Home Hero
  useEffect(() => {
    if (prefersReduced) return;
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const content = contentRef.current;
    if (!stage || !scene || !content) return;

    const ctx = gsap.context(() => {
      gsap.to(scene, {
        z: 560,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      gsap.to(content, {
        y: -64,
        opacity: 0,
        scale: 1.04,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '75% top',
          scrub: 0.6,
        },
      });
    }, stage);

    return () => ctx.revert();
  }, [prefersReduced]);

  // Smooth pointer-driven 3D perspective camera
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
    const f = Math.round(Math.min(w * 0.085, h * 0.15));
    const perspective = Math.round(Math.max(380, Math.min(620, w * 0.36)));
    const rows = Math.min(22, Math.max(8, Math.ceil(d / Math.max(24, f * 0.8 * 1.04)) + 1));
    const wallRows = Math.min(7, Math.max(3, Math.floor(h / Math.max(32, f * 1.15))));
    const wallRepeats = Math.min(10, Math.max(4, Math.ceil(d / Math.max(80, f * 3.6)) + 1));
    return { w, h, d, f, perspective, rows, wallRows, wallRepeats };
  }, [dims]);

  const floorLines = useMemo(() => Array.from({ length: tunnel.rows * 2 }, (_, i) => i), [tunnel.rows]);
  const sideRows = useMemo(() => Array.from({ length: tunnel.wallRows }, (_, i) => i), [tunnel.wallRows]);
  const wallTokens = useMemo(
    () => Array.from({ length: tunnel.wallRepeats * 2 }, (_, i) => i),
    [tunnel.wallRepeats]
  );

  const [w0, w1, w2] = corridorWords;

  return (
    <div
      ref={stageRef}
      className={`relative h-[calc(100svh-56px)] sm:h-[calc(100svh-64px)] min-h-[480px] sm:min-h-[560px] max-h-[920px] bg-[#0B0B0D] text-white overflow-hidden isolate select-none border-b border-white/10 ${
        paused ? 'te-tunnel-paused' : ''
      }`}
    >
      {/* Subtle Architectural Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 blur-[0.8px]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.032) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          backgroundPosition: 'center',
          WebkitMaskImage: 'radial-gradient(ellipse at center, #000 18%, transparent 72%)',
          maskImage: 'radial-gradient(ellipse at center, #000 18%, transparent 72%)',
        }}
      />

      {/* Optional 3D Canvas / Custom Ambient Layer (e.g. 3D Podcast Microphone on /podcast) */}
      {renderBackground && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none opacity-90"
        >
          {renderBackground(paused)}
        </div>
      )}

      {/* Softly Blurred 3D Moving Typographic Corridor */}
      <div
        ref={vpRef}
        aria-hidden="true"
        className={`absolute inset-0 z-[2] pointer-events-none blur-[2px] transition-[opacity,transform] duration-[1500ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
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
          {/* Floor */}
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
                const mod = i % 3;
                return (
                  <div key={`fl-${i}`} className="h-[1.08em] leading-[1.08em]">
                    {mod === 0 && (
                      <span className="font-display font-extrabold tracking-[-0.04em] text-white/[0.055]">
                        {w0}
                      </span>
                    )}
                    {mod === 1 && (
                      <span className="font-editorial italic font-normal tracking-[0.02em] text-[#E11D2E]/[0.11]">
                        {w1}
                      </span>
                    )}
                    {mod === 2 && (
                      <span className="font-sans font-light tracking-[0.2em] uppercase text-[0.68em] text-white/[0.045]">
                        {w2}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ceiling */}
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
                      style={{ WebkitTextStroke: '1px rgba(255,255,255,0.06)' }}
                    >
                      {w0}
                    </span>
                  ) : (
                    <span className="font-editorial font-normal text-white/[0.05]">{w1}</span>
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
                          {w0}
                        </span>
                      );
                    }
                    if (styleIdx === 1) {
                      return (
                        <span
                          key={`l-${row}-${t}`}
                          className="font-editorial font-normal text-white/[0.055]"
                        >
                          {w1}
                        </span>
                      );
                    }
                    return (
                      <span
                        key={`l-${row}-${t}`}
                        className="font-sans font-light tracking-[0.18em] uppercase text-[0.68em] text-white/[0.045]"
                      >
                        {w2}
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
                          {w1}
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
                          {w0}
                        </span>
                      );
                    }
                    return (
                      <span
                        key={`r-${row}-${t}`}
                        className="font-sans font-light tracking-[0.18em] uppercase text-[0.68em] text-[#E11D2E]/[0.1]"
                      >
                        {w2}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Optical Radial Depth Vignette — no backdrop-blur over WebGL */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[3] pointer-events-none"
        style={{
          background: renderBackground
            ? 'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(11,11,13,0.72) 12%, rgba(11,11,13,0.36) 56%, rgba(11,11,13,0.08) 100%), linear-gradient(#0B0B0D, rgba(11,11,13,0) 14%, rgba(11,11,13,0) 84%, #0B0B0D)'
            : 'radial-gradient(ellipse 52% 46% at 50% 50%, rgba(11,11,13,0.82) 18%, rgba(11,11,13,0.52) 55%, rgba(11,11,13,0.12) 100%), linear-gradient(#0B0B0D, rgba(11,11,13,0) 14%, rgba(11,11,13,0) 84%, #0B0B0D)',
        }}
      />

      {/* Top Rail: Back Home + Optional Right Badge */}
      <div className="absolute inset-x-0 top-0 z-[5] max-w-[1200px] mx-auto px-5 sm:px-8 pt-4 sm:pt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[40px] inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al inicio</span>
        </button>

        {topRightBadge && <div>{topRightBadge}</div>}
      </div>

      {/* Centered Animated Title Stage */}
      <div
        ref={contentRef}
        className="absolute inset-0 z-[4] flex flex-col items-center justify-center px-5 sm:px-8 pt-14 pb-16 text-center will-change-transform"
      >
        <p
          className={`text-[11px] font-semibold tracking-[0.24em] uppercase text-[#E11D2E] mb-3 sm:mb-4 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          {eyebrow}
        </p>

        <h1
          className={`font-display font-bold tracking-[-0.04em] leading-[1.02] sm:leading-[0.98] text-white w-full max-w-[1040px] transition-[opacity,transform,filter] duration-[1000ms] delay-75 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            mounted ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-6 blur-[10px]'
          }`}
          style={{
            fontSize: 'clamp(2.05rem, 6.8vw, 5.8rem)',
            textShadow: '0 10px 36px rgba(0, 0, 0, 0.65)',
          }}
        >
          <span>{title}</span>
          {accentWord && (
            <>
              {' '}
              <span className="inline-block overflow-hidden align-bottom">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={accentWord}
                    initial={prefersReduced ? { opacity: 0 } : { y: 32, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { y: -32, opacity: 0 }}
                    transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                    className="inline-block font-editorial italic font-normal text-[#FF2438] text-[1.06em]"
                    style={{ textShadow: '0 8px 30px rgba(225, 29, 46, 0.32)' }}
                  >
                    {accentWord}
                  </motion.span>
                </AnimatePresence>
              </span>
            </>
          )}
        </h1>

        {subtitle && (
          <p
            className={`mt-5 text-sm sm:text-base text-neutral-300 max-w-[46ch] leading-relaxed transition-[opacity,transform] duration-[900ms] delay-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {subtitle}
          </p>
        )}

        {children && (
          <div
            className={`mt-8 transition-[opacity,transform] duration-[900ms] delay-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {children}
          </div>
        )}
      </div>

      {/* Bottom Left: Accessible Pause / Resume Motion Toggle */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? 'Reanudar animación de portada' : 'Pausar animación de portada'}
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
  );
}
