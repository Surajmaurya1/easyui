import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { StackedAreaChart } = DEMO_COMPONENTS;

export const meta = { id: 'stacked-area-chart', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([StackedAreaChart.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto w-full max-w-2xl px-4 py-4 antialiased">
      <StackedAreaChart />
    </div>
  );
}
