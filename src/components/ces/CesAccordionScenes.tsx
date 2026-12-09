import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  MOTION_EASE,
  MOTION_SPRING,
  TABASCO_CITIES,
  TABASCO_SVG_PATH,
} from './cesData';

/* ============================================================================
   Official simple-icons SVG paths (viewBox 0 0 24 24) with brand colors
   ============================================================================ */
const BRAND_LOGOS = [
  {
    id: 'facebook',
    name: 'Facebook',
    color: '#1877F2',
    path: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.5 9.101 11.647Z',
    x: -136,
    y: -124,
    floatDelay: 0,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    color: '#E4405F',
    path: 'M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z',
    x: -74,
    y: -158,
    floatDelay: 0.4,
  },
  {
    id: 'meta',
    name: 'Meta',
    color: '#0467DF',
    path: 'M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z',
    x: 0,
    y: -170,
    floatDelay: 0.8,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    color: '#25D366',
    path: 'M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.861.174.087.274.072.376-.043.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 1.856.001 3.598.723 4.907 2.034 1.31 1.311 2.031 3.054 2.03 4.908-.001 3.825-3.113 6.938-6.937 6.938z',
    x: 74,
    y: -158,
    floatDelay: 1.2,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    color: '#000000',
    path: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    x: 136,
    y: -124,
    floatDelay: 1.6,
  },
] as const;

/* ============================================================================
   ESCENA 01: MANEJO DE REDES (~80% del escenario)
   Carpeta 3D grande + logos oficiales 44px en arco + cámara grande que dispara y suelta polaroid
   ============================================================================ */
