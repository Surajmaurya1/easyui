import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { WaitlistCard } = DEMO_COMPONENTS;

export const meta = { id: 'waitlist-card', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([WaitlistCard.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto flex w-full max-w-md justify-center px-4 py-6 antialiased">
      <WaitlistCard />
    </div>
  );
}
