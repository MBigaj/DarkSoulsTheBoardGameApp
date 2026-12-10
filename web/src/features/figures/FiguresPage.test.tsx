import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { FiguresPage } from './FiguresPage';

/** The page on the committed figure fixtures, with the URL it writes. */
function renderFigures(path: string) {
  const router = createMemoryRouter([{ path: '/figures', Component: FiguresPage }], {
    initialEntries: [path],
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { search: () => new URLSearchParams(router.state.location.search) };
}

const tabs = () => within(screen.getByRole('navigation', { name: 'Figure sections' }));

describe('figures index', () => {
  it('section tabs link only to sections that are on the page', async () => {
    renderFigures('/figures?q=knight');
    await screen.findByRole('heading', { name: 'Enemies' });

    for (const link of tabs().getAllByRole('link')) {
      const id = link.getAttribute('href')?.slice(1) ?? '';
      expect(document.getElementById(id), `#${id}`).not.toBeNull();
    }
    // No knights among the classes or the main bosses: those tabs are text with a 0.
    expect(tabs().queryByRole('link', { name: /Character classes/ })).toBeNull();
    expect(tabs().getByText('Character classes')).toHaveTextContent('Character classes0');
    expect(tabs().getByRole('link', { name: /Mini bosses/ })).toHaveAttribute(
      'href',
      '#mini-bosses',
    );
  });

  it('set checks write the URL from the latest state; the last set stays', async () => {
    const { search } = renderFigures('/figures');
    const sc = await screen.findByRole('button', { name: /Sunless City/ });
    const tog = screen.getByRole('button', { name: /Tomb of Giants/ });
    const pwa = screen.getByRole('button', { name: /Painted World of Ariamis/ });

    // Two clicks before a re-render both land.
    fireEvent.click(sc);
    fireEvent.click(tog);
    expect(search().get('set')).toBe('pwa');
    expect(pwa).toBeDisabled();
    expect(screen.queryByRole('heading', { name: 'Character classes' })).not.toBeNull();
    expect(screen.queryByRole('link', { name: /Warrior/ })).toBeNull();

    fireEvent.click(sc);
    fireEvent.click(tog);
    expect(search().get('set')).toBeNull();
  });
});
