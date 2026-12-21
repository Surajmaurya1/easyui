import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TicketBooking } from './TicketBooking';
import TicketBookingPreview from '../registry/previews/items/ticket-booking';
import { getComponentPreview } from '../registry/previews/registry';

describe('TicketBooking component', () => {
  it('renders header, screen, seat map, legend, summary, and booking CTA by default', () => {
    render(<TicketBooking />);

    expect(screen.getByText('Doomsday')).toBeInTheDocument();
    expect(screen.getByText('Sat 22 Nov · 20:30 · Hall 3')).toBeInTheDocument();
    expect(screen.getByText('3 tickets')).toBeInTheDocument();
    expect(screen.getByText('SCREEN')).toBeInTheDocument();
    expect(screen.getByText('Row D')).toBeInTheDocument();
    expect(screen.getByText('· Seats 4–6')).toBeInTheDocument();
    expect(screen.getByText('3 × $12.00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book seats · \$36\.00/i })).toBeInTheDocument();
  });

  it('previews and selects contiguous seat groups on hover and click', () => {
    const onSelectedSeatsChange = vi.fn();
    render(<TicketBooking onSelectedSeatsChange={onSelectedSeatsChange} />);

    const f7 = screen.getByRole('button', { name: /Row F, Seat 7, Available/i });
    fireEvent.mouseEnter(f7);
    expect(screen.getByText('Row F · 7–9')).toBeInTheDocument();

    fireEvent.click(f7);
    expect(onSelectedSeatsChange).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'F7', row: 'F', number: 7 }),
      expect.objectContaining({ id: 'F8', row: 'F', number: 8 }),
      expect.objectContaining({ id: 'F9', row: 'F', number: 9 }),
    ]);
    expect(screen.getByText('Row F')).toBeInTheDocument();
    expect(screen.getByText('· Seats 7–9')).toBeInTheDocument();
  });

  it('adjusts ticket count with stepper and updates selected seats and total', () => {
    const onTicketCountChange = vi.fn();
    render(<TicketBooking onTicketCountChange={onTicketCountChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Decrease ticket count' }));
    expect(onTicketCountChange).toHaveBeenCalledWith(2);
    expect(screen.getByText('2 tickets')).toBeInTheDocument();
    expect(screen.getByText('· Seats 4–5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book seats · \$24\.00/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Increase ticket count' }));
    expect(onTicketCountChange).toHaveBeenCalledWith(3);
    expect(screen.getByText('3 tickets')).toBeInTheDocument();
  });

  it('supports individual seat toggling, custom pricing, currency, and taken seats', () => {
    render(
      <TicketBooking
        title="Jazz Night"
        selectionMode="individual"
        defaultSelectedSeats={[]}
        defaultTicketCount={1}
        pricePerSeat={25}
        currency="€"
        rows={['A', 'B']}
        columns={4}
        aisleAfter={2}
        takenSeats={['A1']}
      />,
    );

    expect(screen.getByText('Jazz Night')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Row A, Seat 1, Taken/i })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Row A, Seat 2, Available/i }));
    fireEvent.click(screen.getByRole('button', { name: /Row B, Seat 4, Available/i }));
    expect(screen.getByRole('button', { name: /Book seats · €50\.00/i })).toBeInTheDocument();
  });

  it('completes booking flow, renders confirmation pass, and allows modifying seats', async () => {
    const onBook = vi.fn();
    render(<TicketBooking onBook={onBook} />);

    fireEvent.click(screen.getByRole('button', { name: /Book seats · \$36\.00/i }));

    await waitFor(() => {
      expect(onBook).toHaveBeenCalledWith(
        expect.objectContaining({
          ticketCount: 3,
          totalPrice: 36,
          formattedTotal: '$36.00',
          formattedSeats: 'Row D · Seats 4–6',
        }),
      );
    });

    expect(await screen.findByText('Seats confirmed')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Modify seats' }));
    expect(await screen.findByRole('button', { name: /Book seats · \$36\.00/i })).toBeInTheDocument();
  });

  it('supports light and dark theme surface classes', () => {
    const { rerender } = render(<TicketBooking theme="light" />);
    const region = screen.getByRole('region', { name: 'Doomsday ticket booking' });
    expect(region.className).toContain('bg-white');

    rerender(<TicketBooking theme="dark" />);
    expect(region.className).toContain('bg-[#111113]');
  });
});

describe('TicketBooking preview registration', () => {
  it('registers preview in PREVIEW_REGISTRY and renders cleanly', () => {
    expect(getComponentPreview('ticket-booking')).toBeDefined();
    render(<TicketBookingPreview isHovered={false} isInViewport={true} component={{} as any} />);
    expect(screen.getByText('Doomsday')).toBeInTheDocument();
  });
});
