// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "otp-card",
  "name": "OTP Card",
  "tagline": "OTP verification card with live 3D orbital digit-sphere simulation",
  "description": "A verification passcode card topped by a live 3D orbital number-sphere simulation inside a hairline ring, complete with accessible multi-box OTP inputs, async verification states, and light/dark theme support.",
  "category": "Auth",
  "badges": [
    "Auth",
    "OTP",
    "Canvas",
    "3D Simulation",
    "Light & Dark"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/otp-card",
  "installPromptHash": "4d19f7927910a9bf64afb621096d4565789bd26258952780ae8e1bcc54ae5244",
  "features": [
    "3D rotating helical sphere of moving digits (0–9) rendered on HTML5 Canvas inside a hairline circular rim",
    "Dynamic simulation reacts to typing impulses, pointer parallax tilt, verifying spin-up, and success/error color states",
    "Accessible auto-advancing OTP digit boxes with Backspace stepping, arrow/Home/End navigation, SMS autofill, and full-code paste",
    "Supports controlled or uncontrolled values, async onComplete verification, customizable digit length, and light/dark themes",
    "Honors prefers-reduced-motion by rendering a crisp static orbital sphere snapshot"
  ],
  "props": [
    {
      "name": "length",
      "type": "number",
      "default": "5",
      "description": "Number of OTP digit input boxes (3 to 8)."
    },
    {
      "name": "value",
      "type": "string",
      "default": "undefined",
      "description": "Controlled OTP code value. Omit for uncontrolled mode."
    },
    {
      "name": "defaultValue",
      "type": "string",
      "default": "\"\"",
      "description": "Initial code when uncontrolled."
    },
    {
      "name": "onChange",
      "type": "(code: string) => void",
      "default": "undefined",
      "description": "Fired whenever any digit changes."
    },
    {
      "name": "onComplete",
      "type": "(code: string) => void | boolean | Promise<void | boolean>",
      "default": "undefined",
      "description": "Fired once all boxes are filled; return false or reject to enter error state."
    },
    {
      "name": "status",
      "type": "\"idle\" | \"verifying\" | \"success\" | \"error\"",
      "default": "undefined",
      "description": "Optional controlled verification status override."
    },
    {
      "name": "statusMessage",
      "type": "string",
      "default": "undefined",
      "description": "Custom subtitle message for the active state."
    },
    {
      "name": "title",
      "type": "string",
      "default": "\"Enter the code\"",
      "description": "Heading displayed beneath the orbital sphere."
    },
    {
      "name": "description",
      "type": "string",
      "default": "\"We sent you a code to your email, please enter to verify your address.\"",
      "description": "Helper instructions displayed below the title."
    },
    {
      "name": "helpLabel",
      "type": "string",
      "default": "\"Need Help?\"",
      "description": "Footer helper prefix text."
    },
    {
      "name": "helpLinkText",
      "type": "string",
      "default": "\"Contact us\"",
      "description": "Footer action link label."
    },
    {
      "name": "helpHref",
      "type": "string",
      "default": "undefined",
      "description": "Optional URL turning the help action into an anchor link."
    },
    {
      "name": "onHelpClick",
      "type": "() => void",
      "default": "undefined",
      "description": "Callback fired when the help action is clicked."
    },
    {
      "name": "simulationSpeed",
      "type": "number",
      "default": "1",
      "description": "Speed multiplier for the rotating 3D digit sphere (0.2 to 3)."
    },
    {
      "name": "digitCount",
      "type": "number",
      "default": "260",
      "description": "Number of simulated moving digits inside the sphere (80 to 420)."
    },
    {
      "name": "orbSize",
      "type": "number",
      "default": "204",
      "description": "Diameter of the simulation circle in pixels (130 to 260)."
    },
    {
      "name": "paused",
      "type": "boolean",
      "default": "false",
      "description": "Pause the simulation canvas loop."
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "default": "false",
      "description": "Focus the first empty digit box on mount."
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "Disable all digit boxes."
    },
    {
      "name": "theme",
      "type": "\"auto\" | \"light\" | \"dark\"",
      "default": "\"auto\"",
      "description": "Card surface and simulation contrast mode synced with Tailwind dark class or forced explicitly."
    },
    {
      "name": "successColor",
      "type": "string",
      "default": "\"#22C55E\"",
      "description": "Hex accent applied on successful verification."
    },
    {
      "name": "onReset",
      "type": "() => void",
      "default": "undefined",
      "description": "Callback fired when resetting after success or error."
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Optional Tailwind classes merged onto the outer card."
    }
  ],
  "accessibility": [
    "Canvas simulation is marked aria-hidden=\"true\" and pointer-events-none so it never interferes with input focus or assistive technology.",
    "OTP boxes sit inside role=\"group\" with per-digit aria-labels (e.g. \"Digit 1 of 5\") and aria-invalid on error.",
    "Full keyboard support: typing advances focus, Backspace clears/steps back, Left/Right/Home/End navigate, and paste fills all digits.",
    "First input exposes autoComplete=\"one-time-code\" for SMS/email code autofill.",
    "Honors prefers-reduced-motion by replacing continuous rotation and shake animations with calm static states."
  ],
  "createdAt": "2026-12-21",
  "usageCode": "import { OtpCard } from \"@/components/ui/otp-card\";\n\nexport function Demo() {\n  return (\n    <OtpCard\n      length={5}\n      onComplete={async (code) => {\n        await new Promise((r) => setTimeout(r, 900));\n        return code.length === 5;\n      }}\n      onHelpClick={() => console.log(\"Help clicked\")}\n    />\n  );\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/OtpCard.tsx",
      "type": "registry:ui",
      "target": "components/ui/otp-card.tsx"
    }
  ]
};

export default component;
