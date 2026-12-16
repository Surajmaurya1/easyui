import { WaveSlider } from '../../../ui/WaveSlider';
import type { ComponentPreviewProps } from '../types';

export default function WaveSliderPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center p-4">
      <div className="pointer-events-auto" onClick={(event) => event.stopPropagation()}>
        <WaveSlider bars={26} defaultValue={52} />
      </div>
    </div>
  );
}
