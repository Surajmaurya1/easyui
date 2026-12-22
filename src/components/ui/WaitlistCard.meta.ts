import type { EasyUIComponentMeta } from '../../types/component';

const meta: EasyUIComponentMeta = {
  title: 'Waitlist Card',
  description:
    'An early-access pass waitlist card featuring a realistic top lanyard strap, punched cutout slot, name and email validation, custom checkbox, confirmation pass transition, and light/dark theme support.',
  category: 'Forms',
  tagline: 'Lanyard badge pass waitlist form with light and dark theme compatibility',
  badges: ['Form', 'Validation', 'Framer Motion'],
  createdAt: '2026-12-17',
  features: [
    'Lanyard ribbon and punched pill slot styling with subtle hover spring motion',
    'Full name, email format, and terms agreement validation with async submit state',
    'Smooth transition into a Priority Wave early-access pass confirmation screen',
    'Adapts cleanly to both light and dark themes using Geist typography',
    'Customizable accent color, placeholders, copy, and contact footer email',
  ],
  props: [
    { name: 'title', type: 'string', default: '"Join the waitlist"', description: 'Heading displayed at the top of the card.' },
    { name: 'description', type: 'string', description: 'Supporting description below the heading.' },
    { name: 'namePlaceholder', type: 'string', default: '"Alex Morgan"', description: 'Placeholder for the full name input.' },
    { name: 'emailPlaceholder', type: 'string', default: '"alex@company.com"', description: 'Placeholder for the email address input.' },
    { name: 'termsLabel', type: 'string', description: 'Consent checkbox copy.' },
    { name: 'submitLabel', type: 'string', default: '"Join Waitlist"', description: 'Label for the primary submit button.' },
    { name: 'contactEmail', type: 'string', default: '"hello@easyui.site"', description: 'Support email linked in the footer.' },
    { name: 'accentColor', type: 'string', default: '"#2C24FF"', description: 'Hex accent color applied to the strap, checkbox, and button.' },
    { name: 'showLanyard', type: 'boolean', default: 'true', description: 'Toggle the top lanyard ribbon and cutout slot.' },
    { name: 'onSubmit', type: '(values: WaitlistFormValues) => void | Promise<void>', description: 'Async-safe submit handler receiving validated name and email.' },
    { name: 'theme', type: '"auto" | "light" | "dark"', default: '"auto"', description: 'Color theme mode synced with Tailwind dark mode or forced explicitly.' },
  ],
  accessibility: [
    'Associates labels with inputs via unique generated IDs and sets autoComplete attributes.',
    'Custom terms checkbox uses role="checkbox" with aria-checked and linked label click target.',
    'Validation feedback uses role="alert" for immediate screen reader announcement.',
    'Honors prefers-reduced-motion by disabling sway and state transition movement.',
  ],
  usageCode: `import { WaitlistCard } from "@/components/ui/waitlist-card";

export function EarlyAccessWaitlist() {
  return (
    <WaitlistCard
      onSubmit={async ({ fullName, email }) => {
        console.log("Joined waitlist:", fullName, email);
      }}
    />
  );
}`,
};

export default meta;
