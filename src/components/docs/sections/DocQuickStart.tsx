import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';
import {
  DocHeader,
  DocInlineCode,
  DocSectionHeading,
  DocStepItem,
  DocStepList,
} from '../DocPrimitives';

export interface DocQuickStartProps {
  onNavigateSection: (sectionId: string) => void;
}

export const DocQuickStart: React.FC<DocQuickStartProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 sm:space-y-14 text-text-secondary">
      {/* Header */}
      <DocHeader
        eyebrow="Getting Started · 02"
        title="Quick Start"
        description="Get started with EasyUI in under 2 minutes. Install components directly into any React project using the shadcn CLI or copy the raw source code."
      />

      {/* Ordered Installation Steps on Editorial Rail */}
      <DocStepList>
        {/* Step 1: Initialize shadcn */}
        <DocStepItem
          id="initialize-shadcn"
          stepLabel="Step 01"
          title="Initialize shadcn in your project"
        >
          <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
            If your project doesn't have shadcn initialized yet, run the setup command in your terminal:
          </p>
          <DocCodeBlock code="npx shadcn@latest init" language="bash" isTerminal={true} />
        </DocStepItem>

        {/* Step 2: Add Components */}
        <DocStepItem
          id="install-components"
          stepLabel="Step 02"
          title="Install Components via shadcn CLI"
        >
          <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
            Reference the repository path and component slug to install any component directly:
          </p>
          <DocCodeBlock
            code={`# Install Magnetic Button
npx shadcn@latest add Surajmaurya1/easyui/magnetic-button

# Install Spotlight Card
npx shadcn@latest add Surajmaurya1/easyui/spotlight-card

# Install Animated Tabs
npx shadcn@latest add Surajmaurya1/easyui/animated-tabs`}
            language="bash"
            isTerminal={true}
            title="Terminal"
          />

          <div className="border-s-2 border-border ps-4 py-1 space-y-2.5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-text-primary">
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>Automatic during CLI installation:</span>
            </div>
            <ul className="text-[13.5px] text-text-secondary space-y-1.5 ps-5 list-disc marker:text-text-subtle leading-relaxed">
              <li>
                Component source file is placed in your{' '}
                <DocInlineCode>components/ui/</DocInlineCode>{' '}
                folder.
              </li>
              <li>
                Required packages (
                <DocInlineCode>framer-motion</DocInlineCode>,{' '}
                <DocInlineCode>lucide-react</DocInlineCode>) are installed.
              </li>
              <li>
                Shared motion tokens and utilities are placed in{' '}
                <DocInlineCode>lib/</DocInlineCode> automatically if referenced.
              </li>
            </ul>
          </div>
        </DocStepItem>

        {/* Step 3: Usage in Code */}
        <DocStepItem
          id="import-and-use"
          stepLabel="Step 03"
          title="Import & Use in your Code"
        >
          <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
            Import the installed component directly into your React pages or components with full TypeScript autocomplete:
          </p>

          <DocCodeBlock
            code={`import React from 'react';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { SpotlightCard } from '@/components/ui/spotlight-card';
import { ArrowRight } from 'lucide-react';

export function FeaturePreview() {
  return (
    <SpotlightCard className="p-6 bg-surface border border-border rounded-2xl max-w-sm">
      <h3 className="text-sm font-semibold text-white mb-2">Tactile Interface</h3>
      <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
        Pointer-aware micro-animations with continuous 60 FPS physics.
      </p>

      <MagneticButton variant="primary" strength={0.35}>
        <span>Explore Components</span>
        <ArrowRight className="w-4 h-4" />
      </MagneticButton>
    </SpotlightCard>
  );
}`}
            language="tsx"
            title="src/components/FeaturePreview.tsx"
          />
        </DocStepItem>
      </DocStepList>

      {/* Manual Setup Utilities */}
      <section
        id="manual-setup"
        aria-labelledby="manual-setup-heading"
        className="scroll-mt-28 space-y-4 pt-10 border-t border-border"
      >
        <div className="space-y-2">
          <DocSectionHeading
            id="manual-setup-heading"
            title="Manual Setup (Utilities & Tokens)"
          />
          <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
            If you are copying source code manually without the shadcn CLI, ensure you have standard{' '}
            <DocInlineCode>cn</DocInlineCode>{' '}
            and motion tokens:
          </p>
        </div>

        <DocCodeBlock
          code={`// src/lib/motion-tokens.ts
export const motionTransitions = {
  springSmooth: { type: 'spring', stiffness: 300, damping: 30 },
  springSnappy: { type: 'spring', stiffness: 400, damping: 25 },
  springBouncy: { type: 'spring', stiffness: 500, damping: 15 },
  springGentle: { type: 'spring', stiffness: 180, damping: 24 },
  easeOutCubic: { ease: [0.33, 1, 0.68, 1], duration: 0.25 },
} as const;`}
          language="typescript"
          title="src/lib/motion-tokens.ts"
        />
      </section>

      {/* Pagination Footer */}
      <DocPagination currentTopic="quick-start" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
