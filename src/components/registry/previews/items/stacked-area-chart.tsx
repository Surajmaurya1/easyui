import { StackedAreaChart } from '../../../ui/StackedAreaChart';
import type { ComponentPreviewProps } from '../types';

export default function StackedAreaChartPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-2 pointer-events-none select-none">
      <div className="w-[460px] shrink-0 origin-center scale-[0.58]">
        <StackedAreaChart height={168} />
      </div>
    </div>
  );
}
