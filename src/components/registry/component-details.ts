// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import { use } from 'react';
import type { EasyComponentMeta } from '../../types/component';

type ComponentDetailModule = { default: EasyComponentMeta };
type ComponentDetailLoader = () => Promise<ComponentDetailModule>;

const componentDetailLoaders: Record<string, ComponentDetailLoader> = {
  "activity-feed": () => import('./details/activity-feed'),
  "activity-heatmap": () => import('./details/activity-heatmap'),
  "advanced-data-table": () => import('./details/advanced-data-table'),
  "ai-agent-activity": () => import('./details/ai-agent-activity'),
  "ai-image-reveal": () => import('./details/ai-image-reveal'),
  "ai-response": () => import('./details/ai-response'),
  "airport-matrix-clock": () => import('./details/airport-matrix-clock'),
  "alert": () => import('./details/alert'),
  "animated-file-upload": () => import('./details/animated-file-upload'),
  "animated-number": () => import('./details/animated-number'),
  "animated-tabs": () => import('./details/animated-tabs'),
  "avatar-stack": () => import('./details/avatar-stack'),
  "badge": () => import('./details/badge'),
  "bar-chart": () => import('./details/bar-chart'),
  "batch-gesture-tray": () => import('./details/batch-gesture-tray'),
  "book-call-button": () => import('./details/book-call-button'),
  "bookshelf": () => import('./details/bookshelf'),
  "branching-submenu": () => import('./details/branching-submenu'),
  "breadcrumb": () => import('./details/breadcrumb'),
  "butterfly": () => import('./details/butterfly'),
  "button": () => import('./details/button'),
  "calendar": () => import('./details/calendar'),
  "candlestick-chart": () => import('./details/candlestick-chart'),
  "car-smoke-page-transition": () => import('./details/car-smoke-page-transition'),
  "chat": () => import('./details/chat'),
  "circular-orbit": () => import('./details/circular-orbit'),
  "code-snippet-deck": () => import('./details/code-snippet-deck'),
  "combobox": () => import('./details/combobox'),
  "command-menu": () => import('./details/command-menu'),
  "cursor-follower": () => import('./details/cursor-follower'),
  "data-table": () => import('./details/data-table'),
  "date-picker": () => import('./details/date-picker'),
  "density-lens": () => import('./details/density-lens'),
  "dependency-trace": () => import('./details/dependency-trace'),
  "depth-corridor": () => import('./details/depth-corridor'),
  "directional-tooltip": () => import('./details/directional-tooltip'),
  "donut-chart": () => import('./details/donut-chart'),
  "dot-field": () => import('./details/dot-field'),
  "dot-shader": () => import('./details/dot-shader'),
  "drag-to-confirm": () => import('./details/drag-to-confirm'),
  "draw-checkbox": () => import('./details/draw-checkbox'),
  "dynamic-island": () => import('./details/dynamic-island'),
  "earnings": () => import('./details/earnings'),
  "evil-eye": () => import('./details/evil-eye'),
  "expandable-data-row": () => import('./details/expandable-data-row'),
  "expandable-search": () => import('./details/expandable-search'),
  "faq": () => import('./details/faq'),
  "floating-action-dock": () => import('./details/floating-action-dock'),
  "focus-mode": () => import('./details/focus-mode'),
  "form": () => import('./details/form'),
  "funnel-chart": () => import('./details/funnel-chart'),
  "glass-navbar": () => import('./details/glass-navbar'),
  "glitch-text": () => import('./details/glitch-text'),
  "glyph-matrix": () => import('./details/glyph-matrix'),
  "gooey-menu": () => import('./details/gooey-menu'),
  "gravity-particle-burst": () => import('./details/gravity-particle-burst'),
  "hamburger-menu": () => import('./details/hamburger-menu'),
  "interactive-area-chart": () => import('./details/interactive-area-chart'),
  "interactive-timeline": () => import('./details/interactive-timeline'),
  "intro-loader": () => import('./details/intro-loader'),
  "ios-search-bar": () => import('./details/ios-search-bar'),
  "liquid-ripple-button": () => import('./details/liquid-ripple-button'),
  "liquid-toggle": () => import('./details/liquid-toggle'),
  "live-line-chart": () => import('./details/live-line-chart'),
  "loader": () => import('./details/loader'),
  "lock-input": () => import('./details/lock-input'),
  "login": () => import('./details/login'),
  "mac-os-folder-cards": () => import('./details/mac-os-folder-cards'),
  "magnetic-button": () => import('./details/magnetic-button'),
  "meteors": () => import('./details/meteors'),
  "metric-hud": () => import('./details/metric-hud'),
  "model-picker": () => import('./details/model-picker'),
  "money-card": () => import('./details/money-card'),
  "morphing-blob": () => import('./details/morphing-blob'),
  "morphing-button": () => import('./details/morphing-button'),
  "morphing-dialog": () => import('./details/morphing-dialog'),
  "morphing-icon": () => import('./details/morphing-icon'),
  "morphing-mega-menu": () => import('./details/morphing-mega-menu'),
  "morphing-shape-loader": () => import('./details/morphing-shape-loader'),
  "neon-edge-button": () => import('./details/neon-edge-button'),
  "nimbu-mirchi": () => import('./details/nimbu-mirchi'),
  "not-found": () => import('./details/not-found'),
  "notification-bell": () => import('./details/notification-bell'),
  "notification-stack": () => import('./details/notification-stack'),
  "orbital-loading-ring": () => import('./details/orbital-loading-ring'),
  "origin-dropdown": () => import('./details/origin-dropdown'),
  "otp-input": () => import('./details/otp-input'),
  "package-box": () => import('./details/package-box'),
  "particle-delete": () => import('./details/particle-delete'),
  "payment-receipt-printer": () => import('./details/payment-receipt-printer'),
  "payment-status": () => import('./details/payment-status'),
  "peek-card": () => import('./details/peek-card'),
  "photo-box": () => import('./details/photo-box'),
  "pill-navigation": () => import('./details/pill-navigation'),
  "press-button": () => import('./details/press-button'),
  "pricing": () => import('./details/pricing'),
  "product-tour": () => import('./details/product-tour'),
  "profile-card": () => import('./details/profile-card'),
  "prompt-input": () => import('./details/prompt-input'),
  "pull-to-refresh": () => import('./details/pull-to-refresh'),
  "rainbow-button": () => import('./details/rainbow-button'),
  "recovery-ledger": () => import('./details/recovery-ledger'),
  "reveal-card": () => import('./details/reveal-card'),
  "rocket-party-popper": () => import('./details/rocket-party-popper'),
  "schedule-planner": () => import('./details/schedule-planner'),
  "scroll-progress-nav": () => import('./details/scroll-progress-nav'),
  "scrollvelocitytext": () => import('./details/scrollvelocitytext'),
  "selection-basket": () => import('./details/selection-basket'),
  "settle-modal": () => import('./details/settle-modal'),
  "sheet": () => import('./details/sheet'),
  "shooting-stars": () => import('./details/shooting-stars'),
  "sidebar": () => import('./details/sidebar'),
  "sign-up": () => import('./details/sign-up'),
  "skeleton": () => import('./details/skeleton'),
  "slide-pagination": () => import('./details/slide-pagination'),
  "small-floating-dock": () => import('./details/small-floating-dock'),
  "smart-comparison": () => import('./details/smart-comparison'),
  "smooth-accordion": () => import('./details/smooth-accordion'),
  "sparkles-core": () => import('./details/sparkles-core'),
  "speed-warp": () => import('./details/speed-warp'),
  "split-button": () => import('./details/split-button'),
  "spotlight-card": () => import('./details/spotlight-card'),
  "spotlight-search": () => import('./details/spotlight-search'),
  "spring-select": () => import('./details/spring-select'),
  "stack-unfold-panel": () => import('./details/stack-unfold-panel'),
  "stacked-cards": () => import('./details/stacked-cards'),
  "stat-card": () => import('./details/stat-card'),
  "stepper": () => import('./details/stepper'),
  "sticky-pages": () => import('./details/sticky-pages'),
  "story-card": () => import('./details/story-card'),
  "stretch-switch": () => import('./details/stretch-switch'),
  "text-scramble-decoder": () => import('./details/text-scramble-decoder'),
  "thinking-orb": () => import('./details/thinking-orb'),
  "torque-dial": () => import('./details/torque-dial'),
  "traffic-card": () => import('./details/traffic-card'),
  "typewriter-button": () => import('./details/typewriter-button'),
  "undo-toast": () => import('./details/undo-toast'),
  "unfold-accordion": () => import('./details/unfold-accordion'),
  "velocity-toast": () => import('./details/velocity-toast'),
  "wallet-balance": () => import('./details/wallet-balance'),
  "wallet-card": () => import('./details/wallet-card'),
  "wave-transition": () => import('./details/wave-transition'),
};

const componentDetailCache = new Map<string, Promise<EasyComponentMeta | undefined>>();
const resolvedComponentDetails = new Map<string, EasyComponentMeta>();

export function preloadComponentMeta(id: string): Promise<EasyComponentMeta | undefined> {
  const loader = componentDetailLoaders[id];
  if (!loader) return Promise.resolve(undefined);

  let detailPromise = componentDetailCache.get(id);
  if (!detailPromise) {
    detailPromise = loader().then((module) => {
      resolvedComponentDetails.set(id, module.default);
      return module.default;
    });
    componentDetailCache.set(id, detailPromise);
  }
  return detailPromise;
}

export function useComponentMeta(id: string): EasyComponentMeta | undefined {
  const resolvedDetail = resolvedComponentDetails.get(id);
  if (resolvedDetail) return resolvedDetail;
  return use(preloadComponentMeta(id));
}
