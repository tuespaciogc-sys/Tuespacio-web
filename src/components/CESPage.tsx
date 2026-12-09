import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CES_OCCUPIED,
  CES_PODCAST_ALL_URL,
  CES_PODCAST_EXAMPLES,
  CES_TOTAL,
  CES_WHATSAPP_URL,
  CesPodcastExample,
  HERO_SPECIALTY_ROWS,
  INCLUDED_ITEMS,
  IncludedSceneId,
  MOTION_EASE,
  PODCAST_WALL_ROWS,
  SocialPlatformId,
  TUESPACIO_SOCIAL_LINKS,
  getCesUpdatedDate,
  useCesUpdatedDate,
  useInViewport,
} from './ces/cesData';
import {
  SceneAudiovisual,
  SceneMonthlyPieces,
  SceneMonthlyReport,
  SceneSocialManagement,
  SceneTabascoTargeting,
} from './ces/CesAccordionScenes';
import {
  FacebookVideoModal,
  HeroSlotsCard,
  PodcastStudioBadge,
  ReelsDistributionScene,
} from './ces/CesFeatureScenes';
import { CesProposalModal } from './ces/CesProposalModal';

// Re-export para HeroSection.tsx y consumidores externos
export { CES_OCCUPIED, CES_TOTAL, getCesUpdatedDate, useCesUpdatedDate };

interface CESPageProps {
  onBackHome?: () => void;
}

const HERO_H1_WORDS = [
  'Más',
  'pacientes',
  'que',
  'te',
  'conocen,',
  'confían',
  'y',
  'eligen',
  'tu',
  'consulta.',
];

// Palabra clave en serif itálica roja con compensación óptica (contraste de marca del home)
const EDITORIAL_ACCENT_CLASS =
  'font-editorial italic font-normal text-[#E11D2E] text-[1.13em] leading-[0.95] tracking-[-0.01em]';

