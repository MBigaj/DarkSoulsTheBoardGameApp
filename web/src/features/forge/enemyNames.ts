/** "tog-enemy-skeleton-soldier" → "Skeleton soldier": a name to show when the card can't be. */
export function enemyFallbackName(enemyId: string): string {
  const slug = enemyId.replace(/^(sc|tog|pwa)-enemy-/, '').replace(/-/g, ' ');
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}
