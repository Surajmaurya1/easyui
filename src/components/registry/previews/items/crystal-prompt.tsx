import { CrystalPrompt } from '../../../ui/CrystalPrompt';
import type { ComponentPreviewProps } from '../types';

export default function CrystalPromptPreview({ isInViewport = true }: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden px-3 py-2 select-none">
      <div className="w-[420px] shrink-0 origin-center scale-[0.68] [&_button]:pointer-events-none [&_textarea]:pointer-events-none">
        <CrystalPrompt paused={!isInViewport} crystalHeight={26} />
      </div>
    </div>
  );
}
