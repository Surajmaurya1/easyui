import { Suspense, useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ComponentDirectory } from './components/sections/ComponentDirectory';
import { COMPONENT_ROUTES } from './components/registry/component-routes';
import type { ComponentCatalogIndex } from './types/component';
import { useAnalyticsTracker } from './lib/analytics';
import { useSEO } from './lib/seo';
import { scrollToTop } from './lib/utils';
import { AlertCircle, ArrowLeft, ArrowRight, Grid, X } from 'lucide-react';
import { lazyWithPreload } from './lib/lazy-preload';

import { HeroSection as HeroSectionComponent } from './components/sections/HeroSection';
import { SponsoredBy } from './components/sponsors/SponsoredBy';
import { trackSponsorCta } from './lib/sponsor-tracking';

export const ComponentDetailPage = lazyWithPreload(() => import('./components/docs/ComponentDetailPage'));
export const DocsPage = lazyWithPreload(() => import('./components/docs/DocsPage'));
export const AllComponentsPage = lazyWithPreload(() => import('./components/sections/AllComponentsPage'), 'AllComponentsPage');
export const SponsorsPage = lazyWithPreload(() => import('./components/sponsors/SponsorsPage'), 'SponsorsPage');
export const SponsorSuccessPage = lazyWithPreload(() => import('./components/sponsors/SponsorSuccessPage'), 'SponsorSuccessPage');
export const SkillPage = lazyWithPreload(() => import('./components/skills/SkillPage'), 'SkillPage');
export const SpotlightSearch = lazyWithPreload(() => import('./components/ui/SpotlightSearch'), 'SpotlightSearch');
export const HeroSection = HeroSectionComponent;

// Fast route lookup uses the lightweight catalog index. Component detail metadata
// loads separately, on demand, for the selected component only.
const COMPONENT_MAP = new Map<string, Pick<ComponentCatalogIndex, 'id'>>(
  COMPONENT_ROUTES.map(({ id }) => [id, { id }])
);

export interface RouteState {
  activeView:
    | 'showcase'
    | 'components'
    | 'docs'
    | 'component-detail'
    | 'component-not-found'
    | 'route-not-found'
    | 'sponsors'
    | 'sponsor-success'
    | 'skill';
  selectedComponent: Pick<ComponentCatalogIndex, 'id'> | null;
  invalidComponentSlug: string | null;
  invalidRoutePath: string | null;
  activeDocTopic: string;
  componentPage: number;
}

const DOC_TOPIC_ALIASES: Record<string, string> = {
  contributing: 'collaboration',
};

const DOC_TOPIC_IDS = new Set(['introduction', 'quick-start', 'architecture', 'collaboration', 'seo']);

/**
 * Pure route parser — extracts the initial and active route state synchronously
 * from a given pathname/search string or from window.location.
 * Runs identically on server (SSR/prerender) and client (hydration/navigation).
 */
