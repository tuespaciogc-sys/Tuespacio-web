import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, X } from 'lucide-react';
import {
  PDF_GRAPHIC_DESIGN_ITEMS,
  PDF_PHOTOGRAPHY_ITEMS,
  PDF_REELS_ITEMS,
  PdfVisualItem,
} from '../data/defaultContent';
import { ProjectItem, ServiceCategory } from '../types';
import { DiagonalArrowIcon } from './BrandIcons';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { PageHeroCover } from './PageHeroCover';

gsap.registerPlugin(ScrollTrigger);

interface PortfolioSectionProps {
  projects?: ProjectItem[];
  onQuoteSimilar: (category: ServiceCategory) => void;
  onBackHome: () => void;
}

type GalleryTab = 'fotografia' | 'diseno' | 'reels';

const TAB_TITLE_ACCENT: Record<GalleryTab, string> = {
  fotografia: 'en cámara.',
  diseno: 'arte.',
  reels: 'producción.',
};

export function PortfolioSection({
  onQuoteSimilar,
  onBackHome,
}: PortfolioSectionProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<GalleryTab>('fotografia');
  const [lightboxItem, setLightboxItem] = useState<PdfVisualItem | null>(null);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  // GSAP staggered scroll entrance for gallery grids
  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.js-portfolio-item',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.js-portfolio-grid',
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [activeTab, prefersReduced]);

  const top3Reels = PDF_REELS_ITEMS.filter((r) => r.format === 'top3');
  const verticalReels = PDF_REELS_ITEMS.filter((r) => r.format === 'reel');

  return (
    <section
      ref={sectionRef}
      id="portafolio"
      className={`overflow-x-clip transition-colors duration-500 ${
        activeTab === 'reels' ? 'bg-[#0B0B0D] text-white' : 'bg-white text-[#0B0B0D]'
      }`}
    >
      {/* Full-Viewport Animated Cover synced with active tab title */}
      <PageHeroCover
        eyebrow="/portafolio"
        title="Portafolio"
        accentWord={TAB_TITLE_ACCENT[activeTab]}
        subtitle="Selección real de fotografía editorial, dirección de arte y producción audiovisual."
        corridorWords={['cámara', 'arte', 'producción']}
        onBackHome={onBackHome}
      />

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        {/* Ultra-Clean Gallery Header with Dynamic Animated Subtitle per Tab */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 sm:mb-20">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
              Selección oficial
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[0.98] flex flex-wrap items-baseline gap-x-3">
              <span>Portafolio</span>
              <span className="inline-block overflow-hidden align-bottom">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activeTab}
                    initial={{ y: 26, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -26, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                    className="inline-block font-editorial italic font-normal text-[#E11D2E] text-[1.08em]"
                  >
                    {TAB_TITLE_ACCENT[activeTab]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Categorías del portafolio"
            className={`flex items-center gap-1 p-1 rounded-full overflow-x-auto max-w-full border ${
              activeTab === 'reels'
                ? 'bg-[#141416] border-white/12'
                : 'bg-[#F6F6F5] border-black/10'
            }`}
          >
            {(
              [
                { id: 'fotografia', label: 'Fotografía' },
                { id: 'diseno', label: 'Diseño' },
                { id: 'reels', label: 'Reels & Video' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative min-h-[42px] px-5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? activeTab === 'reels'
                        ? 'text-[#0B0B0D]'
                        : 'text-white'
                      : activeTab === 'reels'
                        ? 'text-neutral-400 hover:text-white'
                        : 'text-neutral-600 hover:text-[#0B0B0D]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolio-gallery-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className={`absolute inset-0 rounded-full ${
                        activeTab === 'reels' ? 'bg-white' : 'bg-[#0B0B0D]'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* TAB 1: Fotografía -> "en cámara." */}
          {activeTab === 'fotografia' && (
            <motion.div
              key="tab-fotografia"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="js-portfolio-grid grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-7"
            >
              {PDF_PHOTOGRAPHY_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-cursor="Ver"
                  onClick={() => setLightboxItem(item)}
                  className="js-portfolio-item group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#141416] text-left focus-visible:outline-2 focus-visible:outline-[#E11D2E] hover:-translate-y-1 transition-transform duration-300"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                      item.id === 'foto-04' ? 'object-top scale-[1.06]' : 'object-center'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300">
                    <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                      {item.tag}
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold text-white leading-tight mt-0.5">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </motion.div>
          )}

          {/* TAB 2: Diseño Gráfico -> "arte." */}
          {activeTab === 'diseno' && (
            <motion.div
              key="tab-diseno"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="js-portfolio-grid grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6"
            >
              {PDF_GRAPHIC_DESIGN_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-cursor="Ver"
                  onClick={() => setLightboxItem(item)}
                  className="js-portfolio-item group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#F6F6F5] border border-black/10 text-left focus-visible:outline-2 focus-visible:outline-[#E11D2E] hover:-translate-y-1 transition-transform duration-300"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3.5 sm:p-5">
                    <div>
                      <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                        {item.tag}
                      </p>
                      <p className="font-display text-xs sm:text-base font-bold text-white leading-tight mt-0.5">
                        {item.title}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </motion.div>
          )}

          {/* TAB 3: Reels & Video -> "producción." (UNALTERED Original Link Preview Covers) */}
          {activeTab === 'reels' && (
            <motion.div
              key="tab-reels"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="js-portfolio-grid space-y-8"
            >
              {/* Widescreen Top 3 Productions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {top3Reels.map((ep) => (
                  <a
                    key={ep.id}
                    href={ep.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Ver"
                    className="js-portfolio-item group relative aspect-[16/9] rounded-2xl overflow-hidden border border-white/15 bg-[#141416] block hover:-translate-y-1 transition-transform duration-300"
                  >
                    <img
                      src={ep.imageUrl}
                      alt={`Top 3 — ${ep.title}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover blur-[3px] scale-[1.08] brightness-[0.72] transition-all duration-500 ease-out group-hover:blur-[1.5px] group-hover:scale-[1.11] group-hover:brightness-[0.82]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0B0B0D] group-hover:bg-[#E11D2E] group-hover:text-white text-xs sm:text-sm font-semibold shadow-xl transition-all duration-200 group-hover:scale-105">
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Ver</span>
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                          Top 3 · Episodio
                        </p>
                        <p className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                          {ep.title}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-white/85 group-hover:text-white">
                        <span>{ep.platform}</span>
                        <DiagonalArrowIcon className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>

              {/* Vertical Reels Grid (All 7 Real Facebook / TikTok Reels — Softly Diffused with Centered "Ver" Button) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {verticalReels.map((reel) => (
                  <a
                    key={reel.id}
                    href={reel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Ver"
                    className="js-portfolio-item group relative aspect-[9/16] rounded-2xl overflow-hidden border border-white/15 bg-[#141416] block hover:-translate-y-1 transition-transform duration-300"
                  >
                    <img
                      src={reel.imageUrl}
                      alt={reel.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover blur-[3.5px] scale-[1.09] brightness-[0.72] transition-all duration-500 ease-out group-hover:blur-[2px] group-hover:scale-[1.12] group-hover:brightness-[0.82]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white text-[#0B0B0D] group-hover:bg-[#E11D2E] group-hover:text-white text-xs sm:text-sm font-semibold shadow-xl transition-all duration-200 group-hover:scale-105">
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Ver</span>
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                        {reel.platform}
                      </p>
                      <p className="font-display text-sm font-bold text-white leading-snug mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate">{reel.title}</span>
                        <DiagonalArrowIcon className="w-3.5 h-3.5 shrink-0 text-white/80 group-hover:text-white" />
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimal Internal Footer Action */}
        <div
          className={`mt-12 pt-6 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 text-xs sm:text-sm ${
            activeTab === 'reels' ? 'border-white/10 text-neutral-400' : 'border-black/10 text-neutral-600'
          }`}
        >
          <span>¿Quieres producir tu próxima campaña con nosotros?</span>
          <button
            type="button"
            onClick={() => onQuoteSimilar('Audiovisual')}
            className={`inline-flex items-center gap-1.5 font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'reels'
                ? 'text-white hover:text-[#FF2438]'
                : 'text-[#0B0B0D] hover:text-[#E11D2E]'
            }`}
          >
            <span>Cotizar producción</span>
            <DiagonalArrowIcon className="w-3.5 h-3.5 text-[#E11D2E]" />
          </button>
        </div>
      </div>

      {/* Lightbox Modal for Photography & Graphic Design */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#0B0B0D] text-white rounded-2xl overflow-hidden border border-white/15"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E11D2E]">
                    {lightboxItem.tag}
                  </p>
                  <p className="font-display text-sm sm:text-base font-bold mt-0.5">
                    {lightboxItem.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Cerrar imagen"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  className="max-h-[75vh] w-auto object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
