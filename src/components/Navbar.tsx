import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BRAND_LOGO_PATH } from '../data/defaultContent';
import { EDITORIAL_EASE } from './MotionPrimitives';

export type ActiveRoute =
  | '/'
  | '/podcast'
  | '/paquetes'
  | '/portafolio'
  | '/top-3'
  | '/ces'
  | '/contacto'
  | '/admin';

interface NavbarProps {
  activeRoute: ActiveRoute;
  ctaLabel: string;
  onNavigate: (route: ActiveRoute) => void;
}

const NAV_ITEMS: { route: ActiveRoute; label: string }[] = [
  { route: '/podcast', label: 'Podcast' },
  { route: '/paquetes', label: 'Paquetes' },
  { route: '/portafolio', label: 'Portafolio' },
  { route: '/top-3', label: 'Top 3' },
  { route: '/ces', label: 'CES' },
  { route: '/contacto', label: 'Contacto' },
];

export function Navbar({ activeRoute, ctaLabel, onNavigate }: NavbarProps) {
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [glintKey, setGlintKey] = useState(0);
  const logoControls = useAnimationControls();

  const isLight = activeRoute === '/ces';

  // Smooth silk-bandana knot entrance + continuous gentle breeze sway (only on dark routes)
  useEffect(() => {
    if (prefersReduced || isLight) {
      logoControls.set({ rotate: 0, scale: 1, opacity: 1, y: 0, skewX: 0 });
      return;
    }
    let cancelled = false;

    const runSequence = async () => {
      await logoControls.start({
        rotate: [-28, 10, -5, 2, 0],
        scale: [0.65, 1.09, 0.96, 1.02, 1],
        opacity: [0, 1, 1, 1, 1],
        transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
      });
      if (cancelled) return;
      setGlintKey((k) => k + 1);

      logoControls.start({
        rotate: [0, -5, 3.2, -2.2, 0],
        y: [0, -1.6, 0.8, -0.7, 0],
        skewX: [0, 1.8, -1.2, 0.6, 0],
        transition: {
          duration: 6.2,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      });
    };

    void runSequence();
    return () => {
      cancelled = true;
      logoControls.stop();
    };
  }, [isLight, logoControls, prefersReduced]);

  const triggerBandanaFlick = () => {
    if (prefersReduced || isLight) return;
    setGlintKey((k) => k + 1);
    void logoControls
      .start({
        rotate: [0, -16, 11, -5, 0],
        scale: [1, 1.12, 0.95, 1.03, 1],
        y: [0, -2.5, 0.5, -0.5, 0],
        transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
      })
      .then(() => {
        logoControls.start({
          rotate: [0, -5, 3.2, -2.2, 0],
          y: [0, -1.6, 0.8, -0.7, 0],
          skewX: [0, 1.8, -1.2, 0.6, 0],
          transition: {
            duration: 6.2,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        });
      });
  };

  const handleNav = (route: ActiveRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b ${
        isLight
          ? 'bg-[#FFFFFF] border-[#EAEAEA] text-[#111111]'
          : 'bg-[#0B0B0D]/95 border-white/10 text-white'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Lockup */}
        <a
          href="/"
          onMouseEnter={triggerBandanaFlick}
          onClick={(e) => {
            e.preventDefault();
            triggerBandanaFlick();
            handleNav('/');
          }}
          className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E11D2E] rounded ${
            isLight ? 'text-[#111111]' : 'text-white'
          }`}
          aria-label="Tuespacio — Inicio"
        >
          <span className="relative inline-flex items-center justify-center w-8 h-8 shrink-0">
            <motion.span
              animate={logoControls}
              style={{ transformOrigin: '64% 34%' }}
              className="inline-flex items-center justify-center w-7 h-7 will-change-transform"
            >
              <img
                src={BRAND_LOGO_PATH}
                alt="Logo Tuespacio"
                width={28}
                height={28}
                className={`h-7 w-7 object-contain ${isLight ? 'brightness-0' : ''}`}
              />
            </motion.span>

            {/* Separate Knot-Glint Layer in Matte Red & White (dark navbar only) */}
            <AnimatePresence>
              {glintKey > 0 && !prefersReduced && !isLight && (
                <motion.span
                  key={`glint-${glintKey}`}
                  aria-hidden="true"
                  initial={{ opacity: 0.9, scale: 0.3 }}
                  animate={{ opacity: 0, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.58, ease: 'easeOut' }}
                  className="absolute left-[64%] top-[30%] w-8 h-8 -ml-4 -mt-4 pointer-events-none"
                >
                  {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
                    <i
                      key={deg}
                      style={{
                        transform: `rotate(${deg}deg)`,
                        transformOrigin: '50% 16px',
                      }}
                      className={`absolute left-1/2 top-1/2 w-[1.5px] h-2 -ml-[0.75px] -mt-4 rounded-full ${
                        idx % 2 === 0 ? 'bg-[#E11D2E]' : 'bg-white'
                      }`}
                    />
                  ))}
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          <span className="font-display text-base sm:text-lg font-bold tracking-[-0.03em]">
            TUESPACIO
          </span>
        </a>

        {/* Zone 2: Dedicated Slash-Route Navigation Links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] font-medium tracking-[0.01em]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors duration-150 relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1.5px] after:bg-[#E11D2E] after:origin-left after:transition-transform after:duration-200 ${
                  isLight
                    ? isActive
                      ? 'text-[#111111] after:scale-x-100'
                      : 'text-[#6B6B6B] hover:text-[#111111] after:scale-x-0 hover:after:scale-x-100'
                    : isActive
                      ? 'text-white after:scale-x-100'
                      : 'text-neutral-400 hover:text-white after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          {isLight ? (
            <button
              type="button"
              onClick={() => handleNav('/contacto')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-medium text-[#111111] bg-white border border-[#EAEAEA] hover:border-[#111111] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {ctaLabel}
            </button>
          ) : (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={() => handleNav('/contacto')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-[#0B0B0D] bg-white hover:bg-[#E11D2E] hover:text-white rounded-full transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              {ctaLabel}
            </motion.button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors duration-150 ${
              isLight
                ? 'text-[#111111] border-[#EAEAEA] hover:border-[#111111]'
                : 'text-neutral-200 hover:text-white border-white/15'
            }`}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.6} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
            className={`md:hidden overflow-hidden border-t ${
              isLight
                ? 'border-[#EAEAEA] bg-white text-[#111111]'
                : 'border-white/10 bg-[#0B0B0D] text-white'
            }`}
          >
            <nav aria-label="Navegación móvil" className="px-5 py-4 flex flex-col gap-1">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/');
                }}
                aria-current={activeRoute === '/' ? 'page' : undefined}
                className={`min-h-[44px] flex items-center justify-between text-base font-medium border-b ${
                  isLight
                    ? 'border-[#EAEAEA] text-[#111111]'
                    : activeRoute === '/'
                      ? 'border-white/5 text-white'
                      : 'border-white/5 text-neutral-300 hover:text-white'
                }`}
              >
                <span>Inicio</span>
                <span className={`text-xs ${isLight ? 'text-[#6B6B6B]' : 'text-neutral-500'}`}>
                  /
                </span>
              </a>

              {NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={item.route}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(item.route);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[44px] flex items-center justify-between text-base font-medium border-b last:border-b-0 ${
                      isLight
                        ? isActive
                          ? 'border-[#EAEAEA] text-[#E11D2E]'
                          : 'border-[#EAEAEA] text-[#111111]'
                        : isActive
                          ? 'border-white/5 text-[#E11D2E]'
                          : 'border-white/5 text-neutral-200 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className={`text-xs ${isLight ? 'text-[#6B6B6B]' : 'text-neutral-500'}`}>
                      {item.route}
                    </span>
                  </a>
                );
              })}

              <button
                type="button"
                onClick={() => handleNav('/contacto')}
                className={`mt-3 w-full min-h-[46px] px-4 py-2.5 text-sm font-medium transition-colors ${
                  isLight
                    ? 'text-[#111111] bg-white border border-[#EAEAEA] hover:border-[#111111] rounded-md'
                    : 'font-semibold text-[#0B0B0D] bg-white hover:bg-[#E11D2E] hover:text-white rounded-full'
                }`}
              >
                {ctaLabel}
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
