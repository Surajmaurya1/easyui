import { useState } from 'react';
import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import type { ContextMeterBreakdownItem } from '../../../../ui/ContextMeter';

const { ContextMeter } = DEMO_COMPONENTS;

export const meta = { id: 'context-meter', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([ContextMeter.preload()]);
}

const FULL_BREAKDOWN: ContextMeterBreakdownItem[] = [
  { id: 'chat', label: 'Chat', tokens: 96_400, color: '#6d7cff' },
  { id: 'files', label: 'Files', tokens: 42_800, color: '#34d1bf' },
  { id: 'tools', label: 'Tools', tokens: 18_200, color: '#ffb44c' },
  { id: 'system', label: 'System', tokens: 10_400, color: '#a78bfa' },
  { id: 'memory', label: 'Memory', tokens: 7_800, color: '#ff6b8b' },
];

const COMPACTED_BREAKDOWN: ContextMeterBreakdownItem[] = [
  { id: 'chat', label: 'Chat', tokens: 34_200, color: '#6d7cff' },
  { id: 'files', label: 'Files', tokens: 24_600, color: '#34d1bf' },
  { id: 'tools', label: 'Tools', tokens: 6_400, color: '#ffb44c' },
  { id: 'system', label: 'System', tokens: 10_400, color: '#a78bfa' },
  { id: 'memory', label: 'Memory', tokens: 7_800, color: '#ff6b8b' },
];

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [compacted, setCompacted] = useState(false);

  return (
    <div key={demoKey} className="flex justify-center px-5 py-8 antialiased">
      <ContextMeter
        total={200_000}
        breakdown={compacted ? COMPACTED_BREAKDOWN : FULL_BREAKDOWN}
        compactLabel={compacted ? 'Restore' : 'Compact'}
        onCompact={() => setCompacted((prev) => !prev)}
      />
    </div>
  );
}
