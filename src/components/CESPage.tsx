import React, { useEffect, useRef, useState } from 'react';
import {
  CES_WHATSAPP_URL,
  HERO_SPECIALTY_ROWS,
  HOW_WE_WORK_STEPS,
  INCLUDED_ITEMS,
  INCLUDED_NO_COST_ITEMS,
  OCCUPIED_SLOTS,
  PROGRESS_PERCENT,
  SEASON_MILESTONES,
  TOTAL_SLOTS,
  getCesUpdatedDate,
  useCesUpdatedDate,
} from './ces/cesData';
import { CesProposalModal } from './ces/CesProposalModal';

// Re-export para HeroSection.tsx y consumidores externos
export { getCesUpdatedDate, useCesUpdatedDate };

interface CESPageProps {
  onBackHome?: () => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Animación (a): aparición sutil de cada sección una sola vez
 * opacity 0 -> 1 y translateY 16px -> 0 en 0.5 s.
 */
function RevealSection({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <section
      id={id}
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
        transition:
          'opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1), transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </section>
  );
}

/**
 * Animación (b): bloque de cupos compacto — barra 0% -> 42% y contador 0 -> 5 al entrar.
 */
function SlotsProgressBlock({ updatedDate }: { updatedDate: string }) {
  const blockRef = useRef<HTMLDivElement | null>(null);
  const reduced = prefersReducedMotion();
  const [entered, setEntered] = useState<boolean>(reduced);
  const [count, setCount] = useState<number>(reduced ? OCCUPIED_SLOTS : 0);

  useEffect(() => {
    if (entered) return;
    const el = blockRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      setCount(OCCUPIED_SLOTS);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [entered]);

  useEffect(() => {
    if (!entered) return;
    if (prefersReducedMotion()) {
      setCount(OCCUPIED_SLOTS);
      return;
    }

    const duration = 700;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(OCCUPIED_SLOTS * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [entered]);

  return (
    <div ref={blockRef} className="mt-12 sm:mt-14 max-w-[440px]">
      <p className="text-sm font-medium text-[#111111] tabular-nums">
        {count} de {TOTAL_SLOTS} lugares ocupados
      </p>

      <div
        className="mt-2.5 h-1 w-full bg-[#EAEAEA] overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={OCCUPIED_SLOTS}
        aria-valuemin={0}
        aria-valuemax={TOTAL_SLOTS}
        aria-label={`${OCCUPIED_SLOTS} de ${TOTAL_SLOTS} lugares ocupados`}
      >
        <div
          className="h-full w-full bg-[#E11D2E] origin-left rounded-full"
          style={{
            transform: `scaleX(${entered ? PROGRESS_PERCENT / 100 : 0})`,
            transition: reduced
              ? 'none'
              : 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </div>

      <p className="mt-2.5 text-[13px] text-[#6B6B6B]">
        Actualizado al {updatedDate} · Cierre: 21 de diciembre de 2026
      </p>
    </div>
  );
}

/**
 * Animación (c): fondo sutil de especialidades en 4 filas, gris #111 a opacidad 0.05–0.08,
 * blur(3px), CSS transform lineal 60–90 s, pausado fuera de pantalla y estático en celular.
 */
function HeroSpecialtyBackdrop({ paused }: { paused: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden flex flex-col justify-between py-6 sm:py-10 ${
        paused ? 'ces-hero-paused' : ''
      }`}
      style={{ filter: 'blur(3px)' }}
    >
      {HERO_SPECIALTY_ROWS.map((row) => (
        <div
          key={row.id}
          className="flex w-full overflow-hidden whitespace-nowrap"
          style={{ opacity: row.opacity }}
        >
          {[0, 1].map((dupIdx) => (
            <div
              key={`${row.id}-track-${dupIdx}`}
              className={
                row.direction === 'left'
                  ? 'ces-hero-track-left'
                  : 'ces-hero-track-right'
              }
              style={
                {
                  '--ces-hero-dur': `${row.durationSec}s`,
                } as React.CSSProperties
              }
            >
              {row.tokens.map((token, idx) => (
                <span
                  key={`${row.id}-${dupIdx}-${idx}`}
                  className={`mx-6 sm:mx-10 text-[#111111] leading-none tracking-[-0.02em] ${
                    token.style === 'serif'
                      ? 'font-editorial italic font-normal text-[2.4rem] sm:text-[3.75rem]'
                      : 'font-sans font-medium text-[2rem] sm:text-[3.1rem]'
                  }`}
                >
                  {token.label}
                </span>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function resolveModalOpenFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  return hash === '#propuesta' || hash === '#diagnostico';
}

export function CESPage(_props: CESPageProps) {
  const updatedDate = useCesUpdatedDate();
  const heroRef = useRef<HTMLElement | null>(null);
  const [heroOnScreen, setHeroOnScreen] = useState(true);
  const [modalOpen, setModalOpen] = useState<boolean>(resolveModalOpenFromHash);

  // Redirige /ces#diagnostico -> /ces#propuesta y sincroniza cambios de hash
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#diagnostico') {
        window.history.replaceState(null, '', '/ces#propuesta');
        setModalOpen(true);
      } else if (hash === '#propuesta') {
        setModalOpen(true);
      } else {
        setModalOpen(false);
      }
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  // Pausa el fondo de especialidades cuando el hero sale de pantalla
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setHeroOnScreen(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const openModal = () => {
    setModalOpen(true);
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() !== '#propuesta') {
      window.history.replaceState(null, '', '/ces#propuesta');
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    if (
      typeof window !== 'undefined' &&
      (window.location.hash.toLowerCase() === '#propuesta' ||
        window.location.hash.toLowerCase() === '#diagnostico')
    ) {
      window.history.replaceState(null, '', '/ces');
    }
  };

  return (
    <div className="bg-[#FFFFFF] text-[#111111] font-sans">
      {/* 1) HERO */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]"
      >
        <HeroSpecialtyBackdrop paused={!heroOnScreen || modalOpen} />

        <div className="relative z-10 max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <p className="text-sm text-[#6B6B6B]">
            Campaña CES · Especialistas de la salud
          </p>

          <h1
            className="mt-5 font-sans font-semibold text-[#111111] tracking-[-0.02em] leading-[1.08] max-w-[18ch]"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}
          >
            Más pacientes que te conocen, confían y eligen tu consulta.
          </h1>

          <p className="mt-6 text-[17px] leading-[1.6] text-[#6B6B6B] max-w-[54ch]">
            Estrategia digital para médicos y especialistas en Tabasco. Temporada enero–marzo 2027.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5">
            <button
              type="button"
              onClick={openModal}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] bg-[#E11D2E] hover:bg-[#C81424] text-white text-[15px] font-medium rounded-md transition-colors whitespace-nowrap"
            >
              Solicitar propuesta
            </button>

            <a
              href={CES_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] bg-white border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-[15px] font-medium rounded-md transition-colors whitespace-nowrap"
            >
              Escribir por WhatsApp
            </a>
          </div>

          <SlotsProgressBlock updatedDate={updatedDate} />
        </div>
      </section>

      {/* 2) QUÉ INCLUYE */}
      <RevealSection className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111111]">
            Qué incluye
          </h2>

          <ol className="mt-10 sm:mt-12 border-t border-[#EAEAEA] divide-y divide-[#EAEAEA]">
            {INCLUDED_ITEMS.map((item) => (
              <li
                key={item.num}
                className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
              >
                <span className="text-sm text-[#6B6B6B] tabular-nums md:col-span-1">
                  {item.num}
                </span>
                <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#111111] md:col-span-4">
                  {item.title}
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#6B6B6B] md:col-span-7">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </RevealSection>

      {/* 3) CÓMO TRABAJAMOS */}
      <RevealSection className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111111]">
            Cómo trabajamos
          </h2>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {HOW_WE_WORK_STEPS.map((stepText) => (
              <div key={stepText} className="border-t border-[#EAEAEA] pt-5">
                <p className="text-[19px] font-semibold tracking-[-0.015em] leading-[1.4] text-[#111111]">
                  {stepText}
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 4) INCLUIDO SIN COSTO */}
      <RevealSection className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111111]">
            Incluido sin costo
          </h2>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
            {INCLUDED_NO_COST_ITEMS.map((item) => (
              <div key={item.title} className="border-t border-[#EAEAEA] pt-6 space-y-2.5">
                <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111]">
                  {item.title}
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#6B6B6B]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 5) TEMPORADA */}
      <RevealSection className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111111]">
            Temporada
          </h2>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {SEASON_MILESTONES.map((item) => (
              <div key={item.month} className="border-t border-[#EAEAEA] pt-5 space-y-2">
                <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111]">
                  {item.month}
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#6B6B6B]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 6) CIERRE */}
      <RevealSection className="bg-[#F6F6F6] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.02em] leading-[1.15] text-[#111111] max-w-[24ch]">
            Quedan 7 lugares para la temporada enero–marzo 2027.
          </h2>

          <p className="mt-5 text-[17px] leading-[1.6] text-[#6B6B6B]">
            Inversión desde $7,000 + IVA al mes · temporada de 3 meses.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={openModal}
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 min-h-[48px] bg-[#E11D2E] hover:bg-[#C81424] text-white text-[15px] font-medium rounded-md transition-colors whitespace-nowrap"
            >
              Solicitar propuesta
            </button>
          </div>

          <p className="mt-6 text-[13px] text-[#6B6B6B]">
            Contenido apegado a COFEPRIS · Facturamos como agencia de publicidad (CFDI).
          </p>
        </div>
      </RevealSection>

      <CesProposalModal open={modalOpen} onClose={closeModal} />
    </div>
  );
}
