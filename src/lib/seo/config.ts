/**
 * EasyUI — Global SEO Configuration
 * Central single source of truth for site metadata, Open Graph, Twitter/X, and indexing policies.
 */

export const SEO_CONFIG = {
  siteName: 'EasyUI',
  titleTemplate: '%s — EasyUI',
  defaultTitle: 'EasyUI: Open-Source Animated React UI Library for Tailwind',
  defaultDescription:
    'An open-source React UI library with copy-paste Tailwind components, Framer Motion animations, live demos, and TypeScript source for modern apps.',
  componentsTitle: 'React Component Library: Tailwind UI Components | EasyUI',
  componentsDescription:
    "Explore EasyUI's open-source React component library with copy-paste Tailwind components, live demos, TypeScript source, and shadcn registry installs.",
  siteUrl: 'https://easyui.site',
  ogImage: 'https://easyui.site/og-image.webp',
  ogImageType: 'image/webp',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'EasyUI — Beautiful UI. Made easy.',
  twitterCard: 'summary_large_image',
  twitterHandle: '@surajmaurya_m',
  author: 'Suraj Maurya',
  repository: 'https://github.com/Surajmaurya1/easyui',
  locale: 'en_US',
  themeColor: '#050505',
  keywords: [
    'React components',
    'UI library',
    'Framer Motion',
    'Tailwind CSS',
    'Accessible UI',
    'Design System',
    'Animation components',
    'shadcn/ui compatible',
    'Modern React UI',
    'Interactive components',
    'EasyUI'
  ],
  robots: {
    index: true,
    follow: true,
    maxSnippet: -1,
    maxImagePreview: 'large',
    maxVideoPreview: -1,
  },
  routes: {
    home: '/',
    components: '/components',
    docs: '/docs/introduction',
    docsIntro: '/docs/introduction',
    docsQuickStart: '/docs/quick-start',
    docsArchitecture: '/docs/architecture',
    docsCollaboration: '/docs/collaboration',
    docsSEO: '/docs/seo',
    sponsors: '/sponsors',
    sponsorSuccess: '/sponsor/success',
    skill: '/skill',
  }
} as const;

export type SEOConfig = typeof SEO_CONFIG;
