import type { EasyUIComponentMeta } from '../../types/component';

const meta: EasyUIComponentMeta = {
  title: 'Multi Select',
  description: 'A searchable multi-select and tags input. Picked values spring in as removable chips, the rest reflow around them, and the field grows smoothly as chips wrap.',
  category: 'Forms',
  tagline: 'Searchable multi-select with springy chips & tags',
  badges: ['Layout Springs', 'Keyboard Friendly', 'Creatable Tags', 'Light & Dark'],
  createdAt: '2026-12-22',
  features: [
    'Chips spring in, reflow, and collapse while the field animates to its new height',
    'Search across labels, descriptions, and keywords with one gliding highlight',
    'Creatable mode turns it into a tags input: press Enter or comma to add your own values',
    'Paste a comma- or line-separated list to add many values at once',
    'Two-step Backspace highlights a chip before removing it, so nothing is lost by accident',
    'Optional selection limit with a live count, and locked chips for required values',
    'Controlled or uncontrolled, with hidden inputs for plain form submission',
  ],
  props: [
    { name: 'options', type: 'MultiSelectOption[]', default: '[]', description: 'Options with value, label, description, icon, keywords, disabled. Omit for a pure tags input' },
    { name: 'value', type: 'string[]', default: 'undefined', description: 'Controlled selected values' },
    { name: 'defaultValue', type: 'string[]', default: '[]', description: 'Initial values (uncontrolled)' },
    { name: 'onValueChange', type: '(value: string[]) => void', default: 'undefined', description: 'Selection change callback' },
    { name: 'creatable', type: 'boolean', default: 'false', description: 'Allows adding values that are not in options' },
    { name: 'max', type: 'number', default: 'undefined', description: 'Maximum number of selected values' },
    { name: 'placeholder', type: 'string', default: "'Select…'", description: 'Shown while nothing is selected' },
    { name: 'emptyText', type: 'string', default: "'No results.'", description: 'Empty state message' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the whole field' },
    { name: 'name', type: 'string', default: 'undefined', description: 'Form field name; submits one hidden input per value' },
    { name: 'id', type: 'string', default: 'undefined', description: 'Id of the text input, for a label htmlFor' },
    { name: 'className', type: 'string', default: 'undefined', description: 'Additional class for the wrapper (set width, e.g. w-96)' },
    { name: 'aria-label', type: 'string', default: 'placeholder', description: 'Accessible name when there is no visible label' },
  ],
  accessibility: [
    'role="combobox" input controlling a role="listbox" with aria-multiselectable and aria-activedescendant',
    'Arrow Up/Down moves through options, Enter toggles, Escape closes; focus never leaves the input',
    'Arrow Left/Right moves through chips; Backspace or Delete removes the highlighted one',
    'Added, removed, and highlighted chips are announced through a status region',
    'Respects prefers-reduced-motion',
  ],
  usageCode: `import * as React from "react";
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select";

const skills: MultiSelectOption[] = [
  { value: "react", label: "React" },
  { value: "typescript", label: "TypeScript" },
  { value: "figma", label: "Figma", keywords: ["design"] },
  { value: "node", label: "Node.js" },
];

export default function Example() {
  const [value, setValue] = React.useState(["react", "typescript"]);

  return (
    <MultiSelect
      options={skills}
      value={value}
      onValueChange={setValue}
      placeholder="Add skills"
      creatable
      max={6}
    />
  );
}`,
};

export default meta;
