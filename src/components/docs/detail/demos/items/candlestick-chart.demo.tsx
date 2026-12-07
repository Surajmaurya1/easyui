import { useState } from 'react';
import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import { SegmentedControl } from '../../../../../lib/chart-primitives';

const { CandlestickChart } = DEMO_COMPONENTS;

export const meta = { id: 'candlestick-chart', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([CandlestickChart.preload()]);
}

type PreviewState = 'live' | 'loading' | 'empty' | 'error';
type PreviewTheme = 'auto' | 'light' | 'dark';
type PreviewWidth = 'desktop' | 'mobile';

function ToggleChip({
  label,
  pressed,
  onClick,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium outline-none transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 ${
        pressed
          ? 'bg-neutral-900 text-white shadow-sm dark:bg-white dark:text-neutral-900'
          : 'text-neutral-500 ring-1 ring-black/[0.07] hover:bg-black/[0.04] hover:text-neutral-800 dark:ring-white/[0.09] dark:hover:bg-white/[0.06] dark:hover:text-neutral-200'
      }`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 rounded-full transition-colors duration-150 ${
          pressed ? 'bg-emerald-400 dark:bg-emerald-500' : 'bg-neutral-300 dark:bg-neutral-600'
        }`}
      />
      {label}
    </button>
  );
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [preview, setPreview] = useState<PreviewState>('live');
  const [theme, setTheme] = useState<PreviewTheme>('auto');
  const [width, setWidth] = useState<PreviewWidth>('desktop');
  const [showGrid, setShowGrid] = useState(true);
  const [showVolume, setShowVolume] = useState(true);

  const isLoading = preview === 'loading';
  const isEmpty = preview === 'empty';
  const isError = preview === 'error';

  return (
    <div className="w-full max-w-4xl min-w-0">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-500">
            Market data · NASDAQ
          </p>
          <h3 className="mt-0.5 text-[14px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-neutral-100">
            Candlestick chart preview
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            label="Preview theme"
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'auto', label: 'Auto' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
          <SegmentedControl
            label="Preview width"
            value={width}
            onChange={setWidth}
            options={[
              { value: 'desktop', label: 'Desktop' },
              { value: 'mobile', label: 'Mobile' },
            ]}
          />
        </div>
      </div>

      <div className={width === 'mobile' ? 'mx-auto w-full max-w-[380px]' : 'w-full'}>
        <CandlestickChart
          key={demoKey}
          theme={theme}
          height={width === 'mobile' ? 300 : 360}
          showGrid={showGrid}
          showVolume={showVolume}
          loading={isLoading}
          error={
            isError
              ? 'The market data feed is unavailable right now. Check the connection and try again.'
              : null
          }
          onRetry={() => setPreview('live')}
          data={isEmpty ? [] : undefined}
          ariaLabel="NVIDIA candlestick chart preview"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <SegmentedControl
          label="Preview state"
          value={preview}
          onChange={setPreview}
          options={[
            { value: 'live', label: 'Live' },
            { value: 'loading', label: 'Loading' },
            { value: 'empty', label: 'Empty' },
            { value: 'error', label: 'Error' },
          ]}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <ToggleChip label="Grid" pressed={showGrid} onClick={() => setShowGrid((value) => !value)} />
          <ToggleChip
            label="Volume"
            pressed={showVolume}
            onClick={() => setShowVolume((value) => !value)}
          />
        </div>
      </div>
    </div>
  );
}
