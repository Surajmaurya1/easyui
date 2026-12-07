import { lazyWithPreload } from '../../lib/lazy-preload';
import type React from 'react';

export const docTopicSections = {
  introduction: lazyWithPreload(() => import('./sections/DocIntroduction'), 'DocIntroduction'),
  'quick-start': lazyWithPreload(() => import('./sections/DocQuickStart'), 'DocQuickStart'),
  architecture: lazyWithPreload(() => import('./sections/DocArchitecture'), 'DocArchitecture'),
  collaboration: lazyWithPreload(() => import('./sections/DocCollaboration'), 'DocCollaboration'),
  seo: lazyWithPreload(() => import('./sections/DocSEO'), 'DocSEO'),
};

export function preloadDocTopic(topicId: string): Promise<React.ComponentType<any>> {
  const key = topicId in docTopicSections ? topicId as keyof typeof docTopicSections : 'introduction';
  return docTopicSections[key].preload();
}
