import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import {
  CES_OCCUPIED,
  CES_TOTAL,
  CesPodcastExample,
  MOTION_EASE,
  MOTION_SPRING,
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
   5a) DETALLE COMPACTO DE PODCAST: Micrófono fino + 'AL AIRE' + '+170 episodios'
   ============================================================================ */
const MINI_WAVE_BARS = [
  { x: 4, h: 8, dur: '1.25s', delay: '0s' },
  { x: 9, h: 14, dur: '1.05s', delay: '0.16s' },
  { x: 31, h: 14, dur: '1.15s', delay: '0.24s' },
  { x: 36, h: 8, dur: '1.3s', delay: '0.08s' },
];

export function PodcastStudioBadge({ active }: { active: boolean }) {
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-3 sm:gap-4 px-3.5 py-2 rounded-full bg-white/95 border border-[#EAEAEA] select-none ${
        !active ? 'ces-paused' : ''
      }`}
    >
      {/* Micrófono compacto de línea fina + mini ondas */}
      <svg
        viewBox="0 0 40 32"
        className="w-8 h-6 shrink-0 overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        {MINI_WAVE_BARS.map((bar, i) => (
          <rect
            key={`mw-${i}`}
            x={bar.x}
            y={14 - bar.h / 2}
            width="2"
            height={bar.h}
            rx="1"
            fill={i === 1 || i === 2 ? '#E11D2E' : '#111111'}
            fillOpacity={i === 1 || i === 2 ? 0.85 : 0.35}
            className="ces-wave-bar"
            style={
              {
                '--ces-wave-dur': bar.dur,
                '--ces-wave-delay': bar.delay,
              } as React.CSSProperties
            }
          />
        ))}
        {/* Cápsula */}
        <rect
          x="15.5"
          y="3.5"
          width="9"
          height="15"
          rx="4.5"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.4"
        />
        <line x1="17.8" y1="8.5" x2="22.2" y2="8.5" stroke="#111111" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.45" />
        <line x1="17.5" y1="11.5" x2="22.5" y2="11.5" stroke="#E11D2E" strokeWidth="1.3" strokeLinecap="round" />
        {/* Arco + pedestal */}
        <path
          d="M12.5 13 C12.5 19.2 15.8 22.8 20 22.8 C24.2 22.8 27.5 19.2 27.5 13"
          stroke="#111111"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line x1="20" y1="22.8" x2="20" y2="28" stroke="#111111" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="15.5" y1="28" x2="24.5" y2="28" stroke="#111111" strokeWidth="1.4" strokeLinecap="round" />
      </svg>

      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#111111]">
        <span className="w-2 h-2 rounded-full bg-[#E11D2E] ces-rec-blink" />
        <span>AL AIRE</span>
      </span>

      <span aria-hidden="true" className="w-px h-3.5 bg-[#EAEAEA]" />

      <span className="text-[13px] font-semibold text-[#111111] tabular-nums">
        +170 episodios
      </span>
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
  episode: CesPodcastExample | null;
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
   5b) REELS: Escena más grande y pulida Tu página -> Tuespacio
   + cifras grandes '148 mil' (TikTok) y '132 mil' (Facebook) con 'mil' en serif itálica roja
   ============================================================================ */
const FLOATING_HEARTS = [
  { id: 1, x: -22, delay: 0, scale: 0.92 },
  { id: 2, x: 2, delay: 0.14, scale: 1.12 },
  { id: 3, x: 24, delay: 0.28, scale: 0.88 },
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
      { threshold: 0.2 }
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

    const start = performance.now() + 550;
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

  // Repite el viaje de la tarjeta de reel suavemente cada 4.2s mientras esté en pantalla
  useEffect(() => {
    if (!entered || !active || reduced) return;
    const id = window.setInterval(() => {
      setCycle((c) => c + 1);
    }, 4200);
    return () => window.clearInterval(id);
  }, [active, entered, reduced]);

  return (
    <div
      ref={sceneRef}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center select-none"
    >
      {/* Escenario animado más grande y pulido: Tu página -> Tuespacio */}
      <div
        className="lg:col-span-7 relative w-full h-[238px] sm:h-[280px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl px-4 sm:px-8 flex items-center justify-between overflow-hidden"
        aria-label="Animación de un reel que sale de Tu página, se duplica y viaja hacia Tuespacio"
      >
        {/* Perfil izquierdo: Tu página */}
        <div className="relative z-10 w-[108px] sm:w-[148px] bg-white border-[1.5px] border-[#111111] rounded-xl p-2.5 sm:p-3.5 flex flex-col gap-2.5">
          <div className="w-full flex items-center gap-2">
            <span className="w-5 h-5 rounded-full border-[1.5px] border-[#111111] shrink-0 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
            </span>
            <span className="text-[11px] sm:text-[13px] font-semibold text-[#111111] truncate">
              Tu página
            </span>
          </div>
          {/* Tarjeta Reel vertical 9:16 */}
          <div className="relative w-full h-[98px] sm:h-[124px] rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] flex flex-col items-center justify-center gap-2 overflow-hidden">
            <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7" fill="none" aria-hidden="true">
              <path
                d="M8.5 6.5 L18 12 L8.5 17.5 Z"
                stroke="#111111"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <div className="absolute inset-x-2.5 bottom-2.5 h-[2px] rounded-full bg-[#111111]/12 overflow-hidden">
              <div className="h-full w-1/2 bg-[#111111]/45 rounded-full" />
            </div>
          </div>
        </div>

        {/* Trayectoria curva punteada + Tarjeta duplicada viajando en arco */}
        <div className="relative flex-1 h-full flex items-center justify-center">
          <svg
            viewBox="0 0 220 140"
            className="w-full h-[140px] overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M 6 88 Q 110 10 214 88"
              stroke="#111111"
              strokeOpacity="0.32"
              strokeWidth="1.5"
              strokeDasharray="4 5"
              strokeLinecap="round"
              initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={entered ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 0.85, ease: MOTION_EASE }}
            />
            {/* Punta direccional en llegada */}
            <motion.path
              d="M 206 79 L 214 88 L 204 91"
              stroke="#E11D2E"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? { opacity: 1 } : { opacity: 0 }}
              animate={entered ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.35, delay: 0.65 }}
            />
          </svg>

          {/* Reel duplicado viajando en arco */}
          {entered && (
            <motion.div
              key={`reel-fly-${cycle}`}
              initial={
                reduced
                  ? { x: 0, y: -22, scale: 1, opacity: 1 }
                  : { x: -86, y: 18, scale: 0.72, opacity: 0, rotate: -6 }
              }
              animate={
                reduced
                  ? { x: 0, y: -22, scale: 1, opacity: 1 }
                  : {
                      x: [-86, 0, 86],
                      y: [18, -42, 18],
                      scale: [0.75, 1.08, 0.84],
                      rotate: [-6, 0, 6],
                      opacity: [0, 1, 1, 0],
                    }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 1.65, ease: MOTION_EASE, times: [0, 0.45, 0.88, 1] }
              }
              className="pointer-events-none absolute w-11 h-[62px] sm:w-14 sm:h-[78px] bg-white border-[1.5px] border-[#E11D2E] rounded-lg flex flex-col items-center justify-center z-20"
            >
              <svg viewBox="0 0 20 20" className="w-5 h-5" fill="none" aria-hidden="true">
                <path
                  d="M7 5 L15 10 L7 15 Z"
                  stroke="#E11D2E"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="mt-1.5 w-6 sm:w-7 h-[2px] rounded-full bg-[#E11D2E]/35" />
            </motion.div>
          )}
        </div>

        {/* Perfil derecho: Tuespacio + pulso de llegada + corazones de línea */}
        <motion.div
          key={`dest-card-${cycle}`}
          animate={
            entered && !reduced
              ? { scale: [1, 1, 1.035, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 1.9, times: [0, 0.72, 0.86, 1], ease: MOTION_EASE }}
          className="relative z-10 w-[108px] sm:w-[148px] bg-white border-[1.5px] border-[#E11D2E] rounded-xl p-2.5 sm:p-3.5 flex flex-col gap-2.5"
        >
          {/* Corazones de línea fina que brotan al llegar */}
          {entered && !reduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3.5 left-1/2"
            >
              {FLOATING_HEARTS.map((h) => (
                <motion.svg
                  key={`heart-${cycle}-${h.id}`}
                  viewBox="0 0 20 20"
                  className="absolute w-4 h-4 sm:w-5 sm:h-5 -ml-2"
                  fill="none"
                  initial={{ x: h.x, y: 12, opacity: 0, scale: 0.5 }}
                  animate={{
                    x: h.x,
                    y: [12, -20, -38],
                    opacity: [0, 1, 0],
                    scale: [0.5, h.scale, 0.85],
                  }}
                  transition={{
                    duration: 1.3,
                    delay: 1.18 + h.delay,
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

          <div className="w-full flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#E11D2E] shrink-0" />
            <span className="text-[11px] sm:text-[13px] font-semibold text-[#111111] truncate">
              Tuespacio
            </span>
          </div>
          <div className="relative w-full h-[98px] sm:h-[124px] rounded-lg border border-[#E11D2E]/30 bg-[#E11D2E]/[0.03] flex flex-col items-center justify-center gap-2 overflow-hidden">
            <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7" fill="none" aria-hidden="true">
              <path
                d="M8.5 6.5 L18 12 L8.5 17.5 Z"
                stroke="#E11D2E"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <div className="absolute inset-x-2.5 bottom-2.5 h-[2px] rounded-full bg-[#E11D2E]/15 overflow-hidden">
              <div className="h-full w-2/3 bg-[#E11D2E] rounded-full" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Dos cifras grandes con 'mil' en serif itálica roja */}
      <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-6 lg:gap-0 lg:divide-y lg:divide-[#EAEAEA]">
        <div className="lg:pb-7">
          <p
            className="font-sans font-bold tracking-[-0.03em] leading-none text-[#111111] tabular-nums"
            style={{ fontSize: 'clamp(2.5rem, 4.8vw, 3.85rem)' }}
          >
            {tiktokCount}{' '}
            <em className="font-editorial italic font-normal text-[#E11D2E] text-[1.12em]">
              mil
            </em>
          </p>
          <p className="mt-2.5 text-[15px] font-medium text-[#6B6B6B]">
            TikTok
          </p>
        </div>

        <div className="lg:pt-7">
          <p
            className="font-sans font-bold tracking-[-0.03em] leading-none text-[#111111] tabular-nums"
            style={{ fontSize: 'clamp(2.5rem, 4.8vw, 3.85rem)' }}
          >
            {fbCount}{' '}
            <em className="font-editorial italic font-normal text-[#E11D2E] text-[1.12em]">
              mil
            </em>
          </p>
          <p className="mt-2.5 text-[15px] font-medium text-[#6B6B6B]">
            Facebook
          </p>
        </div>
      </div>
    </div>
  );
}
