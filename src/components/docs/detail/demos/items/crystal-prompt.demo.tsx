import { useState } from 'react';
import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import type { CrystalPromptSubmit } from '../../../../ui/CrystalPrompt';

const { CrystalPrompt } = DEMO_COMPONENTS;

export const meta = { id: 'crystal-prompt', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([CrystalPrompt.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [lastSubmitted, setLastSubmitted] = useState<CrystalPromptSubmit | null>(null);

  return (
    <div key={demoKey} className="mx-auto flex w-full max-w-2xl flex-col items-center gap-3 px-4 py-12 antialiased">
      <CrystalPrompt
        onSubmit={(payload: CrystalPromptSubmit) => setLastSubmitted(payload)}
        onDismiss={() => setLastSubmitted(null)}
      />
      {lastSubmitted && (
        <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
          Sent via <span className="font-medium text-neutral-800 dark:text-neutral-200">{lastSubmitted.model?.name ?? 'Auto'}</span>
          {lastSubmitted.text ? `: “${lastSubmitted.text}”` : ''}
          {lastSubmitted.files.length > 0 ? ` (${lastSubmitted.files.length} file${lastSubmitted.files.length > 1 ? 's' : ''})` : ''}
        </p>
      )}
    </div>
  );
}
