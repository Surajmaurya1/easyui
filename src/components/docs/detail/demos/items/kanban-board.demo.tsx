import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { KanbanBoard } = DEMO_COMPONENTS;

const COLUMNS = [
  { id: 'todo', title: 'To do', color: '#a3a3a3' },
  { id: 'doing', title: 'In progress', color: '#f59e0b', limit: 2 },
  { id: 'done', title: 'Done', color: '#22c55e' },
];

const CARDS = [
  { id: 'notes', columnId: 'todo', title: 'Write release notes', tags: ['Docs'] },
  { id: 'contrast', columnId: 'todo', title: 'Audit color contrast', description: 'Check muted text in both themes.' },
  { id: 'empty', columnId: 'todo', title: 'Design empty states', tags: ['Design'] },
  { id: 'checkout', columnId: 'doing', title: 'Fix checkout redirect', description: 'Users land on the cart after paying.', tags: ['Bug'] },
  { id: 'search', columnId: 'doing', title: 'Speed up search', tags: ['API'] },
  { id: 'invite', columnId: 'done', title: 'Team invites', tags: ['Feature'] },
];

export const meta = { id: 'kanban-board', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([KanbanBoard.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return (
    <div key={demoKey} className="w-full max-w-4xl py-6 sm:px-4">
      <KanbanBoard columns={COLUMNS} defaultCards={CARDS} columnClassName="min-w-56 sm:min-w-44" aria-label="Sprint board" />
    </div>
  );
}
