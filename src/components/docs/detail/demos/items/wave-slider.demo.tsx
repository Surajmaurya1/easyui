import type { DemoProps } from '../../demo-types';
import { INLINE_DEMO_COMPONENTS } from '../../inline-demo-registry';

const { WaveSliderShowcase } = INLINE_DEMO_COMPONENTS;

export const meta = { id: 'wave-slider', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([INLINE_DEMO_COMPONENTS.WaveSliderShowcase.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return <WaveSliderShowcase key={demoKey} />;
}
