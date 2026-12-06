import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AdminPanel } from './components/AdminPanel';
import { ContactFormSection } from './components/ContactFormSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { EditorialCursor, ScrollProgressBar } from './components/MotionPrimitives';
import { ActiveRoute, Navbar } from './components/Navbar';
import { PodcastPage } from './components/PodcastPage';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import { Top3Page } from './components/Top3Page';
import { AuthProvider } from './context/AuthContext';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
} from './data/defaultContent';
import { fetchPublicContent } from './services/firestoreService';
import { ProjectItem, ServiceCategory, ServiceItem, SiteConfig } from './types';

function resolveRouteFromLocation(): ActiveRoute {
  const rawPath = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const hash = window.location.hash.toLowerCase();

  if (rawPath === '/admin' || hash === '#admin') return '/admin';
  if (rawPath === '/podcast' || hash === '#podcast') return '/podcast';
  if (rawPath === '/paquetes' || hash === '#paquetes') return '/paquetes';
  if (rawPath === '/portafolio' || hash === '#portafolio') return '/portafolio';
  if (rawPath === '/top-3' || hash === '#top-3') return '/top-3';
  if (rawPath === '/contacto' || hash === '#contacto') return '/contacto';
  return '/';
}

function AgencyApp() {
  const [route, setRoute] = useState<ActiveRoute>(resolveRouteFromLocation);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [preselectedService, setPreselectedService] = useState<string | null>(null);

  const loadPublicSite = useCallback(async () => {
    const content = await fetchPublicContent();
    setSiteConfig(content.siteConfig);
    setServices(content.services);
    setProjects(content.projects);
  }, []);

  useEffect(() => {
    void loadPublicSite();
  }, [loadPublicSite]);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = resolveRouteFromLocation();
      setRoute((prev) => {
        if (prev === '/admin' && next !== '/admin') {
          void loadPublicSite();
        }
        if (prev !== next) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return next;
      });
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, [loadPublicSite]);

  const navigateTo = useCallback(
    (nextRoute: ActiveRoute) => {
      if (route === '/admin' && nextRoute !== '/admin') {
        void loadPublicSite();
      }
      if (window.location.pathname !== nextRoute || window.location.hash) {
        window.history.pushState(null, '', nextRoute);
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [route, loadPublicSite]
  );

  const handleSelectService = useCallback(
    (serviceTitle: string) => {
      setPreselectedService(serviceTitle);
      navigateTo('/contacto');
    },
    [navigateTo]
  );

  const handleQuoteSimilar = useCallback(
    (category: ServiceCategory) => {
      setPreselectedService(category);
      navigateTo('/contacto');
    },
    [navigateTo]
  );

  const handleApplyTop3 = useCallback(() => {
    setPreselectedService('Participar en Top 3 · El Reality');
    navigateTo('/contacto');
  }, [navigateTo]);

  const handleBookPodcast = useCallback(() => {
    setPreselectedService('Podcast · Patrocinio / Estudio');
    navigateTo('/contacto');
  }, [navigateTo]);

  if (route === '/admin') {
    return <AdminPanel onBackToSite={() => navigateTo('/')} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0D]">
      <ScrollProgressBar />
      <EditorialCursor />

      <Navbar
        activeRoute={route}
        ctaLabel={siteConfig.heroCtaLabel}
        onNavigate={navigateTo}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {route === '/' && (
            <motion.div
              key="route-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <HeroSection config={siteConfig} onNavigate={navigateTo} />
            </motion.div>
          )}

          {route === '/podcast' && (
            <motion.div
              key="route-podcast"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <PodcastPage
                config={siteConfig}
                onBackHome={() => navigateTo('/')}
                onBookPodcast={handleBookPodcast}
              />
            </motion.div>
          )}

          {route === '/paquetes' && (
            <motion.div
              key="route-paquetes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <ServicesSection
                services={services}
                onSelectService={handleSelectService}
                onBackHome={() => navigateTo('/')}
              />
            </motion.div>
          )}

          {route === '/portafolio' && (
            <motion.div
              key="route-portafolio"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <PortfolioSection
                projects={projects}
                onQuoteSimilar={handleQuoteSimilar}
                onBackHome={() => navigateTo('/')}
              />
            </motion.div>
          )}

          {route === '/top-3' && (
            <motion.div
              key="route-top3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <Top3Page
                config={siteConfig}
                onBackHome={() => navigateTo('/')}
                onApplyTop3={handleApplyTop3}
              />
            </motion.div>
          )}

          {route === '/contacto' && (
            <motion.div
              key="route-contacto"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <ContactFormSection
                config={siteConfig}
                services={services}
                preselectedService={preselectedService}
                onBackHome={() => navigateTo('/')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer config={siteConfig} onNavigate={navigateTo} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <AgencyApp />
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
