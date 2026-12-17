import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';
import { DocHeader, DocInlineCode, DocSectionHeading } from '../DocPrimitives';

export interface DocSEOProps {
  onNavigateSection: (sectionId: string) => void;
}

export const DocSEO: React.FC<DocSEOProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 sm:space-y-14 text-text-secondary">
      {/* Header */}
      <DocHeader
        eyebrow="Architecture & Engine · 02"
        title="Automated SEO System"
        description="Every component in EasyUI inherits search engine optimization automatically—including dynamic document titles, canonical URLs, XML sitemaps, Open Graph preview cards, and schema.org JSON-LD structured data."
      />

      {/* Feature 1: Dynamic SEO Hook */}
      <section
        id="canonical-resolution"
        aria-labelledby="canonical-resolution-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="canonical-resolution-heading"
          title="Dynamic Head & Canonical Resolution"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          The{' '}
          <DocInlineCode>useSEO()</DocInlineCode>{' '}
          hook synchronizes page titles, meta descriptions, canonical URLs, and social tags as users navigate routes, pagination pages, or modal deep links:
        </p>

        <DocCodeBlock
          title="src/lib/seo/useSEO.ts"
          language="typescript"
          code={`useSEO({
  activeView,             // 'showcase' | 'components' | 'docs'
  componentPage,          // Page number (1, 2, ...)
  activeDocTopic,         // 'introduction' | 'quick-start' | ...
  selectedModalComponent, // EasyComponentMeta | null
});`}
        />
      </section>

      {/* Feature 2: Structured Data */}
      <section
        id="structured-data"
        aria-labelledby="structured-data-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="structured-data-heading"
          title="Schema.org JSON-LD Structured Data"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          Search engines receive rich structured metadata for each component:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 border-y border-border divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="py-5 sm:pe-6 space-y-2">
            <h3 className="text-[14.5px] text-text-primary font-semibold flex items-center gap-2">
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>SoftwareApplication Schema</span>
            </h3>
            <p className="text-[13.5px] text-text-secondary leading-[1.65]">
              Declares application category, open-source MIT license, zero cost ($0.00), and framework dependencies (React, Tailwind, Framer Motion).
            </p>
          </div>

          <div className="py-5 sm:ps-6 space-y-2">
            <h3 className="text-[14.5px] text-text-primary font-semibold flex items-center gap-2">
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>BreadcrumbList &amp; TechArticle</span>
            </h3>
            <p className="text-[13.5px] text-text-secondary leading-[1.65]">
              Generates accurate navigation trails (
              <DocInlineCode>EasyUI → Components → Magnetic Button</DocInlineCode>
              ) and technical documentation timestamps.
            </p>
          </div>
        </div>
      </section>

      {/* Feature 3: Dynamic Sitemap */}
      <section
        id="sitemap-generation"
        aria-labelledby="sitemap-generation-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="sitemap-generation-heading"
          title="Automated Sitemap Generation"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          On every build or component sync,{' '}
          <DocInlineCode>public/sitemap.xml</DocInlineCode>{' '}
          is automatically updated with:
        </p>

        <ul className="text-[14px] text-text-secondary space-y-2 ps-5 list-disc marker:text-text-subtle leading-relaxed">
          <li>
            All component showcase pages and deep links (
            <DocInlineCode>/components/magnetic-button</DocInlineCode>)
          </li>
          <li>
            All documentation topics (
            <DocInlineCode>/docs/introduction</DocInlineCode>,{' '}
            <DocInlineCode>/docs/quick-start</DocInlineCode>)
          </li>
          <li>Canonical home and directory pagination pages</li>
        </ul>
      </section>

      {/* Feature 4: Automated CLI SEO Audit */}
      <section
        id="seo-health-audit"
        aria-labelledby="seo-health-audit-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="seo-health-audit-heading"
          title="44-Point Automated SEO Health Audit"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          Run the audit tool in CI or locally to verify tag compliance, structured data validity, and sitemap parity:
        </p>

        <DocCodeBlock
          title="Terminal"
          isTerminal={true}
          language="bash"
          code="npm run seo:audit"
        />

        {/* Editorial Tabular Score Strip */}
        <div className="border-y border-border py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <span className="text-[32px] font-medium tracking-[-0.04em] tabular-nums text-text-primary leading-none shrink-0">
              100
            </span>
            <div>
              <h3 className="text-[14.5px] font-semibold text-text-primary">
                Technical SEO Score: 100/100
              </h3>
              <p className="text-[13px] text-text-subtle mt-1">
                44 automated health checks passing with 0 errors or warnings.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400 self-start sm:self-center shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Audit Passing</span>
          </span>
        </div>
      </section>

      {/* Pagination Footer */}
      <DocPagination currentTopic="seo" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
