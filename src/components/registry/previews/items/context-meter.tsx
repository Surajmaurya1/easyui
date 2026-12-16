import { ContextMeter } from '../../../ui/ContextMeter';
import type { ComponentPreviewProps } from '../types';

const PREVIEW_BREAKDOWN = [
  { id: 'chat', label: 'Chat', tokens: 96_400, color: '#6d7cff' },
  { id: 'files', label: 'Files', tokens: 42_800, color: '#34d1bf' },
  { id: 'tools', label: 'Tools', tokens: 18_200, color: '#ffb44c' },
  { id: 'system', label: 'System', tokens: 10_400, color: '#a78bfa' },
  { id: 'memory', label: 'Memory', tokens: 7_800, color: '#ff6b8b' },
];

export default function ContextMeterPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center px-3 py-2 pointer-events-none">
      <div className="w-full max-w-[300px] scale-[0.84] origin-center">
        <ContextMeter
          total={200_000}
          breakdown={PREVIEW_BREAKDOWN}
          onCompact={() => {}}
        />
      </div>
    </div>
  );
}
