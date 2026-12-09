import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  CES_EASE,
  DESKTOP_SPECIALTY_ROWS,
  DiagnosticPanelKey,
  MOBILE_SPECIALTY_ROWS,
  REEL_SLIDES,
  SpecialtyRowConfig,
  SpecialtyToken,
} from './cesData';

/* ============================================================================
   1. ARCHITECTURAL REGISTRATION GRID & CORNER CROSSHAIRS (1px @ 8% opacity)
   ============================================================================ */
export function RegistrationGrid({ tone = 'dark' }: { tone?: 'dark' | 'paper' | 'crimson' }) {
  const lineClass =
    tone === 'paper'
      ? 'bg-black/[0.08]'
      : tone === 'crimson'
        ? 'bg-black/[0.12]'
        : 'bg-white/[0.08]';

  const crossClass =
    tone === 'paper'
      ? 'text-black/35'
      : tone === 'crimson'
        ? 'text-black/45'
        : 'text-white/30';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Visible 4-column architectural hairline rails */}
      <div className="max-w-[1360px] mx-auto h-full px-5 sm:px-8 relative">
        <span className={`absolute top-0 bottom-0 left-5 sm:left-8 w-px ${lineClass}`} />
        <span className={`hidden md:block absolute top-0 bottom-0 left-1/3 w-px ${lineClass}`} />
        <span className={`hidden md:block absolute top-0 bottom-0 left-2/3 w-px ${lineClass}`} />
        <span className={`absolute top-0 bottom-0 right-5 sm:right-8 w-px ${lineClass}`} />

        {/* Corner Registration Crosshairs (+) */}
        <span className={`absolute top-4 left-3.5 sm:left-6.5 font-mono text-[11px] leading-none ${crossClass}`}>
          +
        </span>
        <span className={`absolute top-4 right-3.5 sm:right-6.5 font-mono text-[11px] leading-none ${crossClass}`}>
          +
        </span>
        <span className={`absolute bottom-4 left-3.5 sm:left-6.5 font-mono text-[11px] leading-none ${crossClass}`}>
          +
        </span>
        <span className={`absolute bottom-4 right-3.5 sm:right-6.5 font-mono text-[11px] leading-none ${crossClass}`}>
          +
        </span>
      </div>
    </div>
  );
}

