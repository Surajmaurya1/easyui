import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { InboxPulse } = DEMO_COMPONENTS;

export const meta = { id: 'inbox-pulse', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([InboxPulse.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-4 antialiased">
      <InboxPulse />
    </div>
  );
}
