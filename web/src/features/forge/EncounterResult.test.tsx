import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/shared/api/api';
import type { ForgedEncounter } from '@/shared/api/types';
import level2 from '../../../test/fixtures/encounters/level-2.json';
import { EncounterResult } from './EncounterResult';

/**
 * level-2 enemies: 1 skeleton soldier (T1), 2–4 on T2, 5 Skeleton Beast on T3 primary (the one
 * enemy card in the test fixtures), 6–7 on T3 secondary.
 */
const encounter = level2 as unknown as ForgedEncounter;

function renderResult() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <EncounterResult encounter={encounter} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const marker = (container: HTMLElement, label: string) =>
  [...container.querySelectorAll('[data-kind="spawn"]')].find((g) => g.textContent === label);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Enemies to place', () => {
  it('a failed catalog ends in names from the ids and a note, never an endless "Loading…"', async () => {
    vi.spyOn(api, 'listCards').mockRejectedValue(new Error('offline'));
    renderResult();

    expect(await screen.findByText("Enemy details couldn't be loaded.")).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Enemy 1:\s?Skeleton soldier,\s?Primary spawn$/ }),
    ).toBeInTheDocument();
    // Models are only counted from known cards.
    const counts = screen.getByText(/^7 enemies/);
    expect(counts).toHaveTextContent('7 enemies · click a card to look closer');
    expect(counts).not.toHaveTextContent('model');
  });

  it('a card opens the close-up; Esc closes it, focus returns and the card stays selected', async () => {
    renderResult();
    const card = await screen.findByRole('button', {
      name: /^Enemy 5:\s?Skeleton Beast,\s?Primary spawn,\s?threat \d+, health \d+$/,
    });
    fireEvent.click(card);

    const dialog = await screen.findByRole('dialog', { name: 'Skeleton Beast close-up' });
    expect(
      within(dialog).getByText(
        /^Tile 3 · ToG \w+ · Primary spawn · Threat \d+ · Health \d+ · \d+ models?$/,
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('heading', { name: /^Enemy 5:\s?Skeleton Beast$/ }),
    ).toBeInTheDocument();

    fireEvent.keyDown(within(dialog).getByRole('button', { name: 'Close' }), { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(card).toHaveFocus();
    });
    expect(card).toHaveAttribute('aria-pressed', 'true');
  });

  it('the selected enemy’s spawn marker pulses; a marker opens its first enemy', async () => {
    const { container } = renderResult();
    const shared = marker(container, '6,7');
    expect(shared).toBeDefined();
    expect(shared).not.toHaveAttribute('data-hot');

    fireEvent.click(shared as Element);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(shared).toHaveAttribute('data-hot');
    expect(marker(container, '5')).not.toHaveAttribute('data-hot');
    expect(screen.getByRole('button', { name: /^Enemy 6:/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Closing after a marker click still lands focus on the card.
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^Enemy 6:/ })).toHaveFocus();
    });
  });
});
