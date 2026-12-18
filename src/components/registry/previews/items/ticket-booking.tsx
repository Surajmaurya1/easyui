import { TicketBooking } from '../../../ui/TicketBooking';
import type { ComponentPreviewProps } from '../types';

export default function TicketBookingPreview(_props: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full items-center justify-center overflow-hidden p-2 pointer-events-none select-none">
      <div className="w-[440px] shrink-0 origin-center scale-[0.36]">
        <TicketBooking />
      </div>
    </div>
  );
}
