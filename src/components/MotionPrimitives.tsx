import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#E11D2E] origin-left z-50 pointer-events-none"
    />
  );
}

export function BrandAccentBar({
  className = 'mb-4',
  color = '#E11D2E',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
      style={{ backgroundColor: color }}
      className={`w-10 h-[2.5px] origin-left ${className}`}
    />
  );
}

export function HairlineReveal({ className = '' }: { className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
      className={`h-px w-full origin-left ${className}`}
    />
  );
}

export function MaskReveal({
  children,
  delay = 0,
  className = '',
  inView = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  inView?: boolean;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      {inView ? (
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          whileInView={{ y: '0%', opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
        >
          {children}
        </motion.div>
      ) : (
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}

export function WordReveal({
  text,
  className = '',
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{
              duration: 0.55,
              delay: delay + idx * 0.045,
              ease: EDITORIAL_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function AnimatedPrice({
  value,
  className = '',
}: {
  value: string;
  className?: string;
}) {
  return (
    <span className={`inline-block overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={value}
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -18, opacity: 0 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          className="inline-block font-display tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function ParallaxMedia({
  children,
  className = '',
  offset = 24,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [-offset, offset]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

export function CountUpMetric({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || prefersReduced) {
      setDisplay(value);
      return;
    }

    const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    const hasDecimal = numStr.includes('.');
    const duration = 900;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = target * eased;
      const formatted = hasDecimal ? current.toFixed(1) : Math.round(current).toString();
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, prefersReduced, value]);

  return (
    <span ref={ref} className="font-display tabular-nums">
      {display}
    </span>
  );
}

export function EditorialCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    setEnabled(true);

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest?.('[data-cursor]') as HTMLElement | null;
      setLabel(interactive ? interactive.getAttribute('data-cursor') || 'Ver' : null);
    };

    const loop = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  if (!enabled) return null;

  const isExpanded = Boolean(label);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[100] pointer-events-none will-change-transform"
    >
      {/* Crisp non-blending pointer dot */}
      <span
        className={`block -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-200 ${
          isExpanded
            ? 'w-2 h-2 bg-[#FF2438] ring-2 ring-[#FF2438]/30'
            : 'w-2.5 h-2.5 bg-[#E11D2E] ring-1 ring-white/40'
        }`}
      />

      {/* Offset floating label tag — never covers or distorts text under the cursor */}
      <div
        className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0B0B0D]/92 border border-white/20 text-white shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap ${
          isExpanded ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#FF2438]" />
        <span className="font-mono text-[10px] font-semibold tracking-[0.18em] uppercase leading-none">
          {label}
        </span>
      </div>
    </div>
  );
}
