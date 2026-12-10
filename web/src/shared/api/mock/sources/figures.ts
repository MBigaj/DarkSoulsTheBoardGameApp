import type { RawFigure } from '../../normalize/figures';

// Figures (PROVISIONAL, plan M8): the store's `figures/{set}/*.json` once DATA-03 adds them;
// until then the committed fixtures, one per class, enemy and boss.
const store = import.meta.glob<RawFigure>('@data/figures/*/*.json', {
  eager: true,
  import: 'default',
});
const fixtures = import.meta.glob<RawFigure>('/test/fixtures/figures/*/*.json', {
  eager: true,
  import: 'default',
});
export default Object.values(Object.keys(store).length > 0 ? store : fixtures);
