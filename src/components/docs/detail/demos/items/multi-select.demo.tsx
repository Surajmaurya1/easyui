import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { MultiSelect } = DEMO_COMPONENTS;

const SKILLS = [
  { value: 'react', label: 'React' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'tailwind', label: 'Tailwind CSS', keywords: ['styles'] },
  { value: 'motion', label: 'Framer Motion', keywords: ['animation'] },
  { value: 'node', label: 'Node.js', keywords: ['backend'] },
  { value: 'postgres', label: 'PostgreSQL', keywords: ['database', 'sql'] },
  { value: 'figma', label: 'Figma', keywords: ['design'] },
  { value: 'graphql', label: 'GraphQL', keywords: ['api'] },
];

export const meta = { id: 'multi-select', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([MultiSelect.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div key={demoKey} className="flex h-[420px] w-full max-w-sm flex-col items-stretch px-4 pt-2 text-left">
      <label htmlFor="multi-select-demo" className="mb-2 text-sm font-medium text-neutral-900 dark:text-neutral-100">
        Skills
      </label>
      <MultiSelect
        id="multi-select-demo"
        options={SKILLS}
        defaultValue={['react', 'typescript', 'figma']}
        placeholder="Add skills"
        creatable
        max={6}
        className="w-full"
      />
      <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
        Pick from the list, or type your own and press Enter.
      </p>
    </div>
  );
}
