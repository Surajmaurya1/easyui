import { LookbookFolder } from '../../../ui/LookbookFolder';
import type { ComponentPreviewProps } from '../types';

export default function LookbookFolderPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-2 pointer-events-none select-none">
      <div className="w-[320px] shrink-0 origin-center scale-[0.39]">
        <LookbookFolder />
      </div>
    </div>
  );
}
