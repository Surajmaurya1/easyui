import React from 'react';
import { DocCodeBlock } from '../DocCodeBlock';
import { DocPagination } from '../DocPagination';
import {
  DocChecklist,
  DocHeader,
  DocInlineCode,
  DocSectionHeading,
} from '../DocPrimitives';

export interface DocArchitectureProps {
  onNavigateSection: (sectionId: string) => void;
}

const VALIDATION_GUARANTEES = [
  'All registry JSON files conform to official shadcn schema',
  'Every component has a verified .meta.ts descriptor',
  'Zero missing or unresolvable npm dependencies',
  'Physical file paths on disk match registry targets',
  'Props documentation tables match TypeScript types',
  'Usage examples and code snippets are syntax-checked',
] as const;

export const DocArchitecture: React.FC<DocArchitectureProps> = ({ onNavigateSection }) => {
  return (
    <article className="space-y-12 sm:space-y-14 text-text-secondary">
      {/* Header */}
      <DocHeader
        eyebrow="Architecture & Engine · 01"
        title="Registry Architecture"
        description="EasyUI eliminates manual registry maintenance. Automated scripts scan TypeScript AST imports, parse prop definitions, package dependencies, and synchronize the shadcn registry and website catalog in real time."
      />

      {/* Visual Pipeline Flow (Editorial Horizontal Hairline Band) */}
      <section
        id="single-source-pipeline"
        aria-labelledby="single-source-pipeline-heading"
        className="scroll-mt-28 space-y-5"
      >
        <DocSectionHeading
          id="single-source-pipeline-heading"
          title="Single Source of Truth Pipeline"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 border-y border-border divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="py-6 md:pe-6 space-y-3">
            <div>
              <span className="font-mono text-[11px] text-text-subtle uppercase tracking-[0.16em] block mb-2">
                01 · Inputs
              </span>
              <h3 className="text-[14.5px] text-text-primary font-semibold mb-1.5">
                Source Code &amp; Meta
              </h3>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Author writes{' '}
                <code className="text-text-primary font-mono text-[12px]">ComponentName.tsx</code> and{' '}
                <code className="text-text-primary font-mono text-[12px]">.meta.ts</code>
              </p>
            </div>
            <ul className="space-y-1 font-mono text-text-subtle text-[11.5px] list-none p-0 m-0">
              <li>• Component JSX logic</li>
              <li>• Props interface &amp; docs</li>
              <li>• Optional companion CSS</li>
            </ul>
          </div>

          <div className="py-6 md:px-6 space-y-3">
            <div>
              <span className="font-mono text-[11px] text-text-subtle uppercase tracking-[0.16em] block mb-2">
                02 · Engine
              </span>
              <h3 className="text-[14.5px] text-text-primary font-semibold mb-1.5">
                generate-registry.ts
              </h3>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Automated AST scanner inspects imports and types
              </p>
            </div>
            <ul className="space-y-1 font-mono text-text-subtle text-[11.5px] list-none p-0 m-0">
              <li>• AST dependency resolver</li>
              <li>• Package.json validation</li>
              <li>• Utility file bundler</li>
            </ul>
          </div>

          <div className="py-6 md:ps-6 space-y-3">
            <div>
              <span className="font-mono text-[11px] text-text-subtle uppercase tracking-[0.16em] block mb-2">
                03 · Outputs
              </span>
              <h3 className="text-[14.5px] text-text-primary font-semibold mb-1.5">
                Synced Endpoints
              </h3>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                All registries and catalog endpoints updated
              </p>
            </div>
            <ul className="space-y-1 font-mono text-text-subtle text-[11.5px] list-none p-0 m-0">
              <li>
                • <code className="text-text-primary text-[11.5px]">/registry.json</code> and{' '}
                <code className="text-text-primary text-[11.5px]">/source/*.json</code>
              </li>
              <li>• shadcn CLI install targets</li>
              <li>• ⌘K search index</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Feature 1: AST Import & Dependency Discovery */}
      <section
        id="dependency-discovery"
        aria-labelledby="dependency-discovery-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="dependency-discovery-heading"
          title="Automated Dependency Discovery"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          When running{' '}
          <DocInlineCode>npm run component:sync</DocInlineCode>
          , the generator reads component source code to detect dependencies:
        </p>

        <dl className="border-y border-border divide-y divide-border m-0">
          <div className="py-5 grid grid-cols-1 sm:grid-cols-[12.5rem_1fr] gap-2 sm:gap-6 items-baseline">
            <dt className="text-[14px] text-text-primary font-semibold">
              External NPM Packages
            </dt>
            <dd className="text-[13.5px] text-text-secondary leading-[1.65] m-0">
              Imports like{' '}
              <DocInlineCode>framer-motion</DocInlineCode> or{' '}
              <DocInlineCode>lucide-react</DocInlineCode> are verified and mapped to the registry dependencies array.
            </dd>
          </div>

          <div className="py-5 grid grid-cols-1 sm:grid-cols-[12.5rem_1fr] gap-2 sm:gap-6 items-baseline">
            <dt className="text-[14px] text-text-primary font-semibold">
              Internal Utilities Linking
            </dt>
            <dd className="text-[13.5px] text-text-secondary leading-[1.65] m-0">
              Imports from{' '}
              <DocInlineCode>lib/motion-tokens</DocInlineCode> or{' '}
              <DocInlineCode>lib/utils</DocInlineCode> are automatically added as registry prerequisites so the CLI downloads them cleanly.
            </dd>
          </div>
        </dl>
      </section>

      {/* Feature 2: Multi-File Support */}
      <section
        id="multi-file-support"
        aria-labelledby="multi-file-support-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="multi-file-support-heading"
          title="Multi-File Widget Support"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          Complex components split across multiple sub-files in a directory are fully supported:
        </p>

        <DocCodeBlock
          code={`src/components/ui/custom-dock/
├── CustomDock.tsx          # Primary component
├── dock-item.tsx           # Sub-component
├── dock-physics.ts         # Math/physics helper
└── meta.ts                 # Metadata descriptor`}
          language="text"
          title="Multi-File Component Layout"
        />
      </section>

      {/* Feature 3: Registry Validation */}
      <section
        id="validation-guarantees"
        aria-labelledby="validation-guarantees-heading"
        className="scroll-mt-28 space-y-4"
      >
        <DocSectionHeading
          id="validation-guarantees-heading"
          title="Strict Validation Guarantees"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          Automated CI verification checks ensure zero broken installations before any release:
        </p>

        <DocChecklist items={VALIDATION_GUARANTEES} />
      </section>

      {/* Single Sync Command */}
      <section
        id="sync-and-validate"
        aria-labelledby="sync-and-validate-heading"
        className="scroll-mt-28 pt-10 border-t border-border space-y-3"
      >
        <DocSectionHeading
          id="sync-and-validate-heading"
          title="One-Command Sync & Validate"
        />
        <p className="text-[14.5px] sm:text-[15px] text-text-secondary leading-[1.7] max-w-[62ch]">
          Run the sync script anytime a component or metadata changes:
        </p>
        <DocCodeBlock code="npm run component:sync" language="bash" isTerminal={true} />
      </section>

      {/* Pagination Footer */}
      <DocPagination currentTopic="architecture" onNavigateTopic={onNavigateSection} />
    </article>
  );
};
