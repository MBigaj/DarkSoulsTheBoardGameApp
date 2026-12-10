import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import type { KeepFocusState } from './keep-focus';
import { readParams, writeParams, type Fields, type Values } from './url-state';

const KEEP: KeepFocusState = { keepFocus: true };

type FieldValues = Record<string, unknown>;
/** New values, or a function of the fields' latest values (for toggles: two quick clicks). */
export type Update = FieldValues | ((latest: FieldValues) => FieldValues);

/**
 * The URL's search params plus `write(fields, update)`, which rewrites only those fields'
 * params (history replaced, scroll and focus kept; other params survive).
 */
export function useUrlFields() {
  const [params, setParams] = useSearchParams();
  // Each write builds on the previous one: two writes before the next render (two quick clicks,
  // "Clear all") would otherwise both start from the same old URL and the first would be lost.
  const latest = useRef(params);
  useEffect(() => {
    latest.current = params;
  }, [params]);

  const write = useCallback(
    (fields: Fields, update: Update) => {
      const values =
        typeof update === 'function' ? update(readParams(fields, latest.current)) : update;
      const next = writeParams(fields, values as Partial<Values<Fields>>, latest.current);
      latest.current = next;
      setParams(next, { replace: true, preventScrollReset: true, state: KEEP });
    },
    [setParams],
  );
  return { params, write };
}

type Write = ReturnType<typeof useUrlFields>['write'];

/**
 * A typed setter for one group of fields over an existing `write`. A page that writes several
 * groups must share one `useUrlFields`, so every write builds on the last.
 */
export function useFieldsSetter<S extends Fields>(write: Write, fields: S) {
  return useCallback(
    (update: Partial<Values<S>> | ((latest: Values<S>) => Partial<Values<S>>)) => {
      write(
        fields,
        // `write` reads `latest` with these same fields, so it is a Values<S>.
        typeof update === 'function' ? (latest) => update(latest as Values<S>) : update,
      );
    },
    [write, fields],
  );
}

/** One group of fields, typed: their values from the URL and a setter (new values or a function of the latest). */
export function useUrlValues<S extends Fields>(fields: S) {
  const { params, write } = useUrlFields();
  return [readParams(fields, params), useFieldsSetter(write, fields)] as const;
}
