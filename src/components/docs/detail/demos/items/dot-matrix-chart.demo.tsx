import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { DotMatrixChart } = DEMO_COMPONENTS;

export const meta = { id: 'dot-matrix-chart', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DotMatrixChart.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto w-full max-w-2xl px-4 py-4 antialiased">
      <DotMatrixChart />
    </div>
  );
}
