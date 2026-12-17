import React, { useEffect, useState } from 'react';
import type { DocSectionAnchor } from './doc-topics';
import { cn } from '../../lib/utils';

export interface DocOnThisPageProps {
  topicId: string;
  sections: ReadonlyArray<DocSectionAnchor>;
}

/** Desktop right-rail outline that tracks visible section headings while scrolling. */
export const DocOnThisPage: React.FC<DocOnThisPageProps> = ({ topicId, sections }) => {
  const [activeId, setActiveId] = useState<string>(() => sections[0]?.id ?? '');

  useEffect(() => {
    const defaultId = sections[0]?.id ?? '';
    setActiveId((prev) => (prev === defaultId ? prev : defaultId));

    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined' || sections.length === 0) {
      return;
    }

    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -60% 0px',
        threshold: [0, 1],
      }
    );

    for (const target of targets) {
      observer.observe(target);
    }

    return () => observer.disconnect();
  }, [topicId, sections]);

  if (sections.length === 0) return null;

  const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = document.getElementById(sectionId);
    if (!target) return;

    event.preventDefault();
    setActiveId(sectionId);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });

    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', `#${sectionId}`);
    }
  };

  return (
    <aside
      aria-label="On this page"
      className="hidden xl:block w-52 shrink-0 sticky top-24 self-start select-none"
    >
      <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-text-subtle mb-3">
        On this page
      </p>
      <nav aria-label="Page sections">
        <ul className="border-s border-border space-y-0.5 list-none p-0 m-0">
          {sections.map((section) => {
            const isActive = activeId === section.id;
            return (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={(event) => handleAnchorClick(event, section.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    '-ms-px flex items-center min-h-8 ps-3 pe-2 py-1 text-[12.5px] leading-snug border-s-2 transition-colors rounded-e-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)] focus-visible:ring-offset-1 focus-visible:ring-offset-background',
                    isActive
                      ? 'border-text-primary text-text-primary font-medium'
                      : 'border-transparent text-text-subtle hover:text-text-primary hover:border-border-hover'
                  )}
                >
                  {section.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};
