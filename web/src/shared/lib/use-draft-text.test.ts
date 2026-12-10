import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDraftText } from './use-draft-text';

const DELAY = 200;

function setup(initial: string) {
  const onCommit = vi.fn<(text: string) => void>();
  const hook = renderHook(({ value }) => useDraftText(value, onCommit, DELAY), {
    initialProps: { value: initial },
  });
  const draft = () => hook.result.current[0];
  const type = (text: string) => {
    act(() => {
      hook.result.current[1](text);
    });
  };
  const wait = (ms: number) => {
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  };
  return {
    onCommit,
    draft,
    type,
    wait,
    urlBecomes: (value: string) => {
      hook.rerender({ value });
    },
  };
}

describe('useDraftText', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('commits once, after the delay, with the text as typed', () => {
    const { onCommit, type, wait } = setup('');
    type('black ');
    wait(DELAY - 1);
    expect(onCommit).not.toHaveBeenCalled();
    wait(1);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith('black ');
  });

  it('typing again restarts the wait: only the last text is committed', () => {
    const { onCommit, type, wait } = setup('');
    type('bl');
    wait(DELAY - 50);
    type('black');
    wait(DELAY - 1);
    expect(onCommit).not.toHaveBeenCalled();
    wait(1);
    expect(onCommit.mock.calls).toEqual([['black']]);
  });

  it('our own trimmed write coming back keeps the trailing space being typed', () => {
    const { onCommit, draft, type, wait, urlBecomes } = setup('');
    type('black ');
    wait(DELAY);
    urlBecomes('black');
    expect(draft()).toBe('black ');
    wait(DELAY);
    // The draft matches the URL once trimmed: nothing more to commit.
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it('a change from outside (Back, a tab switch) replaces the draft and commits nothing', () => {
    const { onCommit, draft, type, wait, urlBecomes } = setup('black');
    type('black ');
    urlBecomes('knight');
    expect(draft()).toBe('knight');
    wait(DELAY * 2);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('a draft equal to the URL once trimmed is never committed', () => {
    const { onCommit, type, wait } = setup('knight');
    type('  knight ');
    wait(DELAY * 2);
    expect(onCommit).not.toHaveBeenCalled();
  });
});
