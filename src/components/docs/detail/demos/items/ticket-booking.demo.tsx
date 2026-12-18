import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { TicketBooking } = DEMO_COMPONENTS;

export const meta = { id: 'ticket-booking', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([TicketBooking.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto flex w-full max-w-lg justify-center px-4 py-6 antialiased">
      <TicketBooking />
    </div>
  );
}
