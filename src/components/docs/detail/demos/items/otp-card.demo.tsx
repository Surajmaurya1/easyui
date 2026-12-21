import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { OtpCard } = DEMO_COMPONENTS;

export const meta = { id: 'otp-card', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([OtpCard.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="mx-auto flex w-full max-w-md flex-col items-center gap-3 px-4 py-8 antialiased">
      <OtpCard
        onComplete={async (code: string) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          if (code === '22222') return false;
          return code === '11111';
        }}
      />
      <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
        Try <span className="font-sans font-medium tabular-nums text-neutral-800 dark:text-neutral-200">11111</span> for success or{' '}
        <span className="font-sans font-medium tabular-nums text-neutral-800 dark:text-neutral-200">22222</span> for error
      </p>
    </div>
  );
}
