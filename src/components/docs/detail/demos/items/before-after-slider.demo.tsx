import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { BeforeAfterSlider } = DEMO_COMPONENTS;

export const meta = { id: 'before-after-slider', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([BeforeAfterSlider.preload()]);
}

const BEFORE_IMAGE = {
  src: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
  alt: 'Interior before color grading',
  label: 'Before',
  imageClassName: 'saturate-50 brightness-90 contrast-95',
};

const AFTER_IMAGE = {
  src: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
  alt: 'Interior after color grading',
  label: 'After',
};

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto w-full max-w-xl px-4 py-4 antialiased">
      <BeforeAfterSlider before={BEFORE_IMAGE} after={AFTER_IMAGE} />
    </div>
  );
}
