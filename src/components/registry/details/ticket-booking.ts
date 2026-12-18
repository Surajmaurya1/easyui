// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "ticket-booking",
  "name": "Ticket Booking",
  "tagline": "Interactive seat map & ticket booking flow with light/dark support",
  "description": "An interactive cinema and event seat booking card with ticket quantity stepper, curved screen arc, smart contiguous seat-group hover preview and floating tooltip, live price breakdown, booking confirmation pass, and light/dark theme support.",
  "category": "Forms",
  "badges": [
    "Booking",
    "Interactive",
    "Accessible",
    "Light & Dark"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/ticket-booking",
  "installPromptHash": "16775c5ccf81c24c24742cd0a8a4cf297253f9ea3d9d99e5e7589ee2bc57a1c6",
  "features": [
    "Smart contiguous seat-group selection and live hover preview with floating row/seat tooltip pill",
    "Header ticket stepper (- N tickets +) that automatically expands or trims selected seats and recalculates total price",
    "Fully customizable rows, columns, aisle positions, occupied seats, per-seat pricing, currency, legend labels, and accent color",
    "Supports both contiguous group snapping and individual seat toggle modes, plus controlled or uncontrolled selection state",
    "Async-safe booking CTA transitioning into a confirmed ticket pass with booking reference and modify-seats reset",
    "Fluid CSS Grid seat layout adapting cleanly from mobile viewports to desktop in both light and dark themes"
  ],
  "props": [
    {
      "name": "title",
      "type": "string",
      "default": "\"Doomsday\"",
      "description": "Event, movie, or show heading."
    },
    {
      "name": "subtitle",
      "type": "string",
      "default": "\"Sat 22 Nov · 20:30 · Hall 3\"",
      "description": "Secondary date, time, and hall line."
    },
    {
      "name": "showScreen",
      "type": "boolean",
      "default": "true",
      "description": "Show or hide the curved screen arc above the seat grid."
    },
    {
      "name": "screenLabel",
      "type": "string",
      "default": "\"SCREEN\"",
      "description": "Uppercase label centered under the screen curve."
    },
    {
      "name": "rows",
      "type": "string[]",
      "default": "['A'..'H']",
      "description": "Row labels from front to back when generating seats."
    },
    {
      "name": "columns",
      "type": "number",
      "default": "12",
      "description": "Number of seats per row."
    },
    {
      "name": "aisleAfter",
      "type": "number | number[]",
      "default": "6",
      "description": "Column index or indices after which an aisle gap is rendered."
    },
    {
      "name": "takenSeats",
      "type": "string[]",
      "default": "DEFAULT_TAKEN_SEATS",
      "description": "Seat IDs marked as already occupied (for example [\"A1\", \"B5\"])."
    },
    {
      "name": "seats",
      "type": "TicketSeat[]",
      "default": "undefined",
      "description": "Custom seat matrix with optional per-seat prices and tiers."
    },
    {
      "name": "selectedSeats",
      "type": "string[]",
      "default": "undefined",
      "description": "Controlled list of selected seat IDs."
    },
    {
      "name": "defaultSelectedSeats",
      "type": "string[]",
      "default": "['D4', 'D5', 'D6']",
      "description": "Initial selected seat IDs when uncontrolled."
    },
    {
      "name": "onSelectedSeatsChange",
      "type": "(seats: TicketSeat[]) => void",
      "default": "undefined",
      "description": "Fired whenever seat selection changes."
    },
    {
      "name": "ticketCount",
      "type": "number",
      "default": "undefined",
      "description": "Controlled ticket quantity."
    },
    {
      "name": "defaultTicketCount",
      "type": "number",
      "default": "3",
      "description": "Initial ticket quantity when uncontrolled."
    },
    {
      "name": "onTicketCountChange",
      "type": "(count: number) => void",
      "default": "undefined",
      "description": "Fired when the ticket stepper quantity changes."
    },
    {
      "name": "selectionMode",
      "type": "\"contiguous\" | \"individual\"",
      "default": "\"contiguous\"",
      "description": "Whether clicking selects a contiguous block of ticketCount seats or toggles individual seats."
    },
    {
      "name": "pricePerSeat",
      "type": "number",
      "default": "12",
      "description": "Default price per seat."
    },
    {
      "name": "currency",
      "type": "string",
      "default": "\"$\"",
      "description": "Currency prefix symbol."
    },
    {
      "name": "formatPrice",
      "type": "(amount: number) => string",
      "default": "undefined",
      "description": "Optional custom price formatter function."
    },
    {
      "name": "ctaLabel",
      "type": "string",
      "default": "\"Book seats\"",
      "description": "Primary checkout button prefix."
    },
    {
      "name": "onBook",
      "type": "(summary: TicketBookingSummary) => void | Promise<void>",
      "default": "undefined",
      "description": "Async-safe booking callback receiving selected seats, count, and formatted total."
    },
    {
      "name": "showConfirmation",
      "type": "boolean",
      "default": "true",
      "description": "Displays an inline confirmed ticket summary after booking."
    },
    {
      "name": "accentColor",
      "type": "string",
      "default": "\"#3B82F6\"",
      "description": "Accent color applied to selected seats and hover preview highlights."
    },
    {
      "name": "theme",
      "type": "\"auto\" | \"light\" | \"dark\"",
      "default": "\"auto\"",
      "description": "Color theme mode synced with Tailwind dark class or forced explicitly."
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "Disables seat selection, stepper, and booking actions."
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Optional Tailwind classes merged onto the outer card."
    }
  ],
  "accessibility": [
    "Every seat is a native <button> with descriptive aria-label announcing row, seat number, tier, and availability status plus aria-pressed.",
    "Taken seats are properly disabled and non-interactive for keyboard and assistive navigation.",
    "Ticket stepper controls expose explicit aria-label attributes and live tabular-nums feedback.",
    "Honors prefers-reduced-motion by disabling tap scale and state transition movement."
  ],
  "createdAt": "2026-12-18",
  "usageCode": "import { TicketBooking, type TicketBookingSummary } from \"@/components/ui/ticket-booking\";\n\nexport function Demo() {\n  const handleBook = async (summary: TicketBookingSummary) => {\n    console.log(\"Booked:\", summary.formattedSeats, summary.formattedTotal);\n  };\n\n  return (\n    <TicketBooking\n      title=\"Doomsday\"\n      subtitle=\"Sat 22 Nov · 20:30 · Hall 3\"\n      pricePerSeat={12}\n      currency=\"$\"\n      onBook={handleBook}\n    />\n  );\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/TicketBooking.tsx",
      "type": "registry:ui",
      "target": "components/ui/ticket-booking.tsx"
    }
  ]
};

export default component;
