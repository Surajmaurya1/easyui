import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { AgendaCard } = DEMO_COMPONENTS;

export const meta = { id: 'agenda-card', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([AgendaCard.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto flex w-full max-w-lg justify-center px-3 py-8 antialiased sm:px-4">
      <AgendaCard />
    </div>
  );
}
