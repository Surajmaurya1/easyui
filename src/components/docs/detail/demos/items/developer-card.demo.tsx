import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { DeveloperCard } = DEMO_COMPONENTS;

export const meta = { id: 'developer-card', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DeveloperCard.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto flex w-full max-w-md justify-center px-4 py-6 antialiased">
      <DeveloperCard />
    </div>
  );
}