export function parseRouteFromUrl(pathname?: string, search?: string): RouteState {
  let effectivePath = pathname;
  let effectiveSearch = search;

  if (effectivePath === undefined && typeof window !== 'undefined') {
    effectivePath = window.location.pathname;
    effectiveSearch = window.location.search;

    const rawHash = window.location.hash.replace(/^#\/?/, '');
    if (rawHash.startsWith('components') || rawHash.startsWith('docs') || rawHash.startsWith('all-components')) {
      let migratedPath = '/' + rawHash;
      if (rawHash.includes('?')) {
        const [r, q] = rawHash.split('?');
        migratedPath = '/' + r + (q ? '?' + q : '');
      }
      const [hashPath, query = ''] = migratedPath.slice(1).split('?');
      const normalizedHashPath = hashPath.replace(/\/+$/, '');
      const canonicalHashPath =
        normalizedHashPath === 'all-components' || normalizedHashPath === 'components/page/1'
          ? 'components'
          : normalizedHashPath === 'docs/contributing'
            ? 'docs/collaboration'
            : normalizedHashPath;
      migratedPath = `/${canonicalHashPath}${query ? `?${query}` : ''}`;
      try {
        window.history.replaceState(null, '', migratedPath);
        effectivePath = window.location.pathname;
        effectiveSearch = window.location.search;
      } catch {
        /* ignore */
      }
    }
  }

  const currentPath = effectivePath || '/';
  const currentSearch = effectiveSearch || '';

  let pageFromUrl = 1;
  if (currentSearch) {
    const params = new URLSearchParams(currentSearch);
    const p = parseInt(params.get('page') || '1', 10);
    if (!isNaN(p) && p > 0) pageFromUrl = p;
  }

  const cleanPath = currentPath.replace(/^\/+|\/+$/g, '');

  // 1. All components catalog view: /components, /components/page/:page, or legacy /all-components
  // Match this before component details because /components/page/2 also starts with /components/.
  const pagedComponentsMatch = cleanPath.match(/^components\/page\/(\d+)$/);
  if (cleanPath === 'components' || cleanPath === 'all-components' || pagedComponentsMatch) {
    const routePage = pagedComponentsMatch ? parseInt(pagedComponentsMatch[1], 10) : pageFromUrl;
    return {
      activeView: 'components',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: routePage > 0 ? routePage : 1,
    };
  }

  // 2. Dedicated component detail route: /components/:slug
  if (cleanPath.startsWith('components/')) {
    const compSlug = cleanPath.replace(/^components\//, '').split('/')[0];
    const found = COMPONENT_MAP.get(compSlug);
    if (found) {
      return {
        activeView: 'component-detail',
        selectedComponent: found,
        invalidComponentSlug: null,
        invalidRoutePath: null,
        activeDocTopic: 'introduction',
        componentPage: 1,
      };
    } else {
      return {
        activeView: 'component-not-found',
        selectedComponent: null,
        invalidComponentSlug: compSlug,
        invalidRoutePath: currentPath,
        activeDocTopic: 'introduction',
        componentPage: 1,
      };
    }
  }

  // 3. Documentation topics: /docs, /doc, /docs/:topic, /doc/:topic
  if (
    cleanPath === 'docs' ||
    cleanPath === 'doc' ||
    cleanPath.startsWith('docs/') ||
    cleanPath.startsWith('doc/')
  ) {
    const parts = cleanPath.split('/');
    let topic = 'introduction';
    if (parts.length > 1 && parts[1]) {
      const rawTopic = parts[1].toLowerCase();
      topic = DOC_TOPIC_ALIASES[rawTopic] || rawTopic;
    }
    if (!DOC_TOPIC_IDS.has(topic)) {
      return {
        activeView: 'route-not-found',
        selectedComponent: null,
        invalidComponentSlug: null,
        invalidRoutePath: currentPath,
        activeDocTopic: 'introduction',
        componentPage: 1,
      };
    }
    return {
      activeView: 'docs',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: topic,
      componentPage: 1,
    };
  }

  // 4. Sponsorship pages
  if (cleanPath === 'sponsors') {
    return {
      activeView: 'sponsors',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  if (cleanPath === 'sponsor/success') {
    return {
      activeView: 'sponsor-success',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  if (cleanPath === 'skill') {
    return {
      activeView: 'skill',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  // 5. Default: showcase / homepage (/); every other path is invalid.
  if (cleanPath !== '') {
    return {
      activeView: 'route-not-found',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: currentPath,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  return {
    activeView: 'showcase',
    selectedComponent: null,
    invalidComponentSlug: null,
    invalidRoutePath: null,
    activeDocTopic: 'introduction',
    componentPage: 1,
  };
}

export interface AppProps {
  initialPath?: string;
}

export function App({ initialPath }: AppProps = {}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLaunchOfferVisible, setIsLaunchOfferVisible] = useState(true);
  const [routeState, setRouteState] = useState<RouteState>(() => {
    return parseRouteFromUrl(initialPath);
  });
  const { activeView, selectedComponent, invalidComponentSlug, invalidRoutePath, activeDocTopic, componentPage } = routeState;
  // Initialize analytics & track page/view changes across the SPA
  useAnalyticsTracker({ activeView, componentPage, activeDocTopic, selectedComponent });

  // Dynamic SEO metadata & JSON-LD management
  useSEO({
    activeView,
    componentPage,
    activeDocTopic,
    selectedComponent,
  });

  // Sync state from URL pathname and search params
  const syncUrlState = useCallback(() => {
    setRouteState(parseRouteFromUrl());
  }, []);

  const navigate = useCallback(
    (path: string, replace = false) => {
      if (replace) {
        window.history.replaceState(null, '', path);
      } else {
        window.history.pushState(null, '', path);
      }
      syncUrlState();
    },
    [syncUrlState]
  );

  useEffect(() => {
    syncUrlState();
    window.addEventListener('popstate', syncUrlState);
    return () => {
      window.removeEventListener('popstate', syncUrlState);
    };
  }, [syncUrlState]);

  // Global ⌘K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        SpotlightSearch.preload();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll to top instantly whenever the active view changes
  useEffect(() => {
    scrollToTop();
  }, [activeView]);

  const handleSelectComponentById = useCallback(
    (id: string) => {
      const found = COMPONENT_MAP.get(id);
      if (found) {
        navigate(`/components/${found.id}`);
        scrollToTop();
      } else {
        navigate(`/components/${id}`);
        scrollToTop();
      }
    },
    [navigate]
  );

  const handleNavigateAllComponents = useCallback(
    (page = 1) => {
      const newPath = page > 1 ? `/components/page/${page}` : '/components';
      navigate(newPath);
      scrollToTop();
    },
    [navigate]
  );

  const handleNavigateComponents = useCallback(() => {
    const targetPage = componentPage > 1 ? componentPage : 1;
    handleNavigateAllComponents(targetPage);
  }, [handleNavigateAllComponents, componentPage]);

  const handlePageChange = useCallback(
    (page: number) => {
      const newPath = page > 1 ? `/components/page/${page}` : '/components';
      navigate(newPath);
      scrollToTop();
    },
    [navigate]
  );

  const handleNavigateHome = useCallback(() => {
    navigate('/');
    scrollToTop();
  }, [navigate]);

  const handleNavigateSponsors = useCallback(() => {
    navigate('/sponsors');
    scrollToTop();
  }, [navigate]);

  const handleNavigateSkill = useCallback(() => {
    navigate('/skill');
    scrollToTop();
  }, [navigate]);

  const handleNavigateDocs = useCallback(
    (topicId?: string) => {
      const topic = topicId || 'introduction';
      navigate(`/docs/${topic}`);
      scrollToTop();
    },
    [navigate]
  );

  const handleSelectDocTopic = useCallback(
    (topicId: string) => {
      navigate(`/docs/${topicId}`);
      scrollToTop();
    },
    [navigate]
  );

  const handleOpenSearch = useCallback(() => {
    SpotlightSearch.preload();
    setIsSearchOpen(true);
  }, []);

  return (
    <div
      className="min-h-screen bg-background text-text-primary font-sans selection:bg-accent/25 selection:text-text-primary"
      style={activeView === 'sponsors' || activeView === 'sponsor-success' ? { fontFamily: 'var(--font-body)' } : undefined}
    >
      {activeView === 'showcase' && isLaunchOfferVisible && (
        <div
          style={{ fontFamily: 'var(--font-body)' }}
          className="relative flex min-h-9 items-center justify-center bg-background px-12 text-center text-[11px] font-medium text-white sm:text-[12px]"
        >
          <a
            href="/sponsors"
            aria-label="Launch offer: Sponsor EasyUI for $49 per month"
            onClick={(event) => {
              trackSponsorCta({ placement: 'home' });
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              handleNavigateSponsors();
            }}
            className="flex items-center justify-center gap-2 transition-colors hover:text-white/75 focus-ring"
          >
            <span>Launch offer: Sponsor EasyUI for $49 / month</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
          <button
            type="button"
            aria-label="Hide launch offer"
            title="Hide launch offer"
            onClick={() => setIsLaunchOfferVisible(false)}
            className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-ring"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <Navbar
        onOpenSearch={handleOpenSearch}
        onNavigateComponents={handleNavigateComponents}
        onNavigateDocs={() => handleNavigateDocs('introduction')}
        onNavigateHome={handleNavigateHome}
        onNavigateSponsors={handleNavigateSponsors}
        activeView={activeView === 'component-not-found' || activeView === 'route-not-found' ? 'components' : activeView}
      />

      {/* Main View Router */}
      {activeView === 'showcase' ? (
        <main>
          {/* Hero */}
          <HeroSection
            onExplore={handleNavigateComponents}
            onNavigateSkill={handleNavigateSkill}
            onSelectComponent={handleSelectComponentById}
          />
          <SponsoredBy onNavigateSponsors={handleNavigateSponsors} />
          {/* Component Directory */}
          <ComponentDirectory
            onSelectComponent={handleSelectComponentById}
            onNavigateAllComponents={() => handleNavigateAllComponents(1)}
          />
        </main>
      ) : (
        <Suspense fallback={<main className="min-h-[70vh]" aria-busy="true" />}>
          {activeView === 'component-detail' && selectedComponent ? (
            <ComponentDetailPage
              componentId={selectedComponent.id}
              onSelectComponent={handleSelectComponentById}
              onNavigateHome={handleNavigateHome}
              onNavigateComponents={handleNavigateComponents}
              onNavigateDocs={handleNavigateDocs}
            />
          ) : activeView === 'component-not-found' ? (
            <main className="min-h-[70vh] flex items-center justify-center p-6 text-center">
              <div className="max-w-md w-full p-8 rounded-2xl bg-surface border border-border space-y-5">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-xl font-bold text-text-primary tracking-tight">Component Not Found</h1>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    No component exists matching{' '}
                    <code className="px-1.5 py-0.5 rounded bg-surface-hover text-rose-500 font-mono">
                      /components/{invalidComponentSlug || 'unknown'}
                    </code>
                    . It may have been moved or renamed.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleNavigateComponents}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-background text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>Browse Components</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNavigateHome}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-hover hover:bg-surface-raised border border-border text-xs text-text-primary transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Go Home</span>
                  </button>
                </div>
              </div>
            </main>
          ) : activeView === 'route-not-found' ? (
            <main className="min-h-[70vh] flex items-center justify-center p-6 text-center">
              <div className="max-w-md w-full p-8 rounded-2xl bg-surface border border-border space-y-5">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-xl font-bold text-text-primary tracking-tight">Page Not Found</h1>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    No EasyUI page exists at{' '}
                    <code className="px-1.5 py-0.5 rounded bg-surface-hover text-rose-500 font-mono">
                      {invalidRoutePath || 'this URL'}
                    </code>
                    .
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button type="button" onClick={handleNavigateComponents} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-background text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer">
                    <Grid className="w-3.5 h-3.5" />
                    <span>Browse Components</span>
                  </button>
                  <button type="button" onClick={handleNavigateHome} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-hover hover:bg-surface-raised border border-border text-xs text-text-primary transition-colors cursor-pointer">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Go Home</span>
                  </button>
                </div>
              </div>
            </main>
          ) : activeView === 'docs' ? (
            <DocsPage
              activeTopic={activeDocTopic}
              onSelectTopic={handleSelectDocTopic}
              onNavigateHome={handleNavigateHome}
              onNavigateComponents={handleNavigateComponents}
            />
          ) : activeView === 'sponsors' ? (
            <SponsorsPage />
          ) : activeView === 'sponsor-success' ? (
            <SponsorSuccessPage onNavigateHome={handleNavigateHome} />
          ) : activeView === 'skill' ? (
            <SkillPage />
          ) : activeView === 'components' ? (
            <AllComponentsPage
              currentPage={componentPage}
              onPageChange={handlePageChange}
              onSelectComponent={handleSelectComponentById}
              onNavigateHome={handleNavigateHome}
              onNavigateDocs={() => handleNavigateDocs('introduction')}
            />
          ) : null}
        </Suspense>
      )}

      {/* Footer */}
      <Footer
        onNavigateHome={handleNavigateHome}
        onNavigateComponents={handleNavigateComponents}
        onNavigateDocs={() => handleNavigateDocs('introduction')}
        onNavigateSponsors={handleNavigateSponsors}
        onNavigateSkill={handleNavigateSkill}
      />

      {/* Global Spotlight Search (⌘K) */}
      {isSearchOpen && (
        <Suspense fallback={null}>
          <SpotlightSearch
            open={isSearchOpen}
            onOpenChange={setIsSearchOpen}
            onSelectComponent={handleSelectComponentById}
            onNavigateDocs={handleNavigateDocs}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
