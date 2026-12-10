import { readParams } from '@/shared/lib/url-state';
import { useFieldsSetter, useUrlFields, type Update } from '@/shared/lib/use-url-fields';
import { commonFields } from './filters';

export type { Update };

/**
 * Set, search and sort from the URL, plus setters that rewrite only the given fields' params
 * (history replaced, scroll and focus kept). One writer for both, so "Clear all" keeps both writes.
 */
export function useCommonFilters() {
  const { params, write } = useUrlFields();
  const common = readParams(commonFields, params);
  const setCommon = useFieldsSetter(write, commonFields);
  return { params, common, setCommon, write };
}