export function SceneSocialManagement({
  active,
  onPhaseChange,
}: {
  active: boolean;
  onPhaseChange?: (phase: 0 | 1 | 2) => void;
}) {
  const reduced = useReducedMotion();
  const [shotCount, setShotCount] = useState(0);
  const [cameraUp, setCameraUp] = useState<boolean>(() => Boolean(reduced));
  const [flashing, setFlashing] = useState(false);

  useEffect(() => {
    if (reduced) {
      setCameraUp(true);
      onPhaseChange?.(2);
      return;
    }
    if (!active) return;

    const timers: number[] = [];

    const runShot = (initialDelay: number) => {
      timers.push(window.setTimeout(() => onPhaseChange?.(0), initialDelay));

      timers.push(
        window.setTimeout(() => {
          setCameraUp(true);
          onPhaseChange?.(1);
        }, initialDelay + 900)
      );

      timers.push(
        window.setTimeout(() => {
          setFlashing(true);
          setShotCount((c) => c + 1);
        }, initialDelay + 1500)
      );

      timers.push(
        window.setTimeout(() => {
          setFlashing(false);
        }, initialDelay + 1950)
      );

      timers.push(
        window.setTimeout(() => {
          onPhaseChange?.(2);
        }, initialDelay + 2750)
      );
    };

    runShot(150);

    const intervalId = window.setInterval(() => {
      runShot(0);
    }, 5000);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(intervalId);
    };
  }, [active, onPhaseChange, reduced]);

  return (
    <div
      className="relative w-full h-[330px] sm:h-[360px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg overflow-hidden flex items-end justify-center pb-7 select-none"
      aria-label="Ilustración animada de manejo de redes: carpeta, logos sociales y cámara"
    >
      {/* Destello radial blanco al disparar la cámara */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          key={`flash-${shotCount}`}
          initial={{ opacity: 0, scale: 0.45 }}
          animate={
            flashing
              ? { opacity: [0, 0.94, 0], scale: [0.45, 2, 2.4] }
              : { opacity: 0, scale: 0.45 }
          }
          transition={{ duration: 0.42, ease: 'easeOut' }}
          className="pointer-events-none absolute right-[16%] bottom-[92px] w-48 h-48 rounded-full z-20"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(225,29,46,0.18) 45%, rgba(255,255,255,0) 74%)',
          }}
        />
      )}

      {/* Escenario interno escalado suavemente en móvil para no recortarse y ocupar ~80% */}
      <div className="relative flex items-end justify-center w-[360px] h-[290px] scale-[0.82] sm:scale-100 origin-bottom">
        {/* Logos oficiales de 44px saliendo en arco amplio desde la carpeta */}
        {BRAND_LOGOS.map((brand, idx) => (
          <motion.div
            key={brand.id}
            initial={
              reduced
                ? { x: brand.x, y: brand.y, scale: 1, opacity: 1 }
                : { x: 0, y: 10, scale: 0.25, opacity: 0 }
            }
            animate={{
              x: brand.x,
              y: brand.y,
              scale: 1,
              opacity: 1,
            }}
            transition={{
              ...MOTION_SPRING,
              stiffness: 270,
              damping: 22,
              delay: reduced ? 0 : 0.24 + idx * 0.085,
            }}
            className="absolute bottom-[68px] left-1/2 -ml-[22px] z-10"
          >
            <motion.div
              animate={reduced || !active ? { y: 0 } : { y: [0, -6, 0] }}
              transition={
                reduced || !active
                  ? { duration: 0 }
                  : {
                      duration: 3.1 + idx * 0.25,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: brand.floatDelay,
                    }
              }
              title={brand.name}
              className="w-[44px] h-[44px] rounded-full bg-white border border-[#EAEAEA] flex items-center justify-center"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[22px] h-[22px]"
                fill={brand.color}
                aria-hidden="true"
              >
                <path d={brand.path} />
              </svg>
            </motion.div>
          </motion.div>
        ))}

        {/* Polaroid grande que sale tras el click y cae dentro de la carpeta */}
        {(shotCount > 0 || reduced) && (
          <motion.div
            key={`polaroid-${shotCount}`}
            initial={
              reduced
                ? { x: -16, y: -56, rotate: -7, scale: 1, opacity: 1 }
                : { x: 112, y: -82, rotate: 16, scale: 0.55, opacity: 0 }
            }
            animate={
              reduced
                ? { x: -16, y: -56, rotate: -7, scale: 1, opacity: 1 }
                : {
                    x: [112, 50, -14],
                    y: [-82, -138, -46],
                    rotate: [16, -4, -7],
                    scale: [0.55, 1.05, 0.96],
                    opacity: [0, 1, 1],
                  }
            }
            transition={
              reduced ? { duration: 0 } : { duration: 1.05, ease: MOTION_EASE }
            }
            className="absolute bottom-[56px] left-1/2 -ml-9 z-[8]"
          >
            <svg viewBox="0 0 72 82" className="w-[72px] h-[82px]" fill="none" aria-hidden="true">
              <rect
                x="1.5"
                y="1.5"
                width="69"
                height="79"
                rx="4"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="1.5"
              />
              <rect
                x="8.5"
                y="8.5"
                width="55"
                height="48"
                rx="2"
                fill="#F6F6F6"
                stroke="#111111"
                strokeWidth="1.25"
              />
              <circle cx="36" cy="27" r="8" stroke="#E11D2E" strokeWidth="1.5" />
              <path
                d="M20 50c3.5-8 10-12 16-12s12.5 4 16 12"
                stroke="#111111"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line x1="16" y1="68" x2="46" y2="68" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </motion.div>
        )}

        {/* Carpeta trasera + tapa frontal en 3D (más grande) */}
        <div
          className="relative w-[192px] h-[134px] -translate-x-5"
          style={{ perspective: '820px' }}
        >
          {/* Cuerpo trasero de la carpeta */}
          <svg
            viewBox="0 0 192 134"
            className="absolute inset-0 w-full h-full z-[5]"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M8 24 C8 17.5 13 12 20 12 L68 12 L80 26 L172 26 C179 26 184 31 184 38 L184 120 C184 126.5 179 132 172 132 L20 132 C13 132 8 126.5 8 120 Z"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="1.5"
              strokeLinejoin="round"
              initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.65, ease: MOTION_EASE }}
            />
          </svg>

          {/* Tapa frontal que se abre en 3D (rotateX) */}
          <motion.div
            initial={reduced ? { rotateX: -38 } : { rotateX: 0 }}
            animate={{ rotateX: -38 }}
            transition={{ ...MOTION_SPRING, stiffness: 260, damping: 24, delay: reduced ? 0 : 0.14 }}
            style={{
              transformOrigin: '50% 100%',
              transformStyle: 'preserve-3d',
            }}
            className="absolute inset-x-0 bottom-0 h-[96px] z-[12]"
          >
            <svg viewBox="0 0 192 96" className="w-full h-full" fill="none" aria-hidden="true">
              <rect
                x="8"
                y="2"
                width="176"
                height="92"
                rx="9"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="1.5"
              />
              <line x1="28" y1="30" x2="82" y2="30" stroke="#E11D2E" strokeWidth="1.75" strokeLinecap="round" />
              <line x1="28" y1="45" x2="116" y2="45" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.35" />
              <line x1="28" y1="58" x2="94" y2="58" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.2" />
            </svg>
          </motion.div>
        </div>

        {/* Cámara grande dibujada que sube a la derecha y dispara */}
        <motion.div
          initial={reduced ? { y: 0, opacity: 1 } : { y: 64, opacity: 0 }}
          animate={cameraUp ? { y: 0, opacity: 1 } : { y: 64, opacity: 0 }}
          transition={{ ...MOTION_SPRING, stiffness: 300, damping: 24 }}
          className="absolute right-[4px] bottom-[8px] z-[15]"
        >
          {!reduced && (
            <motion.span
              key={`click-label-${shotCount}`}
              initial={{ opacity: 0, y: 8, scale: 0.8 }}
              animate={
                shotCount > 0
                  ? { opacity: [0, 1, 1, 0], y: [8, -8, -10, -14], scale: [0.8, 1.05, 1.05, 0.95] }
                  : { opacity: 0 }
              }
              transition={{ duration: 0.9, ease: MOTION_EASE }}
              className="absolute -top-7 right-3 text-xs font-semibold tracking-tight text-[#E11D2E]"
            >
              click
            </motion.span>
          )}

          <svg viewBox="0 0 116 84" className="w-[116px] h-[84px]" fill="none" aria-hidden="true">
            {/* Botón disparador */}
            <motion.rect
              x="80"
              y="9"
              width="16"
              height="6"
              rx="2"
              fill="#E11D2E"
              animate={flashing && !reduced ? { y: [9, 12.5, 9] } : { y: 9 }}
              transition={{ duration: 0.24 }}
            />
            {/* Cuerpo cámara */}
            <path
              d="M10 26 C10 21 14 17 19 17 L34 17 L40 9 L70 9 L76 17 L97 17 C102 17 106 21 106 26 L106 72 C106 77 102 81 97 81 L19 81 C14 81 10 77 10 72 Z"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Lente exterior */}
            <circle cx="58" cy="49" r="20" stroke="#111111" strokeWidth="1.5" />
            {/* Anillo de obturador que se cierra al disparar */}
            <motion.circle
              cx="58"
              cy="49"
              r="13.5"
              stroke="#E11D2E"
              strokeWidth="1.5"
              style={{ transformOrigin: '58px 49px' }}
              animate={flashing && !reduced ? { scale: [1, 0.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.32, ease: 'easeInOut' }}
            />
            <circle cx="58" cy="49" r="4" fill="#111111" />
            <circle cx="91" cy="31" r="2.6" fill="#E11D2E" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================================
   ESCENA 02: HASTA 12 PIEZAS AL MES (~80% del escenario)
   Mazo de 12 tarjetas -> cuadrícula 4x3 con flip 3D (Reel, Diseño, Foto) + contador 0->12
   ============================================================================ */
type PieceKind = 'reel' | 'design' | 'photo';

const PIECE_DECK: { id: number; kind: PieceKind; label: string }[] = [
  { id: 1, kind: 'reel', label: 'Reel' },
  { id: 2, kind: 'design', label: 'Diseño' },
  { id: 3, kind: 'photo', label: 'Foto' },
  { id: 4, kind: 'reel', label: 'Reel' },
  { id: 5, kind: 'photo', label: 'Foto' },
  { id: 6, kind: 'reel', label: 'Reel' },
  { id: 7, kind: 'design', label: 'Diseño' },
  { id: 8, kind: 'photo', label: 'Foto' },
  { id: 9, kind: 'design', label: 'Diseño' },
  { id: 10, kind: 'reel', label: 'Reel' },
  { id: 11, kind: 'photo', label: 'Foto' },
  { id: 12, kind: 'design', label: 'Diseño' },
];

export function SceneMonthlyPieces({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState<number>(() => (reduced ? 12 : 0));

  useEffect(() => {
    if (reduced) {
      setCount(12);
      return;
    }
    if (!active) return;

    const start = performance.now();
    const duration = 1050;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(12 * eased));
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, reduced]);

  return (
    <div
      className="relative w-full min-h-[330px] sm:min-h-[360px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg p-5 sm:p-6 flex flex-col justify-between select-none"
      aria-label="Ilustración animada de 12 piezas de contenido al mes: reels, diseño y fotografía"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EAEAEA]">
        <span className="text-xs font-medium text-[#6B6B6B]">Entregables del mes</span>
        <span className="text-base font-semibold text-[#111111] tabular-nums">
          <span className="text-[#E11D2E]">{count}</span> / 12
        </span>
      </div>

      <div
        className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3 flex-1"
        style={{ perspective: '900px' }}
      >
        {PIECE_DECK.map((card, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const startX = (1.5 - col) * 48;
          const startY = (1 - row) * 42;
          const dealDelay = reduced ? 0 : idx * 0.065;

          return (
            <motion.div
              key={card.id}
              initial={
                reduced
                  ? { x: 0, y: 0, rotateY: 0, opacity: 1 }
                  : { x: startX, y: startY, rotateY: 165, opacity: 0 }
              }
              animate={{ x: 0, y: 0, rotateY: 0, opacity: 1 }}
              transition={{
                ...MOTION_SPRING,
                stiffness: 270,
                damping: 23,
                delay: dealDelay,
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className="bg-white border border-[#EAEAEA] rounded-md p-2.5 sm:p-3 flex flex-col items-center justify-between min-h-[78px] sm:min-h-[84px]"
            >
              {card.kind === 'reel' && (
                <div className="w-full flex flex-col items-center gap-2 pt-0.5">
                  <svg viewBox="0 0 32 26" className="w-8 h-6" fill="none" aria-hidden="true">
                    <motion.path
                      d="M10 5 L24 13 L10 21 Z"
                      stroke="#E11D2E"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                      initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.4, delay: dealDelay + 0.18 }}
                    />
                  </svg>
                  <div className="w-full h-[3px] bg-[#EAEAEA] rounded-full overflow-hidden">
                    <motion.div
                      className="h-full w-full bg-[#E11D2E] origin-left"
                      initial={{ scaleX: reduced ? 0.72 : 0 }}
                      animate={
                        reduced || !active
                          ? { scaleX: 0.72 }
                          : { scaleX: [0.1, 1, 0.1] }
                      }
                      transition={
                        reduced || !active
                          ? { duration: 0 }
                          : {
                              duration: 2.6,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: dealDelay + 0.35,
                            }
                      }
                    />
                  </div>
                </div>
              )}

              {card.kind === 'design' && (
                <svg viewBox="0 0 46 32" className="w-11 h-8 pt-0.5" fill="none" aria-hidden="true">
                  <motion.rect
                    x="3"
                    y="3"
                    width="16"
                    height="16"
                    rx="2"
                    stroke="#111111"
                    strokeWidth="1.5"
                    initial={reduced ? { x: 0, y: 0 } : { x: 4, y: -3 }}
                    animate={{ x: 0, y: 0 }}
                    transition={{ ...MOTION_SPRING, delay: dealDelay + 0.22 }}
                  />
                  <motion.circle
                    cx="33"
                    cy="11"
                    r="6"
                    stroke="#E11D2E"
                    strokeWidth="1.5"
                    initial={reduced ? { scale: 1 } : { scale: 0.4 }}
                    animate={{ scale: 1 }}
                    transition={{ ...MOTION_SPRING, delay: dealDelay + 0.28 }}
                  />
                  <motion.line
                    x1="3"
                    y1="27"
                    x2="42"
                    y2="27"
                    stroke="#111111"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.38, delay: dealDelay + 0.32 }}
                  />
                </svg>
              )}

              {card.kind === 'photo' && (
                <div className="relative flex items-center justify-center pt-0.5">
                  <svg viewBox="0 0 44 32" className="w-11 h-8" fill="none" aria-hidden="true">
                    <path
                      d="M5 11 V5 H11 M33 5 H39 V11 M39 21 V27 H33 M11 27 H5 V21"
                      stroke="#111111"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="22" cy="16" r="5.5" stroke="#E11D2E" strokeWidth="1.5" />
                  </svg>
                  {!reduced && active && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [0, 0.9, 0], scale: [0.5, 1.4, 0.5] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        delay: dealDelay + 0.5,
                        repeatDelay: 1.4,
                      }}
                      className="pointer-events-none absolute w-6 h-6 rounded-full bg-[#E11D2E]/15"
                    />
                  )}
                </div>
              )}

              <span className="text-[11px] font-medium text-[#6B6B6B] mt-1.5 leading-none">
                {card.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   ESCENA 03: PRODUCCIÓN AUDIOVISUAL (~80% del escenario, 100% contenida en celular)
   Claqueta clap + REC parpadeante + cronómetro 02:30:00 + calendario 45 días SVG
   ============================================================================ */
function formatStopwatch(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SceneAudiovisual({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const targetSeconds = 2 * 3600 + 30 * 60; // 02:30:00
  const [elapsedSec, setElapsedSec] = useState<number>(() => (reduced ? targetSeconds : 0));

  useEffect(() => {
    if (reduced) {
      setElapsedSec(targetSeconds);
      return;
    }
    if (!active) return;

    const start = performance.now() + 420;
    const duration = 1400;
    let rafId = 0;

    const tick = (now: number) => {
      if (now < start) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setElapsedSec(Math.round(targetSeconds * eased));
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, reduced, targetSeconds]);

  const calendarTicks = Array.from({ length: 45 }, (_, i) => i + 1);

  return (
    <div
      className={`relative w-full min-h-[330px] sm:min-h-[360px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg p-4 sm:p-7 overflow-hidden flex flex-col justify-between select-none ${
        !active ? 'ces-paused' : ''
      }`}
      aria-label="Ilustración animada de producción audiovisual: claqueta, cronómetro de dos horas treinta y calendario de 45 días"
    >
      {/* Fila superior: Claqueta + REC & Cronómetro (fluida y sin recortes en móvil 320px+) */}
      <div className="flex items-center justify-between gap-4 sm:gap-7">
        {/* Claqueta SVG con espacio superior interno en viewBox para que el clap nunca se corte */}
        <svg
          viewBox="0 0 132 130"
          className="w-[104px] h-[102px] sm:w-[144px] sm:h-[142px] shrink-0"
          fill="none"
          aria-hidden="true"
        >
          {/* Barra superior giratoria (clap) */}
          <motion.g
            style={{ transformOrigin: '10px 56px' }}
            initial={reduced ? { rotate: 0 } : { rotate: -26 }}
            animate={reduced ? { rotate: 0 } : { rotate: [-26, -30, 0, -4, 0] }}
            transition={{
              duration: 0.72,
              times: [0, 0.25, 0.55, 0.72, 1],
              ease: MOTION_EASE,
              delay: 0.12,
            }}
          >
            <rect
              x="10"
              y="38"
              width="110"
              height="18"
              rx="2.5"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="1.5"
            />
            <path
              d="M28 38 L21 56 M52 38 L45 56 M76 38 L69 56 M100 38 L93 56"
              stroke="#E11D2E"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Cuerpo inferior de la claqueta */}
          <rect
            x="10"
            y="56"
            width="110"
            height="68"
            rx="3.5"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="1.5"
          />
          <line x1="10" y1="74" x2="120" y2="74" stroke="#111111" strokeWidth="1.5" />
          <line x1="24" y1="90" x2="72" y2="90" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.45" />
          <line x1="24" y1="105" x2="58" y2="105" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.28" />
          <circle cx="102" cy="100" r="6.5" stroke="#E11D2E" strokeWidth="1.5" />
        </svg>

        <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E11D2E] ces-rec-blink shrink-0" />
            <span className="text-xs font-semibold tracking-[0.14em] text-[#111111]">
              REC
            </span>
          </div>
          <p className="text-[26px] sm:text-[38px] font-semibold tracking-[-0.025em] text-[#111111] tabular-nums leading-none">
            {formatStopwatch(elapsedSec)}
          </p>
          <p className="text-xs sm:text-sm text-[#6B6B6B]">Duración por sesión</p>
        </div>
      </div>

      {/* Tira de calendario de 45 días en un solo SVG responsivo (nunca se desborda en móvil) */}
      <div className="mt-5 pt-4 border-t border-[#EAEAEA]">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-[#E11D2E]">Día 1</span>
          <span className="text-[#6B6B6B]">Ciclo de 45 días</span>
          <span className="font-semibold text-[#E11D2E]">Día 45</span>
        </div>

        <svg
          viewBox="0 0 380 54"
          className="w-full h-[46px] sm:h-[54px] block"
          fill="none"
          aria-hidden="true"
        >
          {/* Arco conector del Día 1 al Día 45 */}
          <motion.path
            d="M 10 30 Q 190 -4 370 30"
            stroke="#E11D2E"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.95, delay: reduced ? 0 : 0.45, ease: MOTION_EASE }}
          />

          {/* Nodos Día 1 y Día 45 */}
          <motion.circle
            cx="10"
            cy="30"
            r="4.5"
            fill="#E11D2E"
            initial={reduced ? { scale: 1 } : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...MOTION_SPRING, delay: reduced ? 0 : 0.35 }}
          />
          <motion.circle
            cx="370"
            cy="30"
            r="4.5"
            fill="#E11D2E"
            initial={reduced ? { scale: 1 } : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...MOTION_SPRING, delay: reduced ? 0 : 1.25 }}
          />

          {/* 45 marcas de día distribuidas de x=10 a x=370 */}
          {calendarTicks.map((day, i) => {
            const x = 10 + (i * 360) / 44;
            const isEdge = day === 1 || day === 45;
            const isWeek = day % 7 === 0;
            const yTop = isEdge ? 36 : isWeek ? 40 : 44;
            return (
              <line
                key={day}
                x1={x}
                y1={yTop}
                x2={x}
                y2={52}
                stroke={isEdge ? '#E11D2E' : '#111111'}
                strokeOpacity={isEdge ? 1 : isWeek ? 0.48 : 0.2}
                strokeWidth={isEdge ? 2.2 : 1.5}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
   ESCENA 04: PAUTA SEGMENTADA — MAPA REAL DE TABASCO (~80% del escenario)
   ============================================================================ */
const TARGETING_CHIPS = ['Zona', 'Edad', 'Intereses'] as const;

export function SceneTabascoTargeting({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [activeTier, setActiveTier] = useState<number>(() => (reduced ? 2 : 0));
  const [manualOverride, setManualOverride] = useState(false);

  useEffect(() => {
    if (reduced) {
      setActiveTier(2);
      return;
    }
    if (!active || manualOverride) return;

    setActiveTier(0);
    const t1 = window.setTimeout(() => setActiveTier(1), 1150);
    const t2 = window.setTimeout(() => setActiveTier(2), 2150);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [active, manualOverride, reduced]);

  return (
    <div
      className={`relative w-full min-h-[330px] sm:min-h-[360px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg p-4 sm:p-6 flex flex-col justify-between select-none ${
        !active ? 'ces-paused' : ''
      }`}
      aria-label="Mapa ilustrado de Tabasco con segmentación por zona, edad e intereses"
    >
      <div className="relative w-full flex-1 flex items-center justify-center py-1">
        <svg
          viewBox="0 0 600 291"
          className="w-full max-w-[520px] h-auto overflow-visible"
          fill="none"
          role="img"
          aria-label="Mapa de cobertura en Tabasco con Villahermosa y 11 municipios"
        >
          <motion.path
            d={TABASCO_SVG_PATH}
            fill="#EDEDED"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, delay: reduced ? 0 : 0.55 }}
          />

          <motion.path
            d={TABASCO_SVG_PATH}
            stroke="#111111"
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: MOTION_EASE }}
          />

          <motion.circle
            cx={231}
            cy={138}
            r={62}
            stroke="#E11D2E"
            strokeWidth="1.35"
            strokeDasharray="4 4"
            fill="rgba(225, 29, 46, 0.04)"
            style={{ transformOrigin: '231px 138px' }}
            initial={reduced ? { scale: 1, opacity: 0.7 } : { scale: 0.15, opacity: 0 }}
            animate={{
              scale: activeTier === 0 ? 0.85 : activeTier === 1 ? 1.15 : 1.45,
              opacity: 0.75,
            }}
            transition={{ ...MOTION_SPRING, stiffness: 260, damping: 25 }}
          />

          {TABASCO_CITIES.map((city, idx) => {
            const visible = city.tier <= activeTier;
            const staggerDelay = reduced
              ? 0
              : city.tier === 0
                ? 0.45 + idx * 0.08
                : (idx % 4) * 0.08;

            return (
              <g key={city.name}>
                {visible && (
                  <>
                    {!reduced && (
                      <circle
                        cx={city.x}
                        cy={city.y}
                        r={city.primary ? 7.5 : 5}
                        stroke="#E11D2E"
                        strokeWidth="1.25"
                        fill="none"
                        className="ces-radar-ping"
                        style={{ animationDelay: `${(idx % 5) * 0.35}s` }}
                      />
                    )}
                    <motion.circle
                      cx={city.x}
                      cy={city.y}
                      r={city.primary ? 5.6 : 4}
                      fill="#E11D2E"
                      stroke="#FFFFFF"
                      strokeWidth="1.3"
                      initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ ...MOTION_SPRING, delay: staggerDelay }}
                    />
                  </>
                )}

                {city.primary && visible && (
                  <motion.g
                    initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: reduced ? 0 : 0.55 }}
                  >
                    <rect
                      x={city.x + 10}
                      y={city.y - 20}
                      width="88"
                      height="21"
                      rx="4"
                      fill="#FFFFFF"
                      stroke="#EAEAEA"
                      strokeWidth="1"
                    />
                    <text
                      x={city.x + 54}
                      y={city.y - 6}
                      textAnchor="middle"
                      fill="#111111"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="Poppins, sans-serif"
                    >
                      Villahermosa
                    </text>
                  </motion.g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 pt-3 border-t border-[#EAEAEA] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {TARGETING_CHIPS.map((label, tierIdx) => {
            const isLit = tierIdx <= activeTier;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setManualOverride(true);
                  setActiveTier(tierIdx);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                  isLit
                    ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                    : 'border-[#EAEAEA] bg-white text-[#6B6B6B] hover:border-[#111111]/40 hover:text-[#111111]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-[#6B6B6B] tabular-nums">
          {TABASCO_CITIES.filter((c) => c.tier <= activeTier).length} zonas activas
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   ESCENA 05: REPORTE MENSUAL — LAPTOP REAL (~82% del escenario)
   Pantalla con bisel + webcam + bisagra + base en trapecio en perspectiva con teclado y trackpad
   ============================================================================ */
const REPORT_TITLE = 'Reporte mensual';
const REPORT_BARS = [32, 48, 40, 66, 86];
const REPORT_KPIS = ['Alcance', 'Interacciones', 'Mensajes'] as const;

// 4 filas de teclas reales en perspectiva dentro de la base en trapecio (viewBox 0 0 440 76)
const KEYBOARD_ROWS = [
  { y: 12, count: 12, xStart: 56, xEnd: 384, h: 7 },
  { y: 23, count: 12, xStart: 46, xEnd: 394, h: 7.5 },
  { y: 34.5, count: 11, xStart: 36, xEnd: 404, h: 8 },
  { y: 46.5, count: 7, xStart: 28, xEnd: 412, h: 8 },
];

export function SceneMonthlyReport({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [typedChars, setTypedChars] = useState<number>(() =>
    reduced ? REPORT_TITLE.length : 0
  );
  const [activeKey, setActiveKey] = useState<number>(-1);

  useEffect(() => {
    if (reduced) {
      setTypedChars(REPORT_TITLE.length);
      setActiveKey(-1);
      return;
    }
    if (!active) return;

    setTypedChars(0);
    let idx = 0;
    let intervalId = 0;

    const startTimeout = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        idx += 1;
        setTypedChars(idx);
        setActiveKey((idx * 7 + 3) % 42);
        if (idx >= REPORT_TITLE.length) {
          window.clearInterval(intervalId);
          window.setTimeout(() => setActiveKey(-1), 240);
        }
      }, 68);
    }, 420);

    return () => {
      window.clearTimeout(startTimeout);
      window.clearInterval(intervalId);
    };
  }, [active, reduced]);

  const isTypingDone = typedChars >= REPORT_TITLE.length;

  let keyCounter = 0;

  return (
    <div
      className="relative w-full min-h-[340px] sm:min-h-[370px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg px-3 py-5 sm:px-6 sm:py-6 flex flex-col items-center justify-center overflow-hidden select-none"
      aria-label="Ilustración animada de laptop real abriéndose y escribiendo un reporte mensual"
    >
      <div className="w-full max-w-[460px]" style={{ perspective: '1050px' }}>
        {/* TAPA / PANTALLA CON BISEL Y WEBCAM (se abre desde cerrada -86deg -> 0deg) */}
        <motion.div
          initial={reduced ? { rotateX: 0, opacity: 1 } : { rotateX: -86, opacity: 0.35 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ ...MOTION_SPRING, stiffness: 250, damping: 24 }}
          style={{ transformOrigin: '50% 100%', transformStyle: 'preserve-3d' }}
          className="mx-[7%] bg-[#111111] rounded-t-xl p-[6px] sm:p-[7px] pb-[7px]"
        >
          {/* Webcam centrada en el bisel superior */}
          <div className="flex items-center justify-center pb-[4px]">
            <span className="w-1.5 h-1.5 rounded-full bg-white/45" />
          </div>

          {/* Pantalla interior blanca */}
          <div className="bg-white rounded-[5px] px-3 py-3 sm:px-4 sm:py-3.5">
            {/* Encabezado de reporte + leyenda mínima Ilustrativo */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EAEAEA]">
              <div className="min-h-[20px] flex items-center">
                <span className="text-[13px] sm:text-sm font-semibold tracking-[-0.015em] text-[#111111]">
                  {REPORT_TITLE.slice(0, typedChars)}
                </span>
                {!reduced && !isTypingDone && (
                  <span className="inline-block w-[1.5px] h-3.5 bg-[#E11D2E] ml-0.5 ces-rec-blink" />
                )}
              </div>
              <span className="text-[10px] text-[#6B6B6B] shrink-0">Ilustrativo</span>
            </div>

            {/* Líneas de texto escribiéndose */}
            <div className="mt-2.5 space-y-1.5">
              {[76, 52].map((w, i) => (
                <motion.div
                  key={w}
                  initial={{ scaleX: reduced ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.45,
                    delay: reduced ? 0 : 0.8 + i * 0.14,
                    ease: MOTION_EASE,
                  }}
                  style={{ width: `${w}%` }}
                  className="h-[3px] bg-[#EAEAEA] rounded-full origin-left"
                />
              ))}
            </div>

            {/* Barras que crecen + línea de tendencia al alza */}
            <div className="mt-3 relative h-[66px] sm:h-[74px] border-b border-[#EAEAEA] flex items-end justify-between gap-2.5 px-2 pb-1">
              {REPORT_BARS.map((heightPct, i) => (
                <motion.div
                  key={i}
                  initial={{ scaleY: reduced ? 1 : 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{
                    ...MOTION_SPRING,
                    stiffness: 280,
                    damping: 24,
                    delay: reduced ? 0 : 0.95 + i * 0.075,
                  }}
                  style={{ height: `${heightPct}%` }}
                  className="flex-1 bg-[#111111]/12 rounded-t-[2px] origin-bottom"
                />
              ))}

              <svg
                viewBox="0 0 240 60"
                className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M 14 48 L 68 35 L 122 39 L 176 21 L 228 8"
                  stroke="#E11D2E"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, delay: reduced ? 0 : 1.2, ease: MOTION_EASE }}
                />
                <motion.circle
                  cx="228"
                  cy="8"
                  r="3"
                  fill="#E11D2E"
                  initial={reduced ? { scale: 1 } : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ ...MOTION_SPRING, delay: reduced ? 0 : 1.9 }}
                />
              </svg>
            </div>

            {/* 3 indicadores: Alcance, Interacciones, Mensajes (sin cortarse jamás) */}
            <div className="mt-3 flex flex-wrap sm:grid sm:grid-cols-3 gap-1.5">
              {REPORT_KPIS.map((kpi, idx) => (
                <motion.div
                  key={kpi}
                  initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...MOTION_SPRING, delay: reduced ? 0 : 1.35 + idx * 0.08 }}
                  className="flex-1 min-w-fit border border-[#EAEAEA] rounded px-2 py-1.5 flex items-center justify-between gap-1 bg-white"
                >
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#111111] whitespace-nowrap">
                    {kpi}
                  </span>
                  <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M3 9 L9 3 M9 3 H4.5 M9 3 V7.5"
                      stroke="#E11D2E"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* BISAGRA + BASE EN TRAPECIO EN PERSPECTIVA CON TECLADO Y TRACKPAD */}
        <svg
          viewBox="0 0 440 84"
          className="w-full h-auto block -mt-[1px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Bisagra visible centrada */}
          <rect x="64" y="0" width="312" height="5" rx="1.5" fill="#111111" />
          <rect x="192" y="1" width="56" height="3" rx="1.5" fill="#FFFFFF" fillOpacity="0.35" />

          {/* Base superior en trapecio en perspectiva */}
          <path
            d="M 32 4 L 408 4 L 434 72 C 435.5 76 432.5 80 428 80 L 12 80 C 7.5 80 4.5 76 6 72 Z"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Borde frontal del chasis */}
          <path
            d="M 8 73 L 432 73"
            stroke="#111111"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />

          {/* Teclas reales en perspectiva (4 filas) que se iluminan al escribir */}
          {KEYBOARD_ROWS.map((row, rIdx) => {
            const totalW = row.xEnd - row.xStart;
            const gap = 4.5;
            const keyW = (totalW - gap * (row.count - 1)) / row.count;

            return Array.from({ length: row.count }, (_, cIdx) => {
              const id = keyCounter++;
              const isSpacebar = rIdx === 3 && cIdx === 3;
              const x = row.xStart + cIdx * (keyW + gap);
              const w = isSpacebar ? keyW * 1.15 : keyW;
              const lit = activeKey === id;

              return (
                <rect
                  key={`k-${rIdx}-${cIdx}`}
                  x={x}
                  y={row.y}
                  width={w}
                  height={row.h}
                  rx="1.5"
                  fill={lit ? '#E11D2E' : '#EAEAEA'}
                  stroke={lit ? '#E11D2E' : '#111111'}
                  strokeOpacity={lit ? 1 : 0.2}
                  strokeWidth="0.9"
                />
              );
            });
          })}

          {/* Trackpad centrado debajo del teclado */}
          <path
            d="M 176 58 L 264 58 L 270 70 L 170 70 Z"
            fill="#FAFAFA"
            stroke="#111111"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
