import { useEffect, useState } from 'react';

/**
 * A text input's draft, committed to the URL after `delayMs` of quiet. The URL keeps the trimmed
 * text, so our own write ("black ") must not replace what's typed; a change from outside (Back, a
 * tab switch) does replace the draft.
 */
export function useDraftText(
  value: string,
  onCommit: (text: string) => void,
  delayMs: number,
): [draft: string, setDraft: (text: string) => void] {
  const [draft, setDraft] = useState(value);
  const [committed, setCommitted] = useState(value);
  if (value !== committed) {
    setCommitted(value);
    if (value !== draft.trim()) setDraft(value);
  }

  useEffect(() => {
    if (draft.trim() === value) return;
    const timer = setTimeout(() => {
      onCommit(draft);
    }, delayMs);
    return () => {
      clearTimeout(timer);
    };
  }, [draft, value, onCommit, delayMs]);

  return [draft, setDraft];
}
