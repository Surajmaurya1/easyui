import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { SchedulePlanner } = DEMO_COMPONENTS;

export const meta = { id: 'schedule-planner', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([SchedulePlanner.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return (
    <div className="w-full max-w-5xl mx-auto">
      <SchedulePlanner key={demoKey} initialDate="2026-11-22" initialView="week" />
    </div>
  );
}
