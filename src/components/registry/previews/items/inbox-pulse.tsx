import { InboxPulse } from '../../../ui/InboxPulse';
import type { ComponentPreviewProps } from '../types';

export default function InboxPulsePreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-2 pointer-events-none select-none">
      <div className="w-[700px] shrink-0 origin-center scale-[0.37]">
        <InboxPulse />
      </div>
    </div>
  );
}
