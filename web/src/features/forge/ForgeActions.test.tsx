import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ForgeActions } from './ForgeActions';

describe('Forge actions', () => {
  it('campaign track is not built yet: focusable, inert, and says so', () => {
    render(<ForgeActions />);
    const later = screen.getByRole('button', { name: /^Add to campaign track,\s?Coming later$/ });
    expect(later).toHaveAttribute('aria-disabled', 'true');
    // aria-disabled, not disabled: it stays focusable so it can say why it does nothing.
    expect(later).not.toBeDisabled();
  });
});
