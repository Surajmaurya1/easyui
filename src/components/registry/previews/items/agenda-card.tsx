import { AgendaCard } from '../../../ui/AgendaCard';
import type { ComponentPreviewProps } from '../types';

export default function AgendaCardPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-2 pointer-events-none select-none">
      <div className="w-[420px] shrink-0 origin-center scale-[0.68]">
        <AgendaCard />
      </div>
    </div>
  );
}
