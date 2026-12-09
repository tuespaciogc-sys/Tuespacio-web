import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import {
  CES_OCCUPIED,
  CES_TOTAL,
  MOTION_EASE,
  MOTION_SPRING,
  PodcastEpisodeExample,
  SEASON_MILESTONES,
  useInViewport,
} from './cesData';

/* ============================================================================
   2) BLOQUE DE CUPOS PROTAGONISTA (12 marcadores circulares 01-12)
   ============================================================================ */
export function HeroSlotsCard({ updatedDate }: { updatedDate: string }) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const inViewport = useInViewport(cardRef, '80px');
  const [entered, setEntered] = useState<boolean>(() => Boolean(reduced));
  const [count, setCount] = useState<number>(() => (reduced ? CES_OCCUPIED : 0));

  useEffect(() => {
    if (entered) return;
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      setCount(CES_OCCUPIED);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [entered]);

  useEffect(() => {
    if (!entered) return;
    if (reduced) {
      setCount(CES_OCCUPIED);
      return;
    }

    const duration = 760;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(CES_OCCUPIED * eased));
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [entered, reduced]);

  const available = CES_TOTAL - CES_OCCUPIED;
  const slots = Array.from({ length: CES_TOTAL }, (_, i) => i + 1);

  return (
    <div
      ref={cardRef}
      className={`mt-12 sm:mt-14 max-w-[720px] bg-white/95 border border-[#EAEAEA] rounded-lg p-5 sm:p-7 ${
        !inViewport ? 'ces-paused' : ''
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-[#111111]">
          Lugares de la temporada
        </p>
        <p className="text-sm font-medium text-[#111111] tabular-nums">
          <span className="text-[#E11D2E] font-semibold">{count}</span> ocupados ·{' '}
          <span className="text-[#6B6B6B]">{available} disponibles</span>
        </p>
      </div>

      {/* 12 marcadores circulares numerados 01-12 (2 filas de 6 en celular, 1 fila de 12 en escritorio) */}
      <div
        className="mt-5 grid grid-cols-6 sm:grid-cols-12 gap-y-4 gap-x-2"
        role="img"
        aria-label={`${CES_OCCUPIED} de ${CES_TOTAL} lugares ocupados`}
      >
        {slots.map((slotNum, idx) => {
          const isOccupied = slotNum <= CES_OCCUPIED;
          const label = String(slotNum).padStart(2, '0');
          const delay = reduced ? 0 : idx * 0.08;

          return (
            <div key={slotNum} className="flex flex-col items-center gap-1.5">
              {isOccupied ? (
                <motion.div
                  initial={
                    reduced
                      ? { scale: 1, opacity: 1 }
                      : { scale: 0.55, opacity: 0 }
                  }
                  animate={
                    entered
                      ? { scale: 1, opacity: 1 }
                      : { scale: 0.55, opacity: 0 }
                  }
                  transition={{
                    ...MOTION_SPRING,
                    stiffness: 310,
                    damping: 22,
                    delay,
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#E11D2E] flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 20 20"
                    className="w-4 h-4"
                    fill="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M4.5 10.5 L8.2 14.2 L15.5 6.5"
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                      animate={entered ? { pathLength: 1 } : { pathLength: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: reduced ? 0 : delay + 0.14,
                        ease: MOTION_EASE,
                      }}
                    />
                  </svg>
                </motion.div>
              ) : (
                <motion.div
                  initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                  animate={entered ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: 0.35, delay: reduced ? 0 : 0.36 + (idx - CES_OCCUPIED) * 0.04 }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-[1.5px] border-[#111111]/20 bg-white ces-slot-open-pulse"
                  style={{ animationDelay: `${(idx - CES_OCCUPIED) * 0.25}s` }}
                  aria-hidden="true"
                />
              )}

              <span
                className={`text-[11px] tabular-nums leading-none ${
                  isOccupied ? 'font-semibold text-[#111111]' : 'text-[#6B6B6B]/70'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Pie de vigencia y fecha actualizada en hora de México */}
      <div className="mt-5 pt-4 border-t border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
        <p className="text-[13px] font-medium text-[#111111]">
          Propuesta válida hasta el 21 de diciembre de 2026
        </p>
        <p className="inline-flex items-center gap-2 text-[12.5px] text-[#6B6B6B]">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
          />
          <span>Actualizado al {updatedDate}</span>
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   5a) ILUSTRACIÓN PODCAST: Micrófono de estudio + ondas que laten + 'AL AIRE'
   ============================================================================ */
const WAVE_BARS_LEFT = [
  { x: 34, h: 16, dur: '1.35s', delay: '0s' },
  { x: 46, h: 28, dur: '1.15s', delay: '0.18s' },
  { x: 58, h: 42, dur: '1.45s', delay: '0.32s' },
  { x: 70, h: 24, dur: '1.2s', delay: '0.1s' },
];

const WAVE_BARS_RIGHT = [
  { x: 170, h: 24, dur: '1.2s', delay: '0.15s' },
  { x: 182, h: 42, dur: '1.45s', delay: '0.36s' },
  { x: 194, h: 28, dur: '1.15s', delay: '0.22s' },
  { x: 206, h: 16, dur: '1.35s', delay: '0.05s' },
];

export function PodcastStudioIllustration({ active }: { active: boolean }) {
  const reduced = useReducedMotion();

  return (
    <div
      className={`relative w-full h-[210px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg px-5 py-4 flex flex-col items-center justify-between select-none ${
        !active ? 'ces-paused' : ''
      }`}
      aria-label="Ilustración de micrófono de estudio con ondas de audio e indicador AL AIRE"
    >
      {/* Indicador AL AIRE */}
      <div className="w-full flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#111111]">
          <span className="w-2 h-2 rounded-full bg-[#E11D2E] ces-rec-blink" />
          <span>AL AIRE</span>
        </span>
        <span className="text-xs font-semibold text-[#111111] tabular-nums">
          +170 episodios
        </span>
      </div>

      {/* Micrófono de estudio SVG + ondas laterales */}
      <svg
        viewBox="0 0 240 132"
        className="w-full max-w-[240px] h-[136px] overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        {/* Ondas izquierda */}
        {WAVE_BARS_LEFT.map((bar, i) => (
          <rect
            key={`wl-${i}`}
            x={bar.x}
            y={56 - bar.h / 2}
            width="3"
            height={bar.h}
            rx="1.5"
            fill={i === 2 ? '#E11D2E' : '#111111'}
            fillOpacity={i === 2 ? 0.9 : 0.28}
            className="ces-wave-bar"
            style={
              {
                '--ces-wave-dur': bar.dur,
                '--ces-wave-delay': bar.delay,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Ondas derecha */}
        {WAVE_BARS_RIGHT.map((bar, i) => (
          <rect
            key={`wr-${i}`}
            x={bar.x}
            y={56 - bar.h / 2}
            width="3"
            height={bar.h}
            rx="1.5"
            fill={i === 1 ? '#E11D2E' : '#111111'}
            fillOpacity={i === 1 ? 0.9 : 0.28}
            className="ces-wave-bar"
            style={
              {
                '--ces-wave-dur': bar.dur,
                '--ces-wave-delay': bar.delay,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Cápsula del micrófono */}
        <motion.rect
          x="102"
          y="18"
          width="36"
          height="64"
          rx="18"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.5"
          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: MOTION_EASE }}
        />

        {/* Rejilla de condensador */}
        <line x1="110" y1="34" x2="130" y2="34" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.4" />
        <line x1="108" y1="43" x2="132" y2="43" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.4" />
        <line x1="108" y1="52" x2="132" y2="52" stroke="#E11D2E" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="110" y1="61" x2="130" y2="61" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.4" />

        {/* Arco de suspensión / soporte */}
        <motion.path
          d="M90 54 C90 78 103 94 120 94 C137 94 150 78 150 54"
          stroke="#111111"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.15, ease: MOTION_EASE }}
        />
        <line x1="90" y1="54" x2="102" y2="54" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="138" y1="54" x2="150" y2="54" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />

        {/* Pedestal */}
        <line x1="120" y1="94" x2="120" y2="118" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="94" y1="118" x2="146" y2="118" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/* ============================================================================
   5a-MODAL) VENTANA DE VIDEO DE FACEBOOK (carga iframe SOLO al abrir)
   ============================================================================ */
export function FacebookVideoModal({
  episode,
  onClose,
}: {
  episode: PodcastEpisodeExample | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!episode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [episode, onClose]);

  if (!episode) return null;

  const iframeSrc = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
    episode.url
  )}&show_text=false`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={episode.label}
      className="fixed inset-0 z-[110] bg-black/55 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[680px] bg-white text-[#111111] border border-[#EAEAEA] rounded-lg overflow-hidden flex flex-col max-h-[90dvh]"
      >
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between gap-4">
          <h3 className="text-base font-semibold text-[#111111] truncate">
            {episode.label}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar video"
            className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-md border border-[#EAEAEA] text-[#6B6B6B] hover:text-[#111111] hover:border-[#111111]/40 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#111111] w-full aspect-video sm:aspect-[16/10] flex items-center justify-center overflow-hidden">
          <iframe
            src={iframeSrc}
            title={episode.label}
            className="w-full h-full border-0"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        <div className="shrink-0 px-5 sm:px-6 py-3.5 border-t border-[#EAEAEA] bg-white flex flex-wrap items-center justify-between gap-3">
          <a
            href={episode.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] hover:text-[#E11D2E] transition-colors"
          >
            <span>Ver en Facebook</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium border border-[#EAEAEA] hover:border-[#111111] text-[#111111] rounded-md transition-colors active:scale-[0.98]"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5b) REELS: Tarjeta de reel que se duplica de 'Tu página' -> curva punteada -> 'Tuespacio'
   + contadores '148 mil en TikTok' y '132 mil en Facebook' + corazones de línea fina
   ============================================================================ */
const FLOATING_HEARTS = [
  { id: 1, x: -16, delay: 0, scale: 0.9 },
  { id: 2, x: 4, delay: 0.16, scale: 1.05 },
  { id: 3, x: 20, delay: 0.32, scale: 0.85 },
];

export function ReelsDistributionScene({ active }: { active: boolean }) {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState<boolean>(() => Boolean(reduced));
  const [cycle, setCycle] = useState(0);
  const [tiktokCount, setTiktokCount] = useState<number>(() => (reduced ? 148 : 0));
  const [fbCount, setFbCount] = useState<number>(() => (reduced ? 132 : 0));

  useEffect(() => {
    if (entered) return;
    const el = sceneRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [entered]);

  // Contador 0 -> 148 y 0 -> 132 cuando llega el reel al perfil Tuespacio
  useEffect(() => {
    if (!entered) return;
    if (reduced) {
      setTiktokCount(148);
      setFbCount(132);
      return;
    }

    const start = performance.now() + 650;
    const duration = 950;
    let rafId = 0;

    const tick = (now: number) => {
      if (now < start) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setTiktokCount(Math.round(148 * eased));
      setFbCount(Math.round(132 * eased));
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [entered, reduced]);

  // Repite el viaje de la tarjeta de reel suavemente cada 4.4s mientras esté en pantalla
  useEffect(() => {
    if (!entered || !active || reduced) return;
    const id = window.setInterval(() => {
      setCycle((c) => c + 1);
    }, 4400);
    return () => window.clearInterval(id);
  }, [active, entered, reduced]);

  return (
    <div ref={sceneRef} className="space-y-6 select-none">
      {/* Escenario animado Tu página -> Tuespacio */}
      <div
        className="relative w-full h-[210px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg px-4 sm:px-6 flex items-center justify-between overflow-hidden"
        aria-label="Animación de un reel que sale de Tu página, se duplica y viaja hacia Tuespacio"
      >
        {/* Perfil izquierdo: Tu página */}
        <div className="relative z-10 w-[104px] sm:w-[116px] bg-white border-[1.5px] border-[#111111] rounded-lg p-2.5 flex flex-col items-center gap-2">
          <div className="w-full flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full border-[1.5px] border-[#111111] shrink-0" />
            <span className="text-[11px] font-semibold text-[#111111] truncate">
              Tu página
            </span>
          </div>
          {/* Tarjeta Reel base */}
          <div className="w-full h-[76px] rounded border border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
              <path
                d="M8 6 L18 12 L8 18 Z"
                stroke="#111111"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Línea curva punteada entre perfiles + Tarjeta duplicada viajando */}
        <div className="relative flex-1 h-full flex items-center justify-center">
          <svg
            viewBox="0 0 180 120"
            className="w-full h-[120px] overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M 6 76 Q 90 12 174 76"
              stroke="#111111"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeDasharray="4 5"
              strokeLinecap="round"
              initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={entered ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 0.85, ease: MOTION_EASE }}
            />
          </svg>

          {/* Reel duplicado viajando en arco */}
          {entered && (
            <motion.div
              key={`reel-fly-${cycle}`}
              initial={
                reduced
                  ? { x: 0, y: -16, scale: 0.9, opacity: 1 }
                  : { x: -72, y: 12, scale: 0.72, opacity: 0 }
              }
              animate={
                reduced
                  ? { x: 0, y: -16, scale: 0.9, opacity: 1 }
                  : {
                      x: [-72, 0, 72],
                      y: [12, -34, 12],
                      scale: [0.75, 1.05, 0.82],
                      opacity: [0, 1, 1, 0],
                    }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 1.55, ease: MOTION_EASE, times: [0, 0.45, 0.88, 1] }
              }
              className="pointer-events-none absolute w-10 h-14 bg-white border-[1.5px] border-[#E11D2E] rounded flex items-center justify-center z-20"
            >
              <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" aria-hidden="true">
                <path
                  d="M7 5 L15 10 L7 15 Z"
                  stroke="#E11D2E"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          )}
        </div>

        {/* Perfil derecho: Tuespacio + corazones de línea */}
        <div className="relative z-10 w-[104px] sm:w-[116px] bg-white border-[1.5px] border-[#E11D2E] rounded-lg p-2.5 flex flex-col items-center gap-2">
          {/* Corazones de línea fina que brotan al llegar */}
          {entered && !reduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 left-1/2"
            >
              {FLOATING_HEARTS.map((h) => (
                <motion.svg
                  key={`heart-${cycle}-${h.id}`}
                  viewBox="0 0 20 20"
                  className="absolute w-4 h-4 -ml-2"
                  fill="none"
                  initial={{ x: h.x, y: 10, opacity: 0, scale: 0.5 }}
                  animate={{
                    x: h.x,
                    y: [10, -18, -32],
                    opacity: [0, 1, 0],
                    scale: [0.5, h.scale, 0.8],
                  }}
                  transition={{
                    duration: 1.25,
                    delay: 1.1 + h.delay,
                    ease: 'easeOut',
                  }}
                >
                  <path
                    d="M10 16.2 C10 16.2 3.5 12 3.5 7.4 C3.5 5.4 5 4 6.9 4 C8.2 4 9.3 4.7 10 5.8 C10.7 4.7 11.8 4 13.1 4 C15 4 16.5 5.4 16.5 7.4 C16.5 12 10 16.2 10 16.2 Z"
                    stroke="#E11D2E"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </motion.svg>
              ))}
            </div>
          )}

          <div className="w-full flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-[#E11D2E] shrink-0" />
            <span className="text-[11px] font-semibold text-[#111111] truncate">
              Tuespacio
            </span>
          </div>
          <div className="w-full h-[76px] rounded border border-[#E11D2E]/30 bg-[#E11D2E]/[0.03] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
              <path
                d="M8 6 L18 12 L8 18 Z"
                stroke="#E11D2E"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Contadores de audiencia */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border border-[#EAEAEA] rounded-md px-4 py-3.5 bg-white">
          <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#111111] tabular-nums">
            {tiktokCount} mil en TikTok
          </p>
        </div>
        <div className="border border-[#EAEAEA] rounded-md px-4 py-3.5 bg-white">
          <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#111111] tabular-nums">
            {fbCount} mil en Facebook
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   6) TEMPORADA: Línea horizontal en escritorio / vertical en celular que se dibuja al entrar
   con 3 nodos que se encienden en orden
   ============================================================================ */
export function SeasonTimeline() {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState<boolean>(() => Boolean(reduced));

  useEffect(() => {
    if (entered) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [entered]);

  return (
    <div ref={ref} className="mt-10 sm:mt-14">
      {/* Escritorio: línea horizontal con 3 nodos */}
      <div className="hidden md:block">
        <div className="relative pt-1">
          {/* Línea base gris + línea animada dibujándose */}
          <svg
            viewBox="0 0 900 24"
            className="w-full h-6 overflow-visible"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1="12"
              y1="12"
              x2="888"
              y2="12"
              stroke="#EAEAEA"
              strokeWidth="1.5"
            />
            <motion.line
              x1="12"
              y1="12"
              x2="888"
              y2="12"
              stroke="#111111"
              strokeWidth="1.5"
              initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={entered ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 0.95, ease: MOTION_EASE }}
            />
          </svg>

          <div className="grid grid-cols-3 gap-10 -mt-[19px]">
            {SEASON_MILESTONES.map((item, idx) => {
              const delay = reduced ? 0 : 0.16 + idx * 0.26;
              return (
                <div key={item.month} className="flex flex-col items-start">
                  {/* Nodo que se enciende */}
                  <motion.div
                    initial={
                      reduced
                        ? { scale: 1, opacity: 1 }
                        : { scale: 0.4, opacity: 0 }
                    }
                    animate={
                      entered
                        ? { scale: 1, opacity: 1 }
                        : { scale: 0.4, opacity: 0 }
                    }
                    transition={{ ...MOTION_SPRING, stiffness: 300, damping: 22, delay }}
                    className="w-3.5 h-3.5 rounded-full bg-[#FFFFFF] border-2 border-[#E11D2E] flex items-center justify-center"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E11D2E]" />
                  </motion.div>

                  <motion.div
                    initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{ duration: 0.45, delay: delay + 0.08, ease: MOTION_EASE }}
                    className="mt-6 space-y-2"
                  >
                    <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111]">
                      {item.month}
                    </h3>
                    <p className="text-[17px] leading-[1.6] text-[#6B6B6B]">
                      {item.description}
                    </p>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Celular: línea vertical con 3 nodos */}
      <div className="md:hidden relative pl-7">
        {/* Línea vertical base + animada */}
        <svg
          viewBox="0 0 12 260"
          className="absolute left-[5px] top-2 bottom-4 w-3 h-[calc(100%-24px)] overflow-visible"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="6" y1="0" x2="6" y2="260" stroke="#EAEAEA" strokeWidth="1.5" />
          <motion.line
            x1="6"
            y1="0"
            x2="6"
            y2="260"
            stroke="#111111"
            strokeWidth="1.5"
            initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
            animate={entered ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.85, ease: MOTION_EASE }}
          />
        </svg>

        <div className="space-y-8">
          {SEASON_MILESTONES.map((item, idx) => {
            const delay = reduced ? 0 : 0.14 + idx * 0.22;
            return (
              <div key={item.month} className="relative">
                <motion.div
                  initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
                  animate={entered ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
                  transition={{ ...MOTION_SPRING, stiffness: 300, damping: 22, delay }}
                  className="absolute -left-7 top-1.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#E11D2E] flex items-center justify-center"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E11D2E]" />
                </motion.div>

                <motion.div
                  initial={reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: 8 }}
                  animate={entered ? { opacity: 1, x: 0 } : { opacity: 0, x: 8 }}
                  transition={{ duration: 0.4, delay: delay + 0.06, ease: MOTION_EASE }}
                  className="space-y-1"
                >
                  <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#111111]">
                    {item.month}
                  </h3>
                  <p className="text-[17px] leading-[1.6] text-[#6B6B6B]">
                    {item.description}
                  </p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
