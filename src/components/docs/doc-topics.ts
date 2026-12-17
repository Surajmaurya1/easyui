export interface DocSectionAnchor {
  id: string;
  label: string;
}

export interface DocTopicMeta {
  id: 'introduction' | 'quick-start' | 'architecture' | 'seo' | 'collaboration';
  breadcrumbLabel: string;
  sections: ReadonlyArray<DocSectionAnchor>;
}

export const DOC_TOPICS_META: Record<DocTopicMeta['id'], DocTopicMeta> = {
  introduction: {
    id: 'introduction',
    breadcrumbLabel: 'Introduction',
    sections: [
      { id: 'quick-installation', label: 'Quick Installation' },
      { id: 'design-philosophy', label: 'Design Philosophy' },
    ],
  },
  'quick-start': {
    id: 'quick-start',
    breadcrumbLabel: 'Quick Start',
    sections: [
      { id: 'initialize-shadcn', label: 'Initialize shadcn in your project' },
      { id: 'install-components', label: 'Install Components via shadcn CLI' },
      { id: 'import-and-use', label: 'Import & Use in your Code' },
      { id: 'manual-setup', label: 'Manual Setup (Utilities & Tokens)' },
    ],
  },
  architecture: {
    id: 'architecture',
    breadcrumbLabel: 'Registry Architecture',
    sections: [
      { id: 'single-source-pipeline', label: 'Single Source of Truth Pipeline' },
      { id: 'dependency-discovery', label: 'Automated Dependency Discovery' },
      { id: 'multi-file-support', label: 'Multi-File Widget Support' },
      { id: 'validation-guarantees', label: 'Strict Validation Guarantees' },
      { id: 'sync-and-validate', label: 'One-Command Sync & Validate' },
    ],
  },
  seo: {
    id: 'seo',
    breadcrumbLabel: 'Automated SEO',
    sections: [
      { id: 'canonical-resolution', label: 'Dynamic Head & Canonical Resolution' },
      { id: 'structured-data', label: 'Schema.org JSON-LD Structured Data' },
      { id: 'sitemap-generation', label: 'Automated Sitemap Generation' },
      { id: 'seo-health-audit', label: '44-Point Automated SEO Health Audit' },
    ],
  },
  collaboration: {
    id: 'collaboration',
    breadcrumbLabel: 'Contributing Guide',
    sections: [
      { id: 'two-file-rule', label: 'The Two-File Contribution Rule' },
      { id: 'scaffold-template', label: 'Scaffold a Starter Template' },
      { id: 'write-component-code', label: 'Write the Component Code' },
      { id: 'define-component-metadata', label: 'Define Component Metadata' },
      { id: 'sync-and-validate', label: 'Sync & Validate' },
      { id: 'pull-request-checklist', label: 'Pull Request Checklist' },
    ],
  },
};

export function getDocTopicMeta(topicId: string): DocTopicMeta {
  if (topicId in DOC_TOPICS_META) {
    return DOC_TOPICS_META[topicId as DocTopicMeta['id']];
  }
  return DOC_TOPICS_META.introduction;
}
