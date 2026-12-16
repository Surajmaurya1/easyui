import { DotMatrixChart } from '../../../ui/DotMatrixChart';
import type { ComponentPreviewProps } from '../types';

export default function DotMatrixChartPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center p-3 pointer-events-none">
      <div className="w-full max-w-[300px]">
        <DotMatrixChart height={176} />
      </div>
    </div>
  );
}
