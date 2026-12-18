import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CrystalPrompt } from './CrystalPrompt';
import CrystalPromptPreview from '../registry/previews/items/crystal-prompt';
import { getComponentPreview } from '../registry/previews/registry';

describe('CrystalPrompt component', () => {
  it('renders listening placeholder, canvas, model selector, and action buttons by default', () => {
    const { container } = render(<CrystalPrompt />);

    const textarea = screen.getByPlaceholderText('Listening...');
    expect(textarea).toBeInTheDocument();
    expect(textarea.className).toContain('focus-visible:outline-none');
    expect(container.querySelector('canvas')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add attachment or context' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Model: Auto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop listening' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Dismiss listening' })).toBeInTheDocument();
  });

  it('toggles listening state and fires onListeningChange', () => {
    const onListeningChange = vi.fn();
    render(<CrystalPrompt onListeningChange={onListeningChange} />);

    const micBtn = screen.getByRole('button', { name: 'Stop listening' });
    fireEvent.click(micBtn);

    expect(onListeningChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button', { name: 'Start listening' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByPlaceholderText('Ask anything...')).toBeInTheDocument();
  });

  it('handles typing, model selection, Enter submission, and clearing', async () => {
    const onSubmit = vi.fn();
    const onModelChange = vi.fn();
    render(<CrystalPrompt onSubmit={onSubmit} onModelChange={onModelChange} />);

    // Select a different AI model
    fireEvent.click(screen.getByRole('button', { name: 'Model: Auto' }));
    fireEvent.click(screen.getByRole('option', { name: /Reasoning/i }));
    expect(onModelChange).toHaveBeenCalledWith('reasoning');

    const textarea = screen.getByLabelText('Prompt input') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'Summarize my notes' } });
    expect(textarea.value).toBe('Summarize my notes');

    expect(screen.getByRole('button', { name: 'Send prompt' })).toBeInTheDocument();

    fireEvent.keyDown(textarea, { key: 'Enter' });
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          text: 'Summarize my notes',
          files: [],
          model: expect.objectContaining({ id: 'reasoning', name: 'Reasoning' }),
        }),
      );
    });
    expect(textarea.value).toBe('');
  });

  it('clears typed prompt when close button is clicked', () => {
    render(<CrystalPrompt />);
    const textarea = screen.getByLabelText('Prompt input') as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: 'Draft reply' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear prompt' }));
    expect(textarea.value).toBe('');
  });

  it('supports light, dark, and auto themes and full-width canvas pointer hover events', () => {
    const fillRect = vi.fn();
    const clearRect = vi.fn();
    const setTransform = vi.fn();
    const addColorStop = vi.fn();
    const ctxMock = {
      fillRect,
      clearRect,
      setTransform,
      createRadialGradient: () => ({ addColorStop }),
      fillStyle: '',
    };
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(ctxMock as unknown as CanvasRenderingContext2D);

    try {
      const { rerender, container } = render(<CrystalPrompt theme="light" />);
      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      const group = screen.getByRole('group', { name: 'Crystal prompt composer' });
      expect(group.className).toContain('bg-white');
      expect(canvas).toBeInTheDocument();

      rerender(<CrystalPrompt theme="dark" />);
      expect(group.className).toContain('bg-[#18181B]');

      fireEvent.pointerEnter(group, { clientX: 120, clientY: 60 });
      fireEvent.pointerMove(group, { clientX: 540, clientY: 45 });
      fireEvent.pointerLeave(group);
      expect(getContextSpy).toHaveBeenCalled();
    } finally {
      getContextSpy.mockRestore();
    }
  });
});

describe('CrystalPrompt preview registration', () => {
  it('registers preview in PREVIEW_REGISTRY and renders cleanly', () => {
    expect(getComponentPreview('crystal-prompt')).toBeDefined();
    const { container } = render(<CrystalPromptPreview isHovered={true} isInViewport={true} component={{} as any} />);
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });
});
