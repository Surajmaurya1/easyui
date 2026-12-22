import type { EasyUIComponentMeta } from '../../types/component';

const meta: EasyUIComponentMeta = {
  title: 'Before After Slider',
  description: 'A minimal image comparison slider with pointer, touch, and keyboard support.',
  category: 'Motion',
  tagline: 'Clean image comparison with a hairline divider',
  badges: ['Accessible', 'Responsive', 'Framer Motion'],
  createdAt: '2026-12-16',
  features: [
    'Horizontal and vertical comparison with aligned image layers',
    'Hairline divider and tactile handle with spring feedback',
    'Percentage readout shown only on hover, drag, or focus',
    'Pointer capture, double-click reset, and full keyboard navigation',
    'Honors reduced-motion preferences',
  ],
  props: [
    { name: 'before', type: 'BeforeAfterImage', description: 'Left / top image with src, alt, and optional label.' },
    { name: 'after', type: 'BeforeAfterImage', description: 'Right / bottom image with src, alt, and optional label.' },
    { name: 'orientation', type: '"horizontal" | "vertical"', default: '"horizontal"', description: 'Comparison axis and drag direction.' },
    { name: 'initialPosition', type: 'number', default: '50', description: 'Starting divider position from 0 to 100.' },
    { name: 'showLabels', type: 'boolean', default: 'true', description: 'Whether to show corner before and after labels.' },
    { name: 'showPercentage', type: 'boolean', default: 'true', description: 'Whether to show the percentage badge while interacting.' },
    { name: 'aspectRatio', type: 'number | string', default: '16 / 10', description: 'Stage aspect ratio.' },
    { name: 'onChange', type: '(position: number) => void', description: 'Called when the divider position changes.' },
  ],
  accessibility: [
    'Exposes role="slider" with aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext, and aria-orientation.',
    'Supports arrow keys, Shift acceleration, PageUp/PageDown, Home, and End.',
    'Honors reduced-motion preferences.',
  ],
  usageCode: `import { BeforeAfterSlider } from "@/components/ui/before-after-slider";

const before = {
  src: "/images/loft-before.jpg",
  alt: "Interior before retouching",
  label: "Before",
  imageClassName: "saturate-50 brightness-90",
};

const after = {
  src: "/images/loft-after.jpg",
  alt: "Interior after retouching",
  label: "After",
};

export function Demo() {
  return <BeforeAfterSlider before={before} after={after} />;
}`,
};

export default meta;