export function SectionFolioBar({
  index,
  code,
  label,
  tone = 'dark',
}: {
  index: string;
  code: string;
  label: string;
  tone?: 'dark' | 'paper' | 'crimson';
}) {
  const borderClass =
    tone === 'paper'
      ? 'border-black/15 text-black/60'
      : tone === 'crimson'
        ? 'border-black/25 text-black/75'
        : 'border-white/12 text-neutral-400';

  const accentClass =
    tone === 'crimson' ? 'text-black font-bold' : 'text-[#E11D2E] font-semibold';

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b font-mono text-[11px] tracking-[0.2em] uppercase ${borderClass}`}
    >
      <div className="flex items-center gap-4">
        <span className={accentClass}>{index}</span>
        <span>{code}</span>
      </div>
      <span>{label}</span>
    </div>
  );
}

/* ============================================================================
   2. MAGNETIC BUTTON WRAPPER (Desktop fine-pointer only)
   ============================================================================ */
export function MagneticWrap({
  children,
  enabled,
  strength = 0.25,
  className = '',
}: {
  children: React.ReactNode;
  enabled: boolean;
  strength?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.45 });

  const active = enabled && !prefersReduced;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-11, Math.min(11, dx)));
    y.set(Math.max(-8, Math.min(8, dy)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={active ? { x: sx, y: sy } : undefined}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* ============================================================================
   3. SPRING METRIC COUNTER (Supports decimals like 6.1 and integers)
   ============================================================================ */
export function SpringMetricNumber({
  target,
  active,
  decimals = 0,
}: {
  target: number;
  active: boolean;
  decimals?: number;
}) {
  const prefersReduced = useReducedMotion();
  const mv = useMotionValue(prefersReduced ? target : 0);
  const spring = useSpring(mv, { stiffness: 52, damping: 16, mass: 1 });
  const [display, setDisplay] = useState(
    prefersReduced ? target.toFixed(decimals) : (0).toFixed(decimals)
  );

  useEffect(() => {
    if (prefersReduced) {
      mv.set(target);
      setDisplay(target.toFixed(decimals));
      return;
    }
    if (active) {
      mv.set(target);
    }
  }, [active, decimals, mv, prefersReduced, target]);

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      const clamped = Math.min(target, Math.max(0, latest));
      setDisplay(decimals > 0 ? clamped.toFixed(decimals) : String(Math.round(clamped)));
    });
    return () => unsub();
  }, [decimals, spring, target]);

  return <span className="tabular-nums">{display}</span>;
}

/* ============================================================================
   4. DUAL-LAYER LENS SPECIALTY WALL (Blurred Base + 180px Crisp Red Lens)
   ============================================================================ */
function SpecialtyRowsStack({
  rows,
  mode,
}: {
  rows: SpecialtyRowConfig[];
  mode: 'blurred' | 'lens';
}) {
  const renderToken = (token: SpecialtyToken, key: string) => {
    if (mode === 'lens') {
      switch (token.variant) {
        case 'serif-italic':
        case 'crimson-serif':
          return (
            <span key={key} className="font-editorial italic font-normal text-[#FF2438]">
              {token.label}
            </span>
          );
        case 'mono-caps':
          return (
            <span
              key={key}
              className="font-mono uppercase font-semibold tracking-[0.26em] text-[0.54em] text-[#FF2438]"
            >
              {token.label}
            </span>
          );
        case 'stroke-white':
        case 'stroke-crimson':
          return (
            <span
              key={key}
              className="font-display font-extrabold tracking-[-0.03em] text-transparent"
              style={{ WebkitTextStroke: '1.4px #FF2438' }}
            >
              {token.label}
            </span>
          );
        default:
          return (
            <span key={key} className="font-display font-extrabold tracking-[-0.04em] text-[#FF2438]">
              {token.label}
            </span>
          );
      }
    }

    switch (token.variant) {
      case 'serif-italic':
        return (
          <span key={key} className="font-editorial italic font-normal text-white">
            {token.label}
          </span>
        );
      case 'sans-bold':
        return (
          <span key={key} className="font-display font-extrabold tracking-[-0.04em] text-white">
            {token.label}
          </span>
        );
      case 'mono-caps':
        return (
          <span
            key={key}
            className="font-mono uppercase font-medium tracking-[0.26em] text-[0.54em] text-white/90"
          >
            {token.label}
          </span>
        );
      case 'stroke-white':
        return (
          <span
            key={key}
            className="font-display font-extrabold tracking-[-0.03em] text-transparent"
            style={{ WebkitTextStroke: '1.2px rgba(255, 255, 255, 0.72)' }}
          >
            {token.label}
          </span>
        );
      case 'crimson-serif':
        return (
          <span key={key} className="font-editorial italic font-normal text-[#FF2438]">
            {token.label}
          </span>
        );
      case 'stroke-crimson':
        return (
          <span
            key={key}
            className="font-display font-extrabold tracking-[-0.03em] text-transparent"
            style={{ WebkitTextStroke: '1.2px rgba(225, 29, 46, 0.78)' }}
          >
            {token.label}
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col justify-between h-full gap-0.5 sm:gap-1">
      {rows.map((row) => {
        const trackClass =
          row.direction === 'left' ? 'ces-marquee-track-left' : 'ces-marquee-track-right';

        return (
          <div
            key={`${mode}-${row.id}`}
            className="flex overflow-hidden whitespace-nowrap leading-[0.95]"
            style={{
              opacity: mode === 'lens' ? 0.92 : row.opacity,
              fontSize: row.size,
            }}
          >
            {[0, 1].map((dup) => (
              <div
                key={`${mode}-${row.id}-t-${dup}`}
                className={`${trackClass} gap-5 sm:gap-7 pr-5 sm:pr-7`}
                style={{ '--ces-dur': `${row.duration}s` } as React.CSSProperties}
              >
                {row.tokens.map((token, idx) => (
                  <span
                    key={`${mode}-${row.id}-${dup}-${idx}`}
                    className="inline-flex items-baseline gap-5 sm:gap-7"
                  >
                    {renderToken(token, `tk-${mode}-${row.id}-${dup}-${idx}`)}
                    <span className="text-[0.34em] text-[#E11D2E] align-middle">·</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function LensSpecialtyWall({
  isDesktop,
  stageRef,
  parallaxRef,
  paused,
}: {
  isDesktop: boolean;
  stageRef: React.RefObject<HTMLElement | null>;
  parallaxRef: React.RefObject<HTMLDivElement | null>;
  paused: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const lensLayerRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);

  const rows = useMemo(
    () => (isDesktop ? DESKTOP_SPECIALTY_ROWS : MOBILE_SPECIALTY_ROWS),
    [isDesktop]
  );

  // Desktop cursor tracking / Mobile slow organic examination orbit
  useEffect(() => {
    const stage = stageRef.current;
    const lensLayer = lensLayerRef.current;
    const reticle = reticleRef.current;
    if (!stage || !lensLayer || !reticle) return;

    const setCoords = (xPx: number, yPx: number) => {
      const mask = `radial-gradient(circle 92px at ${xPx.toFixed(1)}px ${yPx.toFixed(
        1
      )}px, #000 0%, #000 72%, transparent 100%)`;
      lensLayer.style.webkitMaskImage = mask;
      lensLayer.style.maskImage = mask;
      reticle.style.transform = `translate3d(${(xPx - 92).toFixed(1)}px, ${(
        yPx - 92
      ).toFixed(1)}px, 0)`;
    };

    const rect = stage.getBoundingClientRect();
    let cx = rect.width * 0.68;
    let cy = rect.height * 0.42;
    let tx = cx;
    let ty = cy;
    setCoords(cx, cy);

    if (prefersReduced || paused) return;

    let rafId = 0;

    if (isDesktop) {
      const onMove = (e: PointerEvent) => {
        const b = stage.getBoundingClientRect();
        tx = e.clientX - b.left;
        ty = e.clientY - b.top;
      };
      const onLeave = () => {
        const b = stage.getBoundingClientRect();
        tx = b.width * 0.72;
        ty = b.height * 0.42;
      };

      const loop = () => {
        cx += (tx - cx) * 0.12;
        cy += (ty - cy) * 0.12;
        setCoords(cx, cy);
        rafId = requestAnimationFrame(loop);
      };

      stage.addEventListener('pointermove', onMove, { passive: true });
      stage.addEventListener('pointerleave', onLeave);
      rafId = requestAnimationFrame(loop);

      return () => {
        stage.removeEventListener('pointermove', onMove);
        stage.removeEventListener('pointerleave', onLeave);
        cancelAnimationFrame(rafId);
      };
    }

    // Mobile: gentle autonomous figure-eight examination orbit
    const start = performance.now();
    const orbit = (now: number) => {
      const b = stage.getBoundingClientRect();
      const t = (now - start) * 0.00045;
      const x = b.width * (0.5 + 0.28 * Math.sin(t));
      const y = b.height * (0.42 + 0.22 * Math.sin(t * 2));
      setCoords(x, y);
      rafId = requestAnimationFrame(orbit);
    };
    rafId = requestAnimationFrame(orbit);
    return () => cancelAnimationFrame(rafId);
  }, [isDesktop, paused, prefersReduced, stageRef]);

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReduced ? 0.01 : 0.9, ease: CES_EASE }}
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${
        paused ? 'ces-offscreen' : ''
      }`}
    >
      <div ref={parallaxRef} className="absolute -inset-y-8 inset-x-0">
        {/* Layer 1: Blurred Base Wall */}
        <div className="absolute inset-0" style={{ filter: 'blur(3px)' }}>
          <SpecialtyRowsStack rows={rows} mode="blurred" />
        </div>

        {/* Layer 2: Crisp Crimson Magnifying Lens Copy (masked to ~184px circle) */}
        <div
          ref={lensLayerRef}
          className="absolute inset-0"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle 92px at 68% 42%, #000 0%, #000 72%, transparent 100%)',
            maskImage:
              'radial-gradient(circle 92px at 68% 42%, #000 0%, #000 72%, transparent 100%)',
          }}
        >
          <SpecialtyRowsStack rows={rows} mode="lens" />
        </div>
      </div>

      {/* Surgical Magnifying Reticle Ring */}
      <div
        ref={reticleRef}
        className="absolute top-0 left-0 w-[184px] h-[184px] rounded-full border border-[#FF2438]/40 bg-[#E11D2E]/[0.04] pointer-events-none"
      >
        <span className="absolute top-1/2 left-0 w-2.5 h-px bg-[#FF2438]/70 -translate-y-1/2" />
        <span className="absolute top-1/2 right-0 w-2.5 h-px bg-[#FF2438]/70 -translate-y-1/2" />
        <span className="absolute left-1/2 top-0 h-2.5 w-px bg-[#FF2438]/70 -translate-x-1/2" />
        <span className="absolute left-1/2 bottom-0 h-2.5 w-px bg-[#FF2438]/70 -translate-x-1/2" />
        <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-[0.22em] text-[#FF2438]/80 whitespace-nowrap">
          LENTE · DX
        </span>
      </div>
    </motion.div>
  );
}

/* ============================================================================
   5. RUBBER INK STAMP ('5/12 OCUPADOS') + 12 HAND-DRAWN SVG X CHECKBOXES
   ============================================================================ */
export function RubberInkStamp({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={
        prefersReduced
          ? { scale: 1, rotate: -11, opacity: 1 }
          : { scale: 2.15, rotate: -24, opacity: 0 }
      }
      animate={
        active
          ? { scale: 1, rotate: -11, opacity: 1 }
          : {
              scale: prefersReduced ? 1 : 2.15,
              rotate: prefersReduced ? -11 : -24,
              opacity: prefersReduced ? 1 : 0,
            }
      }
      transition={
        prefersReduced
          ? { duration: 0.01 }
          : {
              duration: 0.42,
              ease: [0.22, 1, 0.36, 1],
            }
      }
      className="relative w-44 h-44 sm:w-52 sm:h-52 shrink-0 select-none"
      aria-label="Sello: 5 de 12 ocupados"
    >
      <svg viewBox="0 0 220 220" className="w-full h-full overflow-visible">
        <defs>
          <filter id="ces-ink-grunge" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.09"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.1"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <path
            id="ces-stamp-top-arc"
            d="M 32,110 A 78,78 0 1,1 188,110"
          />
          <path
            id="ces-stamp-bottom-arc"
            d="M 188,110 A 78,78 0 1,1 32,110"
          />
        </defs>

        <g filter="url(#ces-ink-grunge)" opacity="0.92">
          {/* Outer double rubber ring */}
          <circle
            cx="110"
            cy="110"
            r="98"
            fill="rgba(225, 29, 46, 0.04)"
            stroke="#C81424"
            strokeWidth="4.5"
          />
          <circle
            cx="110"
            cy="110"
            r="89"
            fill="none"
            stroke="#C81424"
            strokeWidth="1.5"
            strokeDasharray="6 3"
          />
          <circle
            cx="110"
            cy="110"
            r="60"
            fill="none"
            stroke="#C81424"
            strokeWidth="1.4"
          />

          {/* Curved clinical ring text */}
          <text
            fill="#C81424"
            fontSize="10.5"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontWeight="700"
            letterSpacing="3.2"
          >
            <textPath href="#ces-stamp-top-arc" startOffset="50%" textAnchor="middle">
              EXPEDIENTE CES · 2027
            </textPath>
          </text>
          <text
            fill="#C81424"
            fontSize="10"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontWeight="700"
            letterSpacing="3"
          >
            <textPath href="#ces-stamp-bottom-arc" startOffset="50%" textAnchor="middle">
              CUPO VERIFICADO
            </textPath>
          </text>

          {/* Center Stamp Banner */}
          <line x1="56" y1="86" x2="164" y2="86" stroke="#C81424" strokeWidth="1.5" />
          <line x1="56" y1="136" x2="164" y2="136" stroke="#C81424" strokeWidth="1.5" />
          <text
            x="110"
            y="112"
            textAnchor="middle"
            fill="#C81424"
            fontSize="30"
            fontWeight="800"
            fontFamily="Poppins, sans-serif"
            letterSpacing="-1"
          >
            5/12
          </text>
          <text
            x="110"
            y="129"
            textAnchor="middle"
            fill="#C81424"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            letterSpacing="2.4"
          >
            OCUPADOS
          </text>
        </g>
      </svg>
    </motion.div>
  );
}

export function ClinicalSlotBoxes({
  total,
  occupied,
  active,
}: {
  total: number;
  occupied: number;
  active: boolean;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-label={`${occupied} de ${total} casillas marcadas como ocupadas`}
      className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 sm:gap-3"
    >
      {Array.from({ length: total }, (_, idx) => {
        const isTaken = idx < occupied;
        const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
        return (
          <div
            key={`slot-box-${idx}`}
            className={`relative aspect-square border flex flex-col items-start justify-between p-2 transition-colors ${
              isTaken
                ? 'border-[#C81424]/70 bg-[#C81424]/[0.05]'
                : 'border-black/25 bg-transparent'
            }`}
          >
            <span className="font-mono text-[10px] tracking-[0.14em] text-black/45">
              {num}
            </span>

            {isTaken ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                fill="none"
                className="absolute inset-0 w-full h-full p-2.5"
              >
                <motion.path
                  d="M7 9 C14 16, 24 25, 33 32"
                  stroke="#C81424"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  initial={{ pathLength: prefersReduced ? 1 : 0 }}
                  animate={{ pathLength: active ? 1 : prefersReduced ? 1 : 0 }}
                  transition={{
                    duration: prefersReduced ? 0.01 : 0.35,
                    delay: prefersReduced ? 0 : 0.32 + idx * 0.11,
                    ease: CES_EASE,
                  }}
                />
                <motion.path
                  d="M32 7 C24 15, 15 24, 8 33"
                  stroke="#C81424"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  initial={{ pathLength: prefersReduced ? 1 : 0 }}
                  animate={{ pathLength: active ? 1 : prefersReduced ? 1 : 0 }}
                  transition={{
                    duration: prefersReduced ? 0.01 : 0.35,
                    delay: prefersReduced ? 0 : 0.44 + idx * 0.11,
                    ease: CES_EASE,
                  }}
                />
              </svg>
            ) : (
              <span className="self-end font-mono text-[9px] uppercase tracking-[0.12em] text-black/35">
                Libre
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
   6. 5 FINE-LINE ANIMATED MICRO-ILLUSTRATIONS (Diagnóstico -> Qué incluye)
   ============================================================================ */
export function DiagnosticIllustration({
  kind,
  active,
}: {
  kind: DiagnosticPanelKey;
  active: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const baseInit = prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.25 };
  const baseAnim = active ? { pathLength: 1, opacity: 1 } : baseInit;

  if (kind === 'calendar') {
    const filledDays = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26];
    return (
      <svg viewBox="0 0 320 230" fill="none" className="w-full max-w-[340px] h-auto">
        <rect x="16" y="24" width="288" height="190" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
        <line x1="16" y1="62" x2="304" y2="62" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
        <text x="30" y="48" fill="rgba(255,255,255,0.55)" fontSize="10" fontFamily="monospace" letterSpacing="2">
          PLAN EDITORIAL · ENE–MAR
        </text>
        <circle cx="282" cy="43" r="4" fill="#FF2438" />
        {Array.from({ length: 28 }, (_, i) => {
          const col = i % 7;
          const row = Math.floor(i / 7);
          const x = 28 + col * 38;
          const y = 76 + row * 32;
          const isFilled = filledDays.includes(i);
          return (
            <motion.rect
              key={`cal-${i}`}
              x={x}
              y={y}
              width="28"
              height="22"
              stroke={isFilled ? '#FF2438' : 'rgba(255,255,255,0.14)'}
              strokeWidth="1.1"
              fill={isFilled ? 'rgba(225,29,46,0.24)' : 'transparent'}
              initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0.25, scale: 0.85 }}
              animate={
                active
                  ? { opacity: 1, scale: 1 }
                  : { opacity: prefersReduced ? 1 : 0.25, scale: prefersReduced ? 1 : 0.85 }
              }
              transition={{
                duration: 0.45,
                delay: prefersReduced ? 0 : isFilled ? 0.08 + (i % 7) * 0.06 : 0.02,
                ease: CES_EASE,
              }}
            />
          );
        })}
      </svg>
    );
  }

  if (kind === 'grid12') {
    const labels = [
      'REEL', 'FOTO', 'DISEÑO', 'REEL',
      'DISEÑO', 'REEL', 'FOTO', 'REEL',
      'FOTO', 'DISEÑO', 'REEL', 'FOTO',
    ];
    return (
      <svg viewBox="0 0 320 230" fill="none" className="w-full max-w-[340px] h-auto">
        {labels.map((lbl, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const x = 18 + col * 73;
          const y = 18 + row * 66;
          const isReel = lbl === 'REEL';
          return (
            <motion.g
              key={`g12-${idx}`}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0.15 }}
              animate={{ opacity: active ? 1 : prefersReduced ? 1 : 0.15 }}
              transition={{
                duration: 0.45,
                delay: prefersReduced ? 0 : idx * 0.06,
                ease: CES_EASE,
              }}
            >
              <rect
                x={x}
                y={y}
                width="64"
                height="56"
                stroke={isReel ? '#FF2438' : 'rgba(255,255,255,0.24)'}
                strokeWidth="1.2"
                fill={isReel ? 'rgba(225,29,46,0.14)' : 'rgba(255,255,255,0.02)'}
              />
              <text
                x={x + 8}
                y={y + 18}
                fill={isReel ? '#FF2438' : 'rgba(255,255,255,0.45)'}
                fontSize="8.5"
                fontFamily="monospace"
              >
                {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
              </text>
              <text
                x={x + 8}
                y={y + 44}
                fill="rgba(255,255,255,0.85)"
                fontSize="8.5"
                fontFamily="monospace"
                letterSpacing="1"
              >
                {lbl}
              </text>
            </motion.g>
          );
        })}
      </svg>
    );
  }

  if (kind === 'clapper') {
    return (
      <svg viewBox="0 0 320 230" fill="none" className="w-full max-w-[340px] h-auto">
        {/* Clapper top hinged bar */}
        <motion.g
          style={{ transformOrigin: '36px 76px' }}
          initial={prefersReduced ? { rotate: 0 } : { rotate: -18 }}
          animate={active ? { rotate: [0, -16, 0] } : { rotate: prefersReduced ? 0 : -18 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.9, delay: 0.15, ease: CES_EASE }}
        >
          <rect x="36" y="48" width="248" height="28" stroke="#FF2438" strokeWidth="1.4" fill="rgba(225,29,46,0.12)" />
          {[0, 1, 2, 3, 4].map((s) => (
            <line
              key={`stripe-${s}`}
              x1={66 + s * 44}
              y1="48"
              x2={50 + s * 44}
              y2="76"
              stroke="#FF2438"
              strokeWidth="1.4"
            />
          ))}
        </motion.g>
        {/* Clapper body */}
        <rect x="36" y="76" width="248" height="126" stroke="rgba(255,255,255,0.28)" strokeWidth="1.3" />
        <line x1="36" y1="116" x2="284" y2="116" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <line x1="160" y1="116" x2="160" y2="202" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <text x="52" y="101" fill="rgba(255,255,255,0.7)" fontSize="10.5" fontFamily="monospace" letterSpacing="2">
          RODAJE · EXPEDIENTE CES
        </text>
        <text x="52" y="154" fill="#FFFFFF" fontSize="26" fontWeight="700" fontFamily="Poppins, sans-serif">
          2h 30
        </text>
        <text x="52" y="176" fill="rgba(255,255,255,0.45)" fontSize="9.5" fontFamily="monospace" letterSpacing="1.6">
          SESIÓN EN SITIO
        </text>
        <text x="176" y="154" fill="#FF2438" fontSize="26" fontWeight="700" fontFamily="Poppins, sans-serif">
          45 d
        </text>
        <text x="176" y="176" fill="rgba(255,255,255,0.45)" fontSize="9.5" fontFamily="monospace" letterSpacing="1.6">
          CADA CICLO
        </text>
      </svg>
    );
  }

  if (kind === 'target') {
    return (
      <svg viewBox="0 0 320 230" fill="none" className="w-full max-w-[340px] h-auto">
        <line x1="160" y1="14" x2="160" y2="216" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <line x1="32" y1="115" x2="288" y2="115" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {[86, 58, 30].map((r, i) => (
          <motion.circle
            key={`ring-${r}`}
            cx="160"
            cy="115"
            r={r}
            stroke={i === 2 ? '#FF2438' : 'rgba(255,255,255,0.26)'}
            strokeWidth={i === 2 ? '1.6' : '1.1'}
            strokeDasharray={i === 0 ? '4 4' : undefined}
            initial={baseInit}
            animate={baseAnim}
            transition={{ duration: 0.85, delay: prefersReduced ? 0 : i * 0.14, ease: CES_EASE }}
          />
        ))}
        <circle cx="160" cy="115" r="4.5" fill="#FF2438" />
        {/* Tabasco Zone Markers */}
        <text x="174" y="109" fill="#FFFFFF" fontSize="9.5" fontFamily="monospace" letterSpacing="1.4">
          VILLAHERMOSA
        </text>
        <text x="34" y="52" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="monospace" letterSpacing="1.2">
          TABASCO 2000 · +5 KM
        </text>
        <text x="198" y="196" fill="#FF2438" fontSize="9" fontFamily="monospace" letterSpacing="1.2">
          EDAD · INTERESES
        </text>
      </svg>
    );
  }

  // report
  return (
    <svg viewBox="0 0 320 230" fill="none" className="w-full max-w-[340px] h-auto">
      <line x1="28" y1="194" x2="296" y2="194" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
      <line x1="28" y1="30" x2="28" y2="194" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
      {/* Meta pactada dashed line */}
      <line x1="28" y1="78" x2="296" y2="78" stroke="rgba(255,255,255,0.28)" strokeWidth="1" strokeDasharray="4 4" />
      <text x="196" y="70" fill="rgba(255,255,255,0.55)" fontSize="9" fontFamily="monospace" letterSpacing="1.5">
        META PACTADA
      </text>
      <motion.path
        d="M 36 180 C 88 172, 118 142, 162 124 C 204 106, 240 68, 286 44"
        stroke="#FF2438"
        strokeWidth="2.4"
        strokeLinecap="round"
        initial={baseInit}
        animate={baseAnim}
        transition={{ duration: prefersReduced ? 0.01 : 1.05, ease: CES_EASE }}
      />
      <motion.circle
        cx="286"
        cy="44"
        r="5"
        fill="#FF2438"
        initial={prefersReduced ? { scale: 1 } : { scale: 0 }}
        animate={{ scale: active ? 1 : prefersReduced ? 1 : 0 }}
        transition={{ duration: 0.4, delay: prefersReduced ? 0 : 0.85, ease: CES_EASE }}
      />
      <text x="42" y="212" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="monospace">ENE</text>
      <text x="150" y="212" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="monospace">FEB</text>
      <text x="266" y="212" fill="#FF2438" fontSize="9" fontFamily="monospace">MAR</text>
    </svg>
  );
}

/* ============================================================================
   7. HANDWRITTEN SVG SIGNATURE ("Tuespacio") FOR RX PRESCRIPTION
   ============================================================================ */
export function TuespacioSignature({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();

  return (
    <svg
      viewBox="0 0 280 92"
      fill="none"
      aria-label="Firma manuscrita Tuespacio"
      className="w-48 sm:w-56 h-auto"
    >
      {/* Flowing calligraphic 'T' + cursive 'uespacio' stroke */}
      <motion.path
        d="M 16 26 C 42 18, 72 16, 98 18 M 56 20 C 48 42, 42 64, 38 78 M 62 56 C 68 42, 76 42, 74 56 C 72 64, 82 64, 88 52 C 94 42, 102 44, 98 56 C 95 62, 106 62, 114 52 C 122 44, 128 48, 124 58 C 120 66, 134 62, 142 50 C 146 44, 146 72, 140 82 M 144 52 C 152 44, 162 46, 160 56 C 158 64, 168 62, 176 52 C 184 44, 192 46, 188 58 C 184 66, 198 64, 206 52 C 212 44, 218 48, 214 58 C 212 64, 224 62, 234 54 C 242 48, 250 50, 246 58 C 244 64, 256 60, 264 52"
        stroke="#0B0B0D"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: prefersReduced ? 1 : 0 }}
        animate={{ pathLength: active ? 1 : prefersReduced ? 1 : 0 }}
        transition={{ duration: prefersReduced ? 0.01 : 1.4, ease: CES_EASE }}
      />
      {/* Signature crimson flourish underline */}
      <motion.path
        d="M 28 84 C 98 76, 184 74, 258 78"
        stroke="#C81424"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: prefersReduced ? 1 : 0 }}
        animate={{ pathLength: active ? 1 : prefersReduced ? 1 : 0 }}
        transition={{ duration: prefersReduced ? 0.01 : 0.7, delay: prefersReduced ? 0 : 1.05, ease: CES_EASE }}
      />
    </svg>
  );
}

/* ============================================================================
   8. REALISTIC PHONE MOCKUP CYCLING 6 KINETIC-TYPOGRAPHY REELS
   ============================================================================ */
export function ContentReelsShowcase({ paused }: { paused: boolean }) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (prefersReduced || paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % REEL_SLIDES.length);
    }, 3900);
    return () => window.clearInterval(id);
  }, [paused, prefersReduced]);

  const current = REEL_SLIDES[activeIdx];
  const leftTopics = REEL_SLIDES.slice(0, 3);
  const rightTopics = REEL_SLIDES.slice(3, 6);

  const renderTopicButton = (slide: (typeof REEL_SLIDES)[number], realIdx: number) => {
    const isActive = realIdx === activeIdx;
    return (
      <button
        key={slide.id}
        type="button"
        onClick={() => setActiveIdx(realIdx)}
        data-cursor="VER"
        className={`group w-full text-left py-4 border-b transition-colors duration-300 ${
          isActive
            ? 'border-[#FF2438] text-white'
            : 'border-white/10 text-neutral-500 hover:text-neutral-200 hover:border-white/25'
        }`}
      >
        <div className="flex items-baseline justify-between gap-3">
          <span
            className={`font-mono text-[11px] tracking-[0.2em] ${
              isActive ? 'text-[#FF2438]' : 'text-neutral-600'
            }`}
          >
            {slide.index}
          </span>
          <span className="font-mono text-[10px] text-neutral-600">
            {slide.durationLabel}
          </span>
        </div>
        <p className="mt-1.5 font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] leading-snug">
          {slide.topic}
        </p>
      </button>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
      {/* Left Floating Topic Index (Desktop) */}
      <div className="hidden lg:flex lg:col-span-4 flex-col gap-3">
        {leftTopics.map((slide, idx) => renderTopicButton(slide, idx))}
      </div>

      {/* Center Realistic Phone Hardware Mockup */}
      <div className="lg:col-span-4 flex justify-center">
        <div className="relative w-[290px] sm:w-[316px] aspect-[9/19] rounded-[42px] bg-[#070709] border-[6px] border-[#26262C] p-3 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col justify-between">
          {/* Hardware Dynamic Notch */}
          <div
            aria-hidden="true"
            className="mx-auto w-24 h-5 rounded-full bg-black border border-white/10 shrink-0 relative z-[3]"
          />

          {/* Story Progress Bars */}
          <div className="mt-3 grid grid-cols-6 gap-1.5 relative z-[3]">
            {REEL_SLIDES.map((s, idx) => {
              const past = idx < activeIdx;
              const currentBar = idx === activeIdx;
              return (
                <div
                  key={`bar-${s.id}`}
                  className="h-[2.5px] rounded-full bg-white/20 overflow-hidden"
                >
                  {past && <div className="h-full w-full bg-white" />}
                  {currentBar && (
                    <motion.div
                      key={`fill-${activeIdx}`}
                      initial={{ scaleX: prefersReduced ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: prefersReduced ? 0.01 : 3.9,
                        ease: 'linear',
                      }}
                      className="h-full w-full origin-left bg-[#FF2438]"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Reel Header Metadata */}
          <div className="mt-3 flex items-center justify-between text-[10px] font-mono tracking-[0.16em] uppercase text-white/60 relative z-[3]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF2438]" />
              <span>TU CONSULTA · REEL</span>
            </span>
            <span>{current.durationLabel}</span>
          </div>

          {/* Animated Kinetic-Typography Reel Stage */}
          <div className="relative flex-1 flex flex-col justify-center py-6 overflow-hidden">
            {/* Subtle crimson stage light inside screen */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-45"
              style={{
                background:
                  'radial-gradient(circle at 75% 28%, rgba(225,29,46,0.34), transparent 58%), radial-gradient(circle at 20% 82%, rgba(255,255,255,0.06), transparent 52%)',
              }}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 0, y: 24, filter: 'blur(6px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: -18, filter: 'blur(6px)' }
                }
                transition={{ duration: 0.55, ease: CES_EASE }}
                className="relative z-[2] space-y-4 px-2"
              >
                <span className="inline-block font-mono text-[10px] tracking-[0.22em] uppercase text-[#FF2438]">
                  {current.index} · {current.kicker}
                </span>

                <p className="font-display text-[1.6rem] sm:text-[1.75rem] font-bold tracking-[-0.035em] leading-[1.08] text-white">
                  {current.headline}
                </p>

                <p className="text-xs sm:text-[13px] text-neutral-300 leading-relaxed">
                  {current.subline}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Reel Bottom Topic Label & Audio Bar */}
          <div className="relative z-[3] pt-3 border-t border-white/10 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-neutral-500">
                FORMATO ACTIVO
              </p>
              <p className="text-xs font-semibold text-white truncate">
                {current.topic}
              </p>
            </div>
            <span className="font-mono text-[10px] text-[#FF2438] shrink-0">
              {current.index}/06
            </span>
          </div>
        </div>
      </div>

      {/* Right Floating Topic Index (Desktop) */}
      <div className="hidden lg:flex lg:col-span-4 flex-col gap-3">
        {rightTopics.map((slide, idx) => renderTopicButton(slide, idx + 3))}
      </div>

      {/* Mobile Compact Topic Selector */}
      <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
        {REEL_SLIDES.map((slide, idx) => renderTopicButton(slide, idx))}
      </div>
    </div>
  );
}

/* ============================================================================
   9. MOUSE-REACTIVE AUDIO WAVEFORM (Podcast Advantage)
   ============================================================================ */
export function ReactiveAudioWave({
  isDesktop,
  paused,
}: {
  isDesktop: boolean;
  paused: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mouseRatio, setMouseRatio] = useState<number | null>(null);

  const barCount = 32;
  const baseHeights = useMemo(
    () =>
      Array.from({ length: barCount }, (_, i) => {
        const wave = Math.sin(i * 0.55) * 0.42 + Math.cos(i * 0.28) * 0.28;
        return Math.round(28 + (wave + 0.7) * 38);
      }),
    []
  );

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDesktop || prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMouseRatio((e.clientX - rect.left) / rect.width);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setMouseRatio(null)}
      data-cursor="VER"
      aria-hidden="true"
      className={`h-24 w-full flex items-center justify-between gap-[3px] sm:gap-1 py-2 border-y border-white/10 ${
        paused ? 'ces-offscreen' : ''
      }`}
    >
      {baseHeights.map((h, idx) => {
        const pos = idx / (barCount - 1);
        const proximity =
          mouseRatio !== null ? Math.max(0, 1 - Math.abs(pos - mouseRatio) * 4.2) : 0;
        const scale = 1 + proximity * 0.72;
        const isCrimson = proximity > 0.35 || idx % 5 === 2;

        return (
          <span
            key={`wave-${idx}`}
            style={
              {
                height: `${Math.min(82, Math.round(h * scale))}px`,
                '--eq-dur': `${0.95 + (idx % 6) * 0.14}s`,
                '--eq-delay': `${(idx % 8) * 0.09}s`,
                transition: 'height 140ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
              } as React.CSSProperties
            }
            className={`ces-eq-bar flex-1 rounded-full origin-center ${
              isCrimson ? 'bg-[#FF2438]' : 'bg-white/35'
            }`}
          />
        );
      })}
    </div>
  );
}
