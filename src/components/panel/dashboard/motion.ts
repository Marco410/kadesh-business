/** Bar grow stagger for the legacy `PipelineBars` look (Operaciones). Inicio (v2) has no entrance motion. */
export function barGrowDelay(index: number, reduce: boolean | null) {
  if (reduce) return undefined;
  return `${Math.min(index * 40, 280)}ms`;
}