/* Flecha fina de 1.5px para micro-interacción en botones */
function ButtonArrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="w-4 h-4 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 8 H13 M9 4 L13 8 L9 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* Flecha diagonal fina que se desliza arriba-derecha al pasar el mouse */
function SlidingDiagonalArrow({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`${className} shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.25 11.75 L11.75 4.25 M6 4.25 H11.75 V10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* Íconos minimalistas de línea (1.5px, monocromo #111111) para píldoras 'Síguenos' */
function SocialLineIcon({ platform }: { platform: SocialPlatformId }) {
  switch (platform) {
    case 'facebook':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M14.2 3.2 H11.9 C10.1 3.2 9.1 4.3 9.1 6.1 V8.2 H6.8 V11 H9.1 V17 H12 V11 H14.1 L14.5 8.2 H12 V6.5 C12 5.9 12.3 5.5 13 5.5 H14.2 V3.2 Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
          <rect
            x="3.2"
            y="3.2"
            width="13.6"
            height="13.6"
            rx="3.8"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="13.8" cy="6.2" r="0.75" fill="currentColor" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M11.6 3.2 V12.6 C11.6 14.4 10.2 15.9 8.4 15.9 C6.6 15.9 5.2 14.5 5.2 12.7 C5.2 10.9 6.6 9.5 8.4 9.5 C8.8 9.5 9.1 9.6 9.4 9.7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.6 3.2 C11.9 5.2 13.4 6.8 15.4 7.1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
          <rect
            x="2.6"
            y="4.8"
            width="14.8"
            height="10.4"
            rx="2.8"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M8.5 7.8 L12.7 10 L8.5 12.2 Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

/* Muro de especialidades de fondo: 6 filas densas de borde a borde, opacidad 0.14-0.22, blur(3px) */
function HeroSpecialtyWall({ paused }: { paused: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden flex flex-col justify-between py-0 ${
        paused ? 'ces-paused' : ''
      }`}
      style={{ filter: 'blur(3px)' }}
    >
      {HERO_SPECIALTY_ROWS.map((row) => (
        <div
          key={row.id}
          className="flex w-full overflow-hidden whitespace-nowrap items-center"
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
                  '--ces-hero-dur': `${row.durationDesktopSec}s`,
                  '--ces-hero-dur-mobile': `${row.durationMobileSec}s`,
                } as React.CSSProperties
              }
            >
              {row.tokens.map((token, idx) => {
                const isSerif = token.variant === 'serif-italic';
                const variantClass = isSerif
                  ? 'font-editorial italic font-normal text-[#111111]'
                  : token.variant === 'outline'
                    ? 'font-sans font-bold ces-hero-outline'
                    : 'font-sans font-bold text-[#111111]';

                return (
                  <span
                    key={`${row.id}-${dupIdx}-${idx}`}
                    className={`mx-2 sm:mx-3.5 leading-[0.94] tracking-[-0.025em] ${variantClass}`}
                    style={{
                      fontSize: isSerif
                        ? 'clamp(2.7rem, 6.2vw, 5.15rem)'
                        : 'clamp(2.5rem, 5.8vw, 4.85rem)',
                    }}
                  >
                    {token.label}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* Marquesina de fondo del bloque Podcast: 2 filas de portadas reales circulando en direcciones opuestas */
function PodcastCoverWall({ paused }: { paused: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden flex flex-col justify-center gap-4 sm:gap-5 ${
        paused ? 'ces-paused' : ''
      }`}
      style={{ filter: 'blur(3px)', opacity: 0.35 }}
    >
      {PODCAST_WALL_ROWS.map((row) => (
        <div key={row.id} className="flex w-full overflow-hidden">
          {[0, 1].map((dupIdx) => (
            <div
              key={`${row.id}-track-${dupIdx}`}
              className={
                row.direction === 'left'
                  ? 'ces-hero-track-left items-center'
                  : 'ces-hero-track-right items-center'
              }
              style={
                {
                  '--ces-hero-dur': `${row.durationDesktopSec}s`,
                  '--ces-hero-dur-mobile': `${row.durationMobileSec}s`,
                } as React.CSSProperties
              }
            >
              {row.images.map((src, idx) => (
                <div
                  key={`${row.id}-${dupIdx}-${idx}`}
                  className="mx-2 sm:mx-2.5 w-[210px] sm:w-[300px] lg:w-[340px] aspect-[16/10] shrink-0 rounded-lg overflow-hidden bg-[#111111]"
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* Respaldo oscuro con onda de audio cuando una tarjeta de entrevista no define portada */
function DarkAudioWaveFallback() {
  const heights = [18, 32, 48, 28, 60, 42, 70, 52, 34, 64, 74, 48, 58, 36, 66, 44, 28, 46, 30, 18];
  return (
    <svg
      viewBox="0 0 240 120"
      className="w-full h-full px-4 opacity-75"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <rect
          key={`fb-w-${i}`}
          x={10 + i * 11.4}
          y={60 - h / 2}
          width="3.2"
          height={h}
          rx="1.6"
          fill="#FFFFFF"
          fillOpacity={i % 3 === 0 ? 0.5 : 0.28}
        />
      ))}
    </svg>
  );
}

/* Frase de la fila 01 con resaltado sincronizado: Planeación, producción y publicación */
function SocialSyncSentence({ phase }: { phase: 0 | 1 | 2 }) {
  const getWordClass = (target: 0 | 1 | 2) =>
    `transition-colors duration-300 ${
      phase === target
        ? 'text-[#111111] font-medium underline decoration-[#E11D2E] decoration-[1.5px] underline-offset-4'
        : 'text-[#6B6B6B]'
    }`;

  return (
    <p className="text-[17px] leading-[1.65] text-[#6B6B6B]">
      <span className={getWordClass(0)}>Planeación</span>,{' '}
      <span className={getWordClass(1)}>producción</span> y{' '}
      <span className={getWordClass(2)}>publicación</span> según tu especialidad.
    </p>
  );
}

function resolveModalOpenFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  return hash === '#propuesta' || hash === '#diagnostico';
}

export function CESPage(_props: CESPageProps) {
  const reduced = useReducedMotion();
  const updatedDate = useCesUpdatedDate();

  const heroRef = useRef<HTMLElement | null>(null);
  const accordionRef = useRef<HTMLElement | null>(null);
  const podcastRef = useRef<HTMLDivElement | null>(null);
  const reelsRef = useRef<HTMLDivElement | null>(null);

  const heroOnScreen = useInViewport(heroRef, '120px');
  const accordionOnScreen = useInViewport(accordionRef, '120px');
  const podcastOnScreen = useInViewport(podcastRef, '120px');
  const reelsOnScreen = useInViewport(reelsRef, '120px');

  // Acordeón: primera abierta por defecto, solo una abierta a la vez
  const [openAccordionId, setOpenAccordionId] = useState<IncludedSceneId | null>('social');
  const [socialPhase, setSocialPhase] = useState<0 | 1 | 2>(0);

  // Modales: formulario de propuesta y reproductor de episodios
  const [modalOpen, setModalOpen] = useState<boolean>(resolveModalOpenFromHash);
  const [activeEpisode, setActiveEpisode] = useState<CesPodcastExample | null>(null);

  const anyModalOpen = modalOpen || Boolean(activeEpisode);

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

  const openProposalModal = useCallback(() => {
    setModalOpen(true);
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() !== '#propuesta') {
      window.history.replaceState(null, '', '/ces#propuesta');
    }
  }, []);

  const closeProposalModal = useCallback(() => {
    setModalOpen(false);
    if (
      typeof window !== 'undefined' &&
      (window.location.hash.toLowerCase() === '#propuesta' ||
        window.location.hash.toLowerCase() === '#diagnostico')
    ) {
      window.history.replaceState(null, '', '/ces');
    }
  }, []);

  const toggleAccordion = useCallback((id: IncludedSceneId) => {
    setOpenAccordionId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div className="bg-[#FFFFFF] text-[#111111] font-sans">
      {/* =====================================================================
          1) HERO + 2) BLOQUE DE CUPOS PROTAGONISTA
         ===================================================================== */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]"
      >
        <HeroSpecialtyWall paused={!heroOnScreen || anyModalOpen} />

        {/* Degradado blanco suave (85% a transparente) para mantener el muro visible y el texto legible */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.68) 42%, rgba(255,255,255,0.2) 72%, rgba(255,255,255,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] md:hidden"
          style={{
            background:
              'radial-gradient(ellipse at 25% 32%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.52) 56%, rgba(255,255,255,0) 92%)',
          }}
        />

        <div className="relative z-10 max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <p className="text-sm text-[#6B6B6B]">
            Campaña CES · Especialistas de la salud
          </p>

          {/* H1: entra una vez palabra por palabra con máscara */}
          <h1
            className="mt-5 font-sans font-semibold text-[#111111] tracking-[-0.02em] leading-[1.08] max-w-[18ch]"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}
          >
            {HERO_H1_WORDS.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="inline-block overflow-hidden align-bottom mr-[0.24em] last:mr-0 pb-[0.06em]"
              >
                <motion.span
                  className="inline-block"
                  initial={reduced ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.56,
                    delay: reduced ? 0 : idx * 0.055,
                    ease: MOTION_EASE,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <p className="mt-6 text-[17px] leading-[1.6] text-[#6B6B6B] max-w-[54ch]">
            Estrategia digital para médicos y especialistas en Tabasco. Temporada enero–marzo 2027.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5">
            <button
              type="button"
              onClick={openProposalModal}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#E11D2E] hover:bg-[#C81424] active:scale-[0.98] text-white text-[15px] font-medium rounded-md transition-all duration-150 whitespace-nowrap"
            >
              <span>Solicitar propuesta</span>
              <ButtonArrow />
            </button>

            <a
              href={CES_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-white hover:bg-[#FAFAFA] active:scale-[0.98] border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-[15px] font-medium rounded-md transition-all duration-150 whitespace-nowrap"
            >
              <span>Escribir por WhatsApp</span>
              <ButtonArrow />
            </a>
          </div>

          {/* Bloque de cupos protagonista con 12 marcadores circulares 01-12 */}
          <HeroSlotsCard updatedDate={updatedDate} />
        </div>
      </section>

      {/* =====================================================================
          3) QUÉ INCLUYE — ACORDEÓN INTERACTIVO CON TIPOGRAFÍA DE MARCA
         ===================================================================== */}
      <section
        ref={accordionRef}
        className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]"
      >
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2
            className="font-sans font-bold tracking-[-0.025em] leading-[1.1] text-[#111111]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Qué <em className={EDITORIAL_ACCENT_CLASS}>incluye</em>
          </h2>

          <div className="mt-10 sm:mt-14 border-t border-[#EAEAEA] divide-y divide-[#EAEAEA]">
            {INCLUDED_ITEMS.map((item) => {
              const isOpen = openAccordionId === item.id;
              const panelId = `ces-accordion-panel-${item.id}`;
              const triggerId = `ces-accordion-trigger-${item.id}`;
              const sceneActive = accordionOnScreen && !anyModalOpen;

              return (
                <div key={item.id}>
                  <h3 className="m-0">
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleAccordion(item.id)}
                      className="w-full py-6 sm:py-8 flex items-center justify-between gap-4 text-left group focus-visible:outline-2 focus-visible:outline-[#E11D2E] rounded"
                    >
                      <span className="flex items-baseline gap-4 sm:gap-7 min-w-0">
                        <span
                          className={`text-sm tabular-nums shrink-0 transition-colors duration-200 ${
                            isOpen ? 'text-[#E11D2E] font-semibold' : 'text-[#6B6B6B]'
                          }`}
                        >
                          {item.num}
                        </span>
                        <span
                          className="font-sans font-bold tracking-[-0.025em] leading-[1.12] text-[#111111] group-hover:opacity-80 transition-opacity duration-200"
                          style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)' }}
                        >
                          {item.titlePrefix}
                          <em className={EDITORIAL_ACCENT_CLASS}>{item.titleAccent}</em>
                          {item.titleSuffix ?? ''}
                        </span>
                      </span>

                      {/* Signo + que rota suavemente a × */}
                      <span
                        aria-hidden="true"
                        className={`w-10 h-10 shrink-0 rounded-full border flex items-center justify-center transition-colors duration-200 ${
                          isOpen
                            ? 'border-[#111111] text-[#111111]'
                            : 'border-[#EAEAEA] text-[#6B6B6B] group-hover:border-[#111111]/40 group-hover:text-[#111111]'
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'rotate-45' : 'rotate-0'
                          }`}
                          fill="none"
                        >
                          <path
                            d="M8 2.5 V13.5 M2.5 8 H13.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  {/* Apertura de altura suave con grid-template-rows 0fr -> 1fr */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      {isOpen && (
                        <div className="pb-8 sm:pb-10 pt-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                          {/* Izquierda: Frase del servicio */}
                          <div className="lg:col-span-5 lg:pl-12">
                            {item.id === 'social' ? (
                              <SocialSyncSentence phase={socialPhase} />
                            ) : (
                              <p className="text-[17px] leading-[1.65] text-[#6B6B6B]">
                                {item.description}
                              </p>
                            )}
                          </div>

                          {/* Derecha (abajo en celular): Escena SVG propia */}
                          <div className="lg:col-span-7">
                            {item.id === 'social' && (
                              <SceneSocialManagement
                                active={sceneActive}
                                onPhaseChange={setSocialPhase}
                              />
                            )}
                            {item.id === 'pieces' && (
                              <SceneMonthlyPieces active={sceneActive} />
                            )}
                            {item.id === 'audiovisual' && (
                              <SceneAudiovisual active={sceneActive} />
                            )}
                            {item.id === 'targeting' && (
                              <SceneTabascoTargeting active={sceneActive} />
                            )}
                            {item.id === 'report' && (
                              <SceneMonthlyReport active={sceneActive} />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4) INCLUIDO SIN COSTO — DOS BLOQUES APILADOS A TODO EL ANCHO
         ===================================================================== */}
      <section className="bg-[#FFFFFF]">
        {/* (a) BLOQUE PODCAST A TODO EL ANCHO CON MARQUESINA DE PORTADAS */}
        <div
          ref={podcastRef}
          className="relative overflow-hidden bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]"
        >
          {/* Fondo de 2 filas de portadas del podcast en direcciones opuestas */}
          <PodcastCoverWall paused={!podcastOnScreen || anyModalOpen} />

          {/* Degradado blanco suave para garantizar lectura perfecta */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.78) 46%, rgba(255,255,255,0.92) 100%)',
            }}
          />

          <div className="relative z-10 max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
            <h2
              className="font-sans font-bold tracking-[-0.025em] leading-[1.1] text-[#111111]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
            >
              Incluido <em className={EDITORIAL_ACCENT_CLASS}>sin costo</em>
            </h2>

            <div className="mt-10 sm:mt-14 pt-10 sm:pt-12 border-t border-[#111111]/10">
              {/* Detalle compacto: micrófono AL AIRE + dato '+170 episodios' */}
              <PodcastStudioBadge active={podcastOnScreen && !anyModalOpen} />

              <h3
                className="mt-6 font-sans font-bold tracking-[-0.025em] leading-[1.12] text-[#111111] max-w-[24ch]"
                style={{ fontSize: 'clamp(1.75rem, 3.4vw, 2.65rem)' }}
              >
                Dos entrevistas en el{' '}
                <em className={EDITORIAL_ACCENT_CLASS}>podcast</em> de Tuespacio
              </h3>

              <p className="mt-4 text-[18px] sm:text-[19px] leading-[1.55] text-[#111111]/85 font-medium max-w-[54ch]">
                Una entrevista te humaniza: genera confianza antes de que agenden su consulta.
              </p>

              <p className="mt-2.5 text-[15px] text-[#6B6B6B]">
                Enero y febrero–marzo · difundidas en Facebook y TikTok
              </p>

              {/* Fila 'Ejemplos de entrevistas' con tarjetas horizontales 16:9 */}
              <div className="mt-10 sm:mt-12">
                <p className="text-sm font-semibold text-[#111111] tracking-[-0.01em]">
                  Ejemplos de entrevistas
                </p>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
                  {CES_PODCAST_EXAMPLES.map((ep) => (
                    <button
                      key={ep.url}
                      type="button"
                      onClick={() => setActiveEpisode(ep)}
                      className="group w-full text-left flex flex-col focus-visible:outline-2 focus-visible:outline-[#E11D2E] rounded-xl"
                    >
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#111111] border border-[#111111]/15 flex items-center justify-center">
                        {ep.cover ? (
                          <img
                            src={ep.cover}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover object-top scale-105 blur-[6px] group-hover:blur-[2px] group-hover:scale-110 transition-all duration-500 ease-out"
                          />
                        ) : (
                          <div className="absolute inset-0">
                            <DarkAudioWaveFallback />
                          </div>
                        )}

                        {/* Velo oscuro */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[#111111]/45 group-hover:bg-[#111111]/30 transition-colors duration-300"
                        />

                        {/* Botón píldora blanco centrado con ícono de play */}
                        <span className="relative z-10 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#111111] text-[13.5px] font-semibold tracking-[-0.01em] group-hover:scale-105 transition-transform duration-200">
                          <svg
                            viewBox="0 0 16 16"
                            className="w-3.5 h-3.5 text-[#E11D2E] translate-x-[0.5px]"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M4.2 2.8 C3.7 2.5 3.1 2.85 3.1 3.45 V12.55 C3.1 13.15 3.7 13.5 4.2 13.2 L12.3 8.65 C12.8 8.35 12.8 7.65 12.3 7.35 L4.2 2.8 Z" />
                          </svg>
                          <span>Ver podcast</span>
                        </span>
                      </div>

                      <span className="mt-3 text-[15px] font-semibold text-[#111111] group-hover:text-[#E11D2E] transition-colors leading-snug">
                        {ep.label}
                      </span>
                    </button>
                  ))}

                  {/* Tercera tarjeta-enlace: Ver todos los episodios */}
                  <a
                    href={CES_PODCAST_ALL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-full text-left flex flex-col focus-visible:outline-2 focus-visible:outline-[#E11D2E] rounded-xl"
                  >
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#111111] border border-[#111111]/15 flex items-center justify-center">
                      <div className="absolute inset-0 opacity-55 group-hover:opacity-75 transition-opacity duration-300">
                        <DarkAudioWaveFallback />
                      </div>
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-[#111111]/35 to-[#111111]/50"
                      />
                      <span className="relative z-10 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#111111] text-[13.5px] font-semibold tracking-[-0.01em] group-hover:scale-105 transition-transform duration-200">
                        <span>Ver todos los episodios</span>
                        <SlidingDiagonalArrow className="w-3.5 h-3.5 text-[#E11D2E]" />
                      </span>
                    </div>

                    <span className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#111111] group-hover:text-[#E11D2E] transition-colors leading-snug">
                      <span>Ver todos los episodios</span>
                      <SlidingDiagonalArrow className="w-3.5 h-3.5 text-[#6B6B6B] group-hover:text-[#E11D2E]" />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* (b) BLOQUE REELS A TODO EL ANCHO (APILADO DEBAJO) */}
        <div
          ref={reelsRef}
          className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]"
        >
          <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
            <h3
              className="font-sans font-bold tracking-[-0.025em] leading-[1.12] text-[#111111] max-w-[24ch]"
              style={{ fontSize: 'clamp(1.75rem, 3.4vw, 2.65rem)' }}
            >
              Tus <em className={EDITORIAL_ACCENT_CLASS}>reels</em> también en nuestras redes
            </h3>

            <p className="mt-4 text-[18px] sm:text-[19px] leading-[1.55] text-[#6B6B6B] max-w-[54ch]">
              Tu contenido llega a nuestra audiencia: más tabasqueños te conocen sin costo.
            </p>

            {/* Animación ampliada Tu página -> Tuespacio + cifras grandes '148 mil' y '132 mil' */}
            <div className="mt-10 sm:mt-12">
              <ReelsDistributionScene active={reelsOnScreen && !anyModalOpen} />
            </div>

            {/* Píldoras 'Síguenos' con ícono minimalista de línea monocromo #111 + flecha diagonal */}
            <div className="mt-10 sm:mt-12 pt-8 border-t border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <span className="text-sm font-semibold text-[#111111] shrink-0">
                Síguenos
              </span>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {TUESPACIO_SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-full border border-[#EAEAEA] hover:border-[#111111] bg-white text-[14px] font-medium text-[#111111] transition-colors duration-150"
                  >
                    <SocialLineIcon platform={social.id} />
                    <span>{social.label}</span>
                    <SlidingDiagonalArrow className="w-3.5 h-3.5 text-[#6B6B6B] group-hover:text-[#111111]" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5) CIERRE (banda gris #F6F6F6 con tipografía de contraste de marca)
         ===================================================================== */}
      <section className="bg-[#F6F6F6] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2
            className="font-sans font-bold tracking-[-0.025em] leading-[1.14] text-[#111111] max-w-[24ch]"
            style={{ fontSize: 'clamp(1.85rem, 3.8vw, 2.75rem)' }}
          >
            Quedan{' '}
            <em className={EDITORIAL_ACCENT_CLASS}>
              {CES_TOTAL - CES_OCCUPIED} lugares
            </em>{' '}
            para la temporada enero–marzo 2027.
          </h2>

          <p className="mt-5 text-[17px] leading-[1.6] text-[#6B6B6B]">
            Inversión desde $7,000 + IVA al mes · temporada de 3 meses.
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={openProposalModal}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] bg-[#E11D2E] hover:bg-[#C81424] active:scale-[0.98] text-white text-[15px] font-medium rounded-md transition-all duration-150 whitespace-nowrap"
            >
              <span>Solicitar propuesta</span>
              <ButtonArrow />
            </button>
          </div>

          <p className="mt-6 text-[13px] text-[#6B6B6B]">
            Contenido apegado a COFEPRIS · Facturamos como agencia de publicidad (CFDI).
          </p>
        </div>
      </section>

      {/* Formulario de propuesta intacto */}
      <CesProposalModal open={modalOpen} onClose={closeProposalModal} />

      {/* Ventana de video de Facebook (iframe cargado solo al abrir) */}
      <FacebookVideoModal
        episode={activeEpisode}
        onClose={() => setActiveEpisode(null)}
      />
    </div>
  );
}
