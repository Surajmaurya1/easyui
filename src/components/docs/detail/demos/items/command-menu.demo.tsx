import type { DemoProps } from '../../demo-types';


export const meta = { id: 'command-menu', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="py-10 text-center">
          <p className="text-xs text-text-secondary mb-3">
            Press <kbd className="px-1.5 py-0.5 rounded bg-surface-raised border border-border font-mono text-white">⌘K</kbd> anywhere on the page to open.
          </p>
        </div>
      );
}
