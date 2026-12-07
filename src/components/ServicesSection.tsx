import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { BRAND_LOGO_PATH, ESSENTIAL_SERVICES_PDF } from '../data/defaultContent';
import { ServiceItem } from '../types';
import { DiagonalArrowIcon } from './BrandIcons';
import { AnimatedPrice, EDITORIAL_EASE } from './MotionPrimitives';
import { PageHeroCover } from './PageHeroCover';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
  onBackHome: () => void;
}

type CatalogTab = 'paquetes' | 'esenciales';

function parsePriceMeta(timeline: string): { amount: string; cadence: string } {
  const parts = timeline.split('·').map((s) => s.trim());
  const amount = parts[0] || timeline;
  const cadence = parts.slice(1).join(' · ') || 'SIN IVA';
  return { amount, cadence };
}

function getPlanCardStyle(title: string, idx: number): {
  bg: string;
  featured: boolean;
} {
  const lower = title.toLowerCase();
  if (lower.includes('ideal') || lower.includes('negocio')) return { bg: '#0B0B0D', featured: true };
  if (lower.includes('plus') || lower.includes('empresa')) return { bg: '#141416', featured: false };
  if (lower.includes('básico') || lower.includes('basico') || lower.includes('marketing')) {
    return { bg: '#161618', featured: false };
  }
  return { bg: idx % 2 === 0 ? '#141416' : '#0B0B0D', featured: idx === 1 };
}

