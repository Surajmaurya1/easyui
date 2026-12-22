import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Carousel } from './Carousel';
import { KanbanBoard } from './KanbanBoard';
import { MultiSelect } from './MultiSelect';

const COLUMNS = [
  { id: 'todo', title: 'To do' },
  { id: 'done', title: 'Done' },
];
const CARDS = [
  { id: 'a', columnId: 'todo', title: 'Alpha' },
  { id: 'b', columnId: 'todo', title: 'Beta' },
  { id: 'c', columnId: 'done', title: 'Gamma' },
];
const press = (...keys: string[]) => keys.forEach((key) => fireEvent.keyDown(document.activeElement!, { key }));

describe('KanbanBoard', () => {
  it('moves a card to another column with the keyboard', () => {
    const onCardMove = vi.fn();
    const onCardsChange = vi.fn();
    render(<KanbanBoard columns={COLUMNS} defaultCards={CARDS} onCardMove={onCardMove} onCardsChange={onCardsChange} />);
    screen.getByRole('group', { name: 'Alpha' }).focus();
    press(' ', 'ArrowRight', 'ArrowDown', ' ');
    expect(onCardMove).toHaveBeenCalledExactlyOnceWith({ cardId: 'a', from: 'todo', to: 'done', index: 1 });
    expect(onCardsChange.mock.calls[0][0].map((c: { id: string; columnId: string }) => `${c.columnId}:${c.id}`)).toEqual([
      'todo:b',
      'done:c',
      'done:a',
    ]);
  });

  it('leaves the cards alone when a move is cancelled', () => {
    const onCardsChange = vi.fn();
    render(<KanbanBoard columns={COLUMNS} defaultCards={CARDS} onCardsChange={onCardsChange} />);
    screen.getByRole('group', { name: 'Alpha' }).focus();
    press(' ', 'ArrowRight', 'Escape');
    expect(onCardsChange).not.toHaveBeenCalled();
    expect(screen.getByRole('region', { name: 'To do' })).toContainElement(screen.getByRole('group', { name: 'Alpha' }));
  });
});

describe('MultiSelect', () => {
  const options = [
    { value: 'react', label: 'React' },
    { value: 'node', label: 'Node.js' },
  ];

  it('selects by search, adds pasted tags, and stops at max', () => {
    const onValueChange = vi.fn();
    render(<MultiSelect options={options} creatable max={3} onValueChange={onValueChange} aria-label="Skills" />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'nod' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onValueChange).toHaveBeenLastCalledWith(['node']);
    fireEvent.paste(input, { clipboardData: { getData: () => 'React\nRust\nGo' } });
    expect(onValueChange).toHaveBeenLastCalledWith(['node', 'react', 'Rust']);
    expect(input).toHaveValue('Go');
  });

  it('highlights a chip before Backspace removes it', () => {
    const onValueChange = vi.fn();
    render(<MultiSelect options={options} defaultValue={['react', 'node']} onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox');
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['react']);
  });
});

describe('Carousel', () => {
  it('renders every child as a labelled slide', () => {
    render(
      <Carousel aria-label="Quotes">
        <p>One</p>
        <p>Two</p>
      </Carousel>,
    );
    expect(screen.getByRole('region', { name: 'Quotes' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: '2 of 2' })).toHaveTextContent('Two');
  });
});
