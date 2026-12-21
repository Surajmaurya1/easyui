import React from 'react';
import { Sparkles, Code2, ShieldCheck, Zap, Layers, type LucideIcon } from 'lucide-react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';
import { DocHeader, DocInlineCode, DocSectionHeading } from '../DocPrimitives';

export interface DocIntroductionProps {
  onNavigateSection: (sectionId: string) => void;
}

interface PrincipleItem {
  icon: LucideIcon;
  title: string;
  description: React.ReactNode;
}

const PRINCIPLES: ReadonlyArray<PrincipleItem> = [
  {
    icon: Code2,
    title: 'Source Ownership',
    description:
      'No black-box npm dependencies. You get the raw TSX component code to customize styles, animation parameters, and markup freely.',
  },
  {
    icon: Zap,
    title: 'Spring Physics',
    description:
      'Every element feels responsive and tactile, driven by calibrated spring physics curves in Framer Motion instead of rigid linear transitions.',
  },
  {
    icon: Layers,
    title: 'Auto-Synced Registry',
    description:
      'Components, dependencies, and metadata are automatically extracted from source files through AST analysis for reliable CLI distribution.',
  },
  {
    icon: ShieldCheck,
    title: 'Accessible & Type-Safe',
    description: (
      <>
        Full TypeScript prop types, keyboard accessibility, ARIA standards, and automatic{' '}
        <DocInlineCode>prefers-reduced-motion</DocInlineCode>{' '}
        support.
      </>
    ),
  },
];

export const DocIntroduction: React.FC<DocIntroductionProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 sm:space-y-14 text-text-secondary">
      {/* Header */}
      <DocHeader
        eyebrow="Getting Started · 01"
        title="Introduction"
        description={
          <>
            EasyUI is an open-source library of micro-animated React components distributed via the official{' '}
            <strong className="text-text-primary font-medium">shadcn GitHub Registry</strong>. It combines realistic spring physics, dark-mode aesthetics, and full source code ownership.
          </>
        }
      />

      {/* Quick Copy Installation */}
      <section
        id="quick-installation"
        aria-labelledby="quick-installation-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="quick-installation-heading"
          title="Quick Installation"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          Add any component directly to your project using the shadcn CLI. The code is placed straight into your{' '}
          <DocInlineCode>components/ui/</DocInlineCode>{' '}
          folder.
        </p>
        <DocCodeBlock
          code="npx shadcn@latest add Surajmaurya1/easyui/magnetic-button"
          language="bash"
          isTerminal={true}
        />
      </section>

      {/* Core Principles (Editorial Hairline Matrix) */}
      <section
        id="design-philosophy"
        aria-labelledby="design-philosophy-heading"
        className="scroll-mt-28 space-y-5"
      >
        <div className="space-y-2">
          <DocSectionHeading
            id="design-philosophy-heading"
            eyebrow="Principles"
            title="Design Philosophy"
          />
          <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
            Built for developers who care about refined tactile details and clean, maintainable architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-border">
          {PRINCIPLES.map((principle) => {
            const Icon = principle.icon;
            return (
              <div
                key={principle.title}
                className="border-b border-border py-6 sm:odd:pe-8 sm:odd:border-e sm:even:ps-8 space-y-2"
              >
                <h3 className="flex items-center gap-2 text-[14.5px] font-semibold text-text-primary">
                  <Icon className="w-4 h-4 text-text-subtle shrink-0" aria-hidden="true" />
                  <span>{principle.title}</span>
                </h3>
                <p className="text-[13.5px] text-text-secondary leading-[1.65]">
                  {principle.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tech Stack Callout */}
      <aside className="border-s-2 border-text-primary ps-4 py-1 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-text-primary shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-[13.5px] leading-relaxed">
          <p className="font-semibold text-text-primary">Built for modern React stacks</p>
          <p className="text-text-subtle mt-0.5 text-[13px]">
            Compatible with Next.js (App Router / Pages), Vite, Remix, and Astro.
          </p>
        </div>
      </aside>

      {/* Pagination Footer */}
      <DocPagination currentTopic="introduction" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
