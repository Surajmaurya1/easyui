import React, { useState } from 'react';
import { Menu, X, ArrowLeft } from 'lucide-react';
import { Container } from '../layout/Container';
import { DocSidebar } from './DocSidebar';
import { DocOnThisPage } from './DocOnThisPage';
import { AccessibleDialog } from '../../lib/AccessibleDialog';
import { docTopicSections } from './doc-topic-sections';
import { getDocTopicMeta } from './doc-topics';

const DocIntroduction = docTopicSections.introduction;
const DocQuickStart = docTopicSections['quick-start'];
const DocArchitecture = docTopicSections.architecture;
const DocCollaboration = docTopicSections.collaboration;
const DocSEO = docTopicSections.seo;

export interface DocsPageProps {
  activeTopic: string;
  onSelectTopic: (topicId: string) => void;
  onNavigateHome: () => void;
  onNavigateComponents: () => void;
}

export const DocsPage: React.FC<DocsPageProps> = ({
  activeTopic,
  onSelectTopic,
  onNavigateHome,
  onNavigateComponents,
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const topicMeta = getDocTopicMeta(activeTopic);

  const handleSelectTopicWithMobileClose = (topicId: string) => {
    onSelectTopic(topicId);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  return (
    <div className="min-h-screen bg-background text-text-primary pt-2 pb-28 sm:pb-24 [--text-muted:var(--text-subtle)]">
      <a
        href="#docs-article"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-background focus:text-text-primary focus:border focus:border-border focus:shadow-elevated text-xs font-medium"
      >
        Skip to content
      </a>

      <Container size="xl">
        {/* Top Header & Breadcrumbs — hairline editorial bar */}
        <div className="flex items-center justify-between gap-3 py-3 border-b border-border mb-8 sm:mb-10">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Sidebar Trigger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              aria-label="Open documentation menu"
              aria-expanded={mobileSidebarOpen}
              aria-controls="docs-mobile-sidebar"
              aria-haspopup="dialog"
              className="lg:hidden inline-flex items-center gap-2 min-h-11 px-3.5 rounded-lg bg-[#F1F1F2] dark:bg-[#18181B] hover:bg-surface-hover border border-[#8A8A93] dark:border-[#6E6E78] text-xs font-medium text-text-primary transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)] focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
              <span>Menu</span>
            </button>

            {/* Semantic Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex items-center gap-1.5 text-[12.5px] text-text-subtle truncate list-none p-0 m-0">
                <li className="shrink-0">
                  <a
                    href="/"
                    onClick={(event) => {
                      if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                        event.preventDefault();
                        onNavigateHome();
                      }
                    }}
                    className="inline-flex items-center py-1.5 hover:text-text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)]"
                  >
                    EasyUI
                  </a>
                </li>
                <li aria-hidden="true" className="text-text-subtle shrink-0">/</li>
                <li className="shrink-0">
                  <a
                    href="/docs/introduction"
                    onClick={(event) => {
                      if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                        event.preventDefault();
                        handleSelectTopicWithMobileClose('introduction');
                      }
                    }}
                    className="inline-flex items-center py-1.5 hover:text-text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)]"
                  >
                    Docs
                  </a>
                </li>
                <li aria-hidden="true" className="text-text-subtle shrink-0">/</li>
                <li aria-current="page" className="text-text-primary font-medium truncate">
                  {topicMeta.breadcrumbLabel}
                </li>
              </ol>
            </nav>
          </div>

          {/* Right Action — quiet back arrow with accessible touch target */}
          <a
            href="/components"
            onClick={(event) => {
              if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                onNavigateComponents();
              }
            }}
            aria-label="Back to Components"
            title="Back to Components"
            className="inline-flex items-center justify-center min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 rounded-lg text-text-subtle hover:text-text-primary hover:bg-surface-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)] focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Layout Grid: Left Sticky Sidebar + Editorial Article + Right On-This-Page Rail */}
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12 xl:gap-14 items-start">
          {/* Desktop Sticky Sidebar */}
          <div className="hidden lg:block lg:w-56 xl:w-60 shrink-0 lg:sticky lg:top-24 self-start">
            <DocSidebar
              activeTopic={activeTopic}
              onSelectTopic={handleSelectTopicWithMobileClose}
            />
          </div>

          {/* Mobile Sidebar Drawer */}
          <AccessibleDialog
            open={mobileSidebarOpen}
            onOpenChange={setMobileSidebarOpen}
            label="Documentation navigation"
            positionClassName="lg:hidden fixed inset-0 z-50 flex justify-start"
            backdropClassName="bg-black/60 backdrop-blur-sm"
            className="h-full max-h-none w-72 max-w-[85vw] rounded-none border-e border-border bg-background p-5 sm:p-6 shadow-2xl"
          >
            <div id="docs-mobile-sidebar" className="h-full overflow-y-auto">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-border">
                <span className="text-[11px] font-mono text-text-subtle uppercase tracking-[0.16em]">
                  Documentation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-lg border border-[#8A8A93] dark:border-[#6E6E78] bg-[#F1F1F2] dark:bg-[#18181B] text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <DocSidebar
                activeTopic={activeTopic}
                onSelectTopic={handleSelectTopicWithMobileClose}
                isMobileDrawer={true}
              />
            </div>
          </AccessibleDialog>

          {/* Main Documentation Article */}
          <main id="docs-article" className="flex-1 min-w-0 w-full max-w-[46rem] pb-12">
            {activeTopic === 'introduction' && (
              <DocIntroduction onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'quick-start' && (
              <DocQuickStart onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'architecture' && (
              <DocArchitecture onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'seo' && (
              <DocSEO onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {activeTopic === 'collaboration' && (
              <DocCollaboration onNavigateSection={handleSelectTopicWithMobileClose} />
            )}

            {/* Fallback to Introduction for unknown or root doc topic */}
            {!['introduction', 'quick-start', 'architecture', 'seo', 'collaboration'].includes(activeTopic) && (
              <DocIntroduction onNavigateSection={handleSelectTopicWithMobileClose} />
            )}
          </main>

          {/* Desktop On-This-Page Anchor Rail */}
          <DocOnThisPage topicId={topicMeta.id} sections={topicMeta.sections} />
        </div>
      </Container>
    </div>
  );
};

export default DocsPage;
