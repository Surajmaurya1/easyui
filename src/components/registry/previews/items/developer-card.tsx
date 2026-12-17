import { DeveloperCard } from '../../../ui/DeveloperCard';
import type { ComponentPreviewProps } from '../types';

export default function DeveloperCardPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-2 pointer-events-none select-none">
      <div className="w-[340px] shrink-0 origin-center scale-[0.7]">
        <DeveloperCard />
      </div>
    </div>
  );
}
