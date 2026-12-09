import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ForgeActions } from './ForgeActions';

function renderActions(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  render(
    <MemoryRouter>
      <ForgeActions id="sample-level-2" />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Forge actions', () => {
  it('Copy link copies the /forge/:id link and announces it', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    renderActions(writeText);

    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Link copied.');
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/forge/sample-level-2`);
  });

  it('a refused copy says so and where the link is, instead of nothing', async () => {
    renderActions(() => Promise.reject(new Error('denied')));

    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(
      await screen.findByText("Couldn't copy the link. Copy it from the address bar."),
    ).toBeInTheDocument();
  });

  it('Print opens the print dialog; campaign track is not built yet and says so', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    renderActions(() => Promise.resolve());

    fireEvent.click(screen.getByRole('button', { name: 'Print as encounter card' }));
    expect(print).toHaveBeenCalledOnce();

    const later = screen.getByRole('button', { name: /^Add to campaign track,\s?Coming later$/ });
    expect(later).toHaveAttribute('aria-disabled', 'true');
  });
});
