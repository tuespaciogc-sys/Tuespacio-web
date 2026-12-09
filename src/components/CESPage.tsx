import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CES_OCCUPIED,
  CES_TOTAL,
  CES_WHATSAPP_URL,
  HERO_SPECIALTY_ROWS,
  INCLUDED_ITEMS,
  IncludedSceneId,
  MOTION_EASE,
  PODCAST_EPISODES,
  PodcastEpisodeExample,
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
  PodcastStudioIllustration,
  ReelsDistributionScene,
  SeasonTimeline,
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
  const bonusRef = useRef<HTMLElement | null>(null);

  const heroOnScreen = useInViewport(heroRef, '120px');
  const accordionOnScreen = useInViewport(accordionRef, '120px');
  const bonusOnScreen = useInViewport(bonusRef, '120px');

  // Acordeón: primera abierta por defecto, solo una abierta a la vez
  const [openAccordionId, setOpenAccordionId] = useState<IncludedSceneId | null>('social');
  const [socialPhase, setSocialPhase] = useState<0 | 1 | 2>(0);

  // Modales: formulario de propuesta y reproductor de episodios
  const [modalOpen, setModalOpen] = useState<boolean>(resolveModalOpenFromHash);
  const [activeEpisode, setActiveEpisode] = useState<PodcastEpisodeExample | null>(null);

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
          3) QUÉ INCLUYE — ACORDEÓN INTERACTIVO CON 5 ESCENAS SVG A LA MEDIDA
         ===================================================================== */}
      <section
        ref={accordionRef}
        className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]"
      >
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111111]">
            Qué incluye
          </h2>

          <div className="mt-10 sm:mt-12 border-t border-[#EAEAEA] divide-y divide-[#EAEAEA]">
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
                      className="w-full py-6 sm:py-7 flex items-center justify-between gap-4 text-left group focus-visible:outline-2 focus-visible:outline-[#E11D2E] rounded"
                    >
                      <span className="flex items-baseline gap-4 sm:gap-7 min-w-0">
                        <span
                          className={`text-sm tabular-nums shrink-0 transition-colors duration-200 ${
                            isOpen ? 'text-[#E11D2E] font-semibold' : 'text-[#6B6B6B]'
                          }`}
                        >
                          {item.num}
                        </span>
                        <span className="text-[21px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#111111] group-hover:text-[#E11D2E] transition-colors duration-200">
                          {item.title}
                        </span>
                      </span>

                      {/* Signo + que rota suavemente a × */}
                      <span
                        aria-hidden="true"
                        className={`w-9 h-9 shrink-0 rounded-full border flex items-center justify-center transition-colors duration-200 ${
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

                          {/* Derecha (abajo en celular): Escena SVG propia (~300px) */}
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
          5) INCLUIDO SIN COSTO — DOS BLOQUES GRANDES (PODCAST + REELS)
         ===================================================================== */}
      <section
        ref={bonusRef}
        className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]"
      >
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111111]">
            Incluido sin costo
          </h2>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* (a) BLOQUE PODCAST */}
            <div className="border border-[#EAEAEA] rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-7 bg-white">
              <div className="space-y-3">
                <h3 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#111111]">
                  Dos entrevistas en el podcast de Tuespacio
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#6B6B6B]">
                  Enero y febrero–marzo, difundidas en Facebook y TikTok.
                </p>
              </div>

              <PodcastStudioIllustration active={bonusOnScreen && !anyModalOpen} />

              <div className="space-y-3.5 pt-3 border-t border-[#EAEAEA]">
                <p className="text-sm font-semibold text-[#111111]">
                  Ejemplos de episodios con especialistas
                </p>

                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${
                    !bonusOnScreen || anyModalOpen ? 'ces-paused' : ''
                  }`}
                >
                  {PODCAST_EPISODES.map((ep, epIdx) => {
                    const waveHeights =
                      epIdx === 0
                        ? [16, 28, 44, 24, 56, 38, 66, 48, 32, 62, 72, 46, 58, 34, 64, 42, 26, 48, 30, 18]
                        : [20, 36, 26, 52, 40, 68, 44, 30, 60, 74, 50, 36, 62, 46, 54, 28, 42, 34, 22, 16];

                    return (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => setActiveEpisode(ep)}
                        className="group w-full text-left border border-[#EAEAEA] hover:border-[#111111] active:scale-[0.985] rounded-lg overflow-hidden bg-white transition-all duration-200 flex flex-col focus-visible:outline-2 focus-visible:outline-[#E11D2E]"
                      >
                        {/* Miniatura oscura tipo reproductor con onda blanca animada al hover y botón rojo grande */}
                        <div className="relative w-full h-[156px] sm:h-[168px] bg-[#111111] flex items-center justify-center overflow-hidden">
                          <svg
                            viewBox="0 0 240 96"
                            className="absolute inset-0 w-full h-full px-3 opacity-80 group-hover:opacity-100 transition-opacity duration-200"
                            preserveAspectRatio="xMidYMid meet"
                            fill="none"
                            aria-hidden="true"
                          >
                            {waveHeights.map((h, i) => {
                              const x = 10 + i * 11.4;
                              const y = 48 - h / 2;
                              return (
                                <rect
                                  key={`${ep.id}-wave-${i}`}
                                  x={x}
                                  y={y}
                                  width="3.2"
                                  height={h}
                                  rx="1.6"
                                  fill="#FFFFFF"
                                  fillOpacity={i % 3 === 0 ? 0.55 : 0.38}
                                  className="ces-pod-card-wave"
                                  style={
                                    {
                                      '--ces-wave-dur': `${0.85 + (i % 5) * 0.16}s`,
                                      '--ces-wave-delay': `${(i % 7) * 0.08}s`,
                                    } as React.CSSProperties
                                  }
                                />
                              );
                            })}
                          </svg>

                          {/* Sutil línea inferior de reproductor */}
                          <div
                            aria-hidden="true"
                            className="absolute inset-x-4 bottom-3.5 h-[2px] rounded-full bg-white/15 overflow-hidden"
                          >
                            <div className="h-full w-1/3 group-hover:w-2/3 bg-[#E11D2E] transition-all duration-500 ease-out" />
                          </div>

                          {/* Botón de play rojo grande */}
                          <span className="relative z-10 w-14 h-14 rounded-full bg-[#E11D2E] group-hover:bg-[#FF2438] group-hover:scale-105 text-white flex items-center justify-center transition-all duration-200">
                            <svg
                              viewBox="0 0 20 20"
                              className="w-6 h-6 translate-x-[1.5px]"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M6.2 4.3 C5.7 4 5 4.35 5 4.95 V15.05 C5 15.65 5.7 16 6.2 15.7 L15.1 10.65 C15.6 10.35 15.6 9.65 15.1 9.35 L6.2 4.3 Z" />
                            </svg>
                          </span>
                        </div>

                        {/* Etiqueta debajo */}
                        <div className="px-4 py-3.5 bg-white border-t border-[#EAEAEA]">
                          <span className="block text-sm font-semibold text-[#111111] leading-snug">
                            {ep.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* (b) BLOQUE REELS */}
            <div className="border border-[#EAEAEA] rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-7 bg-white">
              <div className="space-y-3">
                <h3 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#111111]">
                  Tus reels también en nuestras redes
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#6B6B6B]">
                  148 mil seguidores en TikTok y 132 mil en Facebook.
                </p>
              </div>

              <ReelsDistributionScene active={bonusOnScreen && !anyModalOpen} />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6) TEMPORADA — LÍNEA CON 3 NODOS EN ORDEN (HORIZONTAL / VERTICAL EN MÓVIL)
         ===================================================================== */}
      <section className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111111]">
            Temporada
          </h2>

          <SeasonTimeline />
        </div>
      </section>

      {/* =====================================================================
          7) CIERRE (mismo cierre gris #F6F6F6 con micro-interacción en el botón)
         ===================================================================== */}
      <section className="bg-[#F6F6F6] py-[72px] md:py-[120px]">
        <div className="max-w-[1080px] mx-auto px-6 sm:px-8 text-left">
          <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.02em] leading-[1.15] text-[#111111] max-w-[24ch]">
            Quedan {CES_TOTAL - CES_OCCUPIED} lugares para la temporada enero–marzo 2027.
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