export function ServicesSection({
  services,
  onSelectService,
  onBackHome,
}: ServicesSectionProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<CatalogTab>('paquetes');

  const [selectedTiers, setSelectedTiers] = useState<Record<string, number>>({
    'ess-pauta': 0,
    'ess-fotografia': 0,
    'ess-video': 0,
    'ess-contenido': 0,
  });
  const [includeTalent, setIncludeTalent] = useState(false);

  const formatMXN = (val: number) => `$${val.toLocaleString('es-MX')}`;

  // GSAP ScrollTrigger card choreography when switching tabs
  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.js-service-card',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.js-service-grid',
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [activeTab, prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="paquetes"
      className="bg-white text-[#0B0B0D] overflow-x-clip"
    >
      {/* Full-Viewport Animated Cover matching Home */}
      <PageHeroCover
        eyebrow="/paquetes"
        title="Paquetes &"
        accentWord="Esenciales."
        subtitle="Planes Básico, Ideal y Plus diseñados para crecer tu marca · Precios claros sin IVA."
        corridorWords={['básico', 'ideal', 'plus']}
        onBackHome={onBackHome}
      />

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        {/* Clean Catalog Switcher Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E11D2E] mb-2">
              Inversión transparente
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[#0B0B0D] leading-[1.02]">
              Elige tu plan<span className="text-[#E11D2E]">.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Cambiar entre Paquetes y Servicios Esenciales"
              className="flex items-center gap-1 p-1 bg-[#F6F6F5] border border-black/8 rounded-full"
            >
              {(
                [
                  { id: 'paquetes', label: 'Paquetes' },
                  { id: 'esenciales', label: 'Esenciales' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative min-h-[42px] px-5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors whitespace-nowrap ${
                      active ? 'text-white' : 'text-neutral-600 hover:text-[#0B0B0D]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalog-tab-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-[#0B0B0D] rounded-full"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Animated Content Switcher */}
        <AnimatePresence mode="wait">
          {activeTab === 'paquetes' ? (
            <motion.div
              key="panel-paquetes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="js-service-grid space-y-5"
            >
              {services.map((service, idx) => {
                const { bg, featured } = getPlanCardStyle(service.title, idx);
                const { amount, cadence } = parsePriceMeta(service.timeline);

                return (
                  <article
                    key={service.id}
                    style={{ backgroundColor: bg }}
                    className={`js-service-card relative overflow-hidden rounded-3xl p-6 sm:p-9 text-white grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center hover:-translate-y-1 transition-transform duration-300 border ${
                      featured ? 'border-[#E11D2E]/50' : 'border-black/15'
                    }`}
                  >
                    {featured && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2.5px] bg-[#E11D2E]"
                      />
                    )}
                    {/* Left: Bold Poppins Plan Name */}
                    <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                      <div>
                        {featured && (
                          <span className="inline-block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#FF2438] mb-2">
                            Más elegido
                          </span>
                        )}
                        <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] uppercase leading-[1.06]">
                          {service.title}
                        </h2>
                        <p className="text-sm sm:text-base text-white/75 mt-2 leading-snug">
                          {service.summary}
                        </p>
                      </div>

                      <div className="hidden lg:flex items-center gap-2 opacity-30">
                        <img
                          src={BRAND_LOGO_PATH}
                          alt=""
                          width={18}
                          height={18}
                          className="w-4.5 h-4.5 object-contain"
                        />
                      </div>
                    </div>

                    {/* Middle: Scannable Deliverables */}
                    <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/12 pt-5 lg:pt-0 lg:pl-8">
                      <ul className="space-y-2 text-sm text-white/88">
                        {service.deliverables.map((item, itemIdx) => (
                          <li
                            key={`${service.id}-${itemIdx}`}
                            className={`flex items-baseline gap-2.5 ${
                              itemIdx === 0 ? 'font-semibold text-white' : 'text-white/75'
                            }`}
                          >
                            <span aria-hidden="true" className="text-[#E11D2E] text-xs">
                              —
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Right: Price + Direct Action */}
                    <div className="lg:col-span-3 flex flex-wrap sm:flex-nowrap lg:flex-col items-center sm:items-end justify-between lg:justify-center gap-4 border-t lg:border-t-0 border-white/12 pt-5 lg:pt-0">
                      <div className="text-left lg:text-right">
                        <p className="text-3xl sm:text-4xl font-bold tracking-tight leading-none font-display tabular-nums">
                          {amount}
                        </p>
                        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-white/55 mt-2">
                          {cadence}
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onSelectService(`${service.title} (${amount})`)}
                        className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Elegir plan</span>
                        <DiagonalArrowIcon className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="panel-esenciales"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="js-service-grid grid grid-cols-1 lg:grid-cols-2 gap-5"
            >
              {ESSENTIAL_SERVICES_PDF.map((item) => {
                const activeTierIdx = selectedTiers[item.id] ?? 0;
                const activeTier = item.tiers[activeTierIdx] || item.tiers[0];
                const isContentCard = item.id === 'ess-contenido';
                const totalAmount =
                  activeTier.price +
                  (isContentCard && includeTalent && item.optionalAddon
                    ? item.optionalAddon.price
                    : 0);
                const priceDisplay =
                  isContentCard && includeTalent
                    ? formatMXN(totalAmount)
                    : activeTier.priceText;

                const selectionSummary =
                  isContentCard && includeTalent
                    ? `${item.title} · ${activeTier.label} + Talento (${priceDisplay})`
                    : `${item.title} · ${activeTier.label} (${priceDisplay})`;

                return (
                  <article
                    key={item.id}
                    className="js-service-card rounded-3xl p-6 sm:p-8 bg-[#0B0B0D] border border-black/15 text-white flex flex-col justify-between gap-6 hover:-translate-y-1 transition-transform duration-300"
                  >
                    <div className="space-y-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="w-6 h-[2px] bg-[#E11D2E] mb-3" />
                          <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight leading-[1.06]">
                            {item.title}
                          </h2>
                          <p className="text-sm text-white/70 mt-1.5">
                            {item.subtitleItalic}
                          </p>
                        </div>
                        <span className="text-[10px] font-semibold tracking-wider uppercase text-white/55 text-right shrink-0">
                          {item.badgeNote}
                        </span>
                      </div>

                      {item.bullets && (
                        <ul className="space-y-1.5 text-sm text-white/80 border-t border-white/12 pt-4">
                          {item.bullets.map((b) => (
                            <li key={b} className="flex items-baseline gap-2">
                              <span aria-hidden="true" className="text-[#E11D2E] text-xs">
                                —
                              </span>
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {item.tiers.length > 1 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {item.tiers.map((tier, tIdx) => {
                            const selected = tIdx === activeTierIdx;
                            return (
                              <button
                                key={tier.label}
                                type="button"
                                onClick={() =>
                                  setSelectedTiers((prev) => ({ ...prev, [item.id]: tIdx }))
                                }
                                className={`min-h-[46px] px-3.5 py-2.5 rounded-xl text-left transition-all border ${
                                  selected
                                    ? 'bg-white text-[#0B0B0D] border-white'
                                    : 'bg-white/6 text-white border-white/12 hover:bg-white/12'
                                }`}
                              >
                                <span className="block text-xs font-semibold leading-tight">
                                  {tier.label}
                                </span>
                                <span
                                  className={`block font-display tabular-nums text-sm font-bold mt-0.5 ${
                                    selected ? 'text-[#E11D2E]' : 'text-white/75'
                                  }`}
                                >
                                  {tier.priceText}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {activeTier.note && (
                        <p className="text-xs text-white/65 leading-relaxed">{activeTier.note}</p>
                      )}

                      {item.optionalAddon && (
                        <button
                          type="button"
                          onClick={() => setIncludeTalent((v) => !v)}
                          aria-pressed={includeTalent}
                          className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between transition-colors ${
                            includeTalent
                              ? 'bg-white text-[#0B0B0D] border-white'
                              : 'bg-white/5 text-white/90 border-white/15 hover:bg-white/10'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border ${
                                includeTalent
                                  ? 'bg-[#E11D2E] border-[#E11D2E] text-white'
                                  : 'border-white/40'
                              }`}
                            >
                              {includeTalent && <Check className="w-3 h-3" />}
                            </span>
                            <span>{item.optionalAddon.label}</span>
                          </span>
                          <span className="font-display tabular-nums font-bold">
                            +{formatMXN(item.optionalAddon.price)}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="pt-5 border-t border-white/12 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-white/60 mb-0.5">
                          {activeTier.label}
                        </p>
                        <AnimatedPrice
                          value={priceDisplay}
                          className="text-3xl sm:text-4xl font-bold tracking-tight leading-none text-white"
                        />
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onSelectService(selectionSummary)}
                        className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-white text-[#0B0B0D] hover:bg-[#E11D2E] hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Cotizar</span>
                        <DiagonalArrowIcon className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
