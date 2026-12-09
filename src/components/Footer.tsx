import { Lock } from 'lucide-react';
import { BRAND_LOGO_PATH, OFFICIAL_LINKS } from '../data/defaultContent';
import { SiteConfig } from '../types';
import {
  DiagonalArrowIcon,
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './BrandIcons';
import { ActiveRoute } from './Navbar';

interface FooterProps {
  config: SiteConfig;
  onNavigate: (route: ActiveRoute) => void;
}

export function Footer({ config, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();
  const whatsappDigits = (config.whatsappNumber || '529932081074').replace(/\D/g, '');

  const socials = [
    { label: 'Instagram', href: OFFICIAL_LINKS.instagram, Icon: InstagramIcon },
    { label: 'TikTok', href: OFFICIAL_LINKS.tiktok, Icon: TikTokIcon },
    { label: 'Facebook', href: OFFICIAL_LINKS.facebook, Icon: FacebookIcon },
    { label: 'YouTube', href: OFFICIAL_LINKS.youtube, Icon: YouTubeIcon },
  ];

  return (
    <footer className="bg-[#0B0B0D] text-neutral-300 border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="sm:col-span-2 md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity"
            >
              <img
                src={BRAND_LOGO_PATH}
                alt="Logo Tuespacio"
                width={24}
                height={24}
                className="h-6 w-6 object-contain"
              />
              <span className="font-display text-base font-bold tracking-[-0.03em]">
                TUESPACIO
              </span>
            </button>
            <p className="text-sm text-neutral-400">
              Somos tuespacio · {config.location}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-white/30 bg-white/10 hover:border-[#E11D2E] hover:bg-[#E11D2E] text-white inline-flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-3">Sitio oficial</p>
            <div className="flex flex-col gap-2.5">
              {(
                [
                  { route: '/', label: 'Inicio' },
                  { route: '/podcast', label: 'Podcast' },
                  { route: '/paquetes', label: 'Paquetes' },
                  { route: '/portafolio', label: 'Portafolio' },
                  { route: '/top-3', label: 'Top 3' },
                  { route: '/ces', label: 'Campaña CES' },
                  { route: '/contacto', label: 'Contacto' },
                ] as const
              ).map((item) => (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.route);
                  }}
                  className="text-left hover:text-white transition-colors w-fit"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-3">Plataformas</p>
            <div className="flex flex-col gap-2.5">
              {socials.map(({ label, href }) => (
                <a
                  key={`link-${label}`}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors w-fit"
                >
                  <span>{label}</span>
                  <DiagonalArrowIcon className="w-3.5 h-3.5 text-neutral-400" />
                </a>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 md:col-span-2 space-y-2.5 text-sm">
            <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-3">Contacto</p>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-sans tabular-nums text-neutral-200 hover:text-white transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#E11D2E] shrink-0" />
              <span>{config.whatsappNumber}</span>
            </a>
            <a
              href={`mailto:${config.contactEmail}`}
              className="block text-xs text-neutral-400 hover:text-white transition-colors break-all"
            >
              {config.contactEmail}
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {year} Agencia Tuespacio</p>

          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Panel Admin</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
