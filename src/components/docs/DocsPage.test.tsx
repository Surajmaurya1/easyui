import { Suspense } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DocsPage } from './DocsPage';
import { preloadDocTopic } from './doc-topic-sections';

describe('DocsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.scrollTo = vi.fn();
  });

  it.each([
    {
      topic: 'introduction',
      heading: 'Introduction',
      breadcrumb: 'Introduction',
      anchor: 'Design Philosophy',
    },
    {
      topic: 'quick-start',
      heading: 'Quick Start',
      breadcrumb: 'Quick Start',
      anchor: 'Initialize shadcn in your project',
    },
    {
      topic: 'architecture',
      heading: 'Registry Architecture',
      breadcrumb: 'Registry Architecture',
      anchor: 'Single Source of Truth Pipeline',
    },
    {
      topic: 'seo',
      heading: 'Automated SEO System',
      breadcrumb: 'Automated SEO',
      anchor: '44-Point Automated SEO Health Audit',
    },
    {
      topic: 'collaboration',
      heading: 'Contributing Guide',
      breadcrumb: 'Contributing Guide',
      anchor: 'Pull Request Checklist',
    },
  ])(
    'renders $topic with heading, breadcrumb, sidebar state, and section outline',
    async ({ topic, heading, breadcrumb, anchor }) => {
      await preloadDocTopic(topic);
      render(
        <Suspense fallback={null}>
          <DocsPage
            activeTopic={topic}
            onSelectTopic={vi.fn()}
            onNavigateHome={vi.fn()}
            onNavigateComponents={vi.fn()}
          />
        </Suspense>
      );

      const h1 = await screen.findByRole('heading', { name: heading, level: 1 }, { timeout: 10000 });
      expect(h1).toBeInTheDocument();

      const breadcrumbNav = screen.getByRole('navigation', { name: 'Breadcrumb' });
      expect(breadcrumbNav).toHaveTextContent(breadcrumb);

      const onThisPage = screen.getByRole('complementary', { name: 'On this page' });
      expect(onThisPage).toHaveTextContent(anchor);
    },
    15000
  );

  it('triggers topic selection from sidebar and pagination links without page reload', async () => {
    await preloadDocTopic('introduction');
    const onSelectTopic = vi.fn();
    render(
      <Suspense fallback={null}>
        <DocsPage
          activeTopic="introduction"
          onSelectTopic={onSelectTopic}
          onNavigateHome={vi.fn()}
          onNavigateComponents={vi.fn()}
        />
      </Suspense>
    );

    await screen.findByRole('heading', { name: 'Introduction', level: 1 }, { timeout: 10000 });

    const quickStartLink = screen.getByRole('link', { name: 'Quick Start' });
    fireEvent.click(quickStartLink);
    expect(onSelectTopic).toHaveBeenCalledWith('quick-start');

    const nextPagination = screen.getByRole('link', { name: 'Quick Start & Setup' });
    fireEvent.click(nextPagination);
    expect(onSelectTopic).toHaveBeenCalledWith('quick-start');
  }, 15000);

  it('opens mobile drawer and announces code copy state', async () => {
    await preloadDocTopic('introduction');
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    render(
      <Suspense fallback={null}>
        <DocsPage
          activeTopic="introduction"
          onSelectTopic={vi.fn()}
          onNavigateHome={vi.fn()}
          onNavigateComponents={vi.fn()}
        />
      </Suspense>
    );

    await screen.findByRole('heading', { name: 'Introduction', level: 1 }, { timeout: 10000 });

    const copyBtn = screen.getByRole('button', { name: 'Copy code to clipboard' });
    fireEvent.click(copyBtn);
    expect(screen.getByRole('button', { name: 'Code copied' })).toBeInTheDocument();

    const menuButton = screen.getByRole('button', { name: 'Open documentation menu' });
    fireEvent.click(menuButton);
    expect(screen.getByRole('navigation', { name: 'Mobile documentation navigation' })).toBeInTheDocument();
  }, 15000);
});
