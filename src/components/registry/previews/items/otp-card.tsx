import { OtpCard } from '../../../ui/OtpCard';
import type { ComponentPreviewProps } from '../types';

export default function OtpCardPreview({ isInViewport = true }: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-2 pointer-events-none select-none">
      <div className="w-[356px] shrink-0 origin-center scale-[0.40]">
        <OtpCard paused={!isInViewport} />
      </div>
    </div>
  );
}
