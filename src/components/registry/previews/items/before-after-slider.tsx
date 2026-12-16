import { BeforeAfterSlider } from '../../../ui/BeforeAfterSlider';
import type { ComponentPreviewProps } from '../types';

const IMAGE_URL =
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80';

export default function BeforeAfterSliderPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center p-4">
      <div
        className="pointer-events-auto w-full max-w-[260px]"
        onClick={(event) => event.stopPropagation()}
      >
        <BeforeAfterSlider
          before={{
            src: IMAGE_URL,
            alt: 'Before grading',
            label: 'Before',
            imageClassName: 'saturate-50 brightness-90 contrast-95',
          }}
          after={{
            src: IMAGE_URL,
            alt: 'After grading',
            label: 'After',
          }}
          showLabels={false}
          aspectRatio={16 / 10}
        />
      </div>
    </div>
  );
}
