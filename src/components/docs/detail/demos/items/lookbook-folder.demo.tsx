import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { LookbookFolder } = DEMO_COMPONENTS;

export const meta = { id: 'lookbook-folder', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([LookbookFolder.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto flex w-full max-w-md justify-center px-4 py-6 antialiased">
      <LookbookFolder message="Welcome to EasyUI" />
    </div>
  );
}
