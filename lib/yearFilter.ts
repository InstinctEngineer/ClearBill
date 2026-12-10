/**
 * One year filter shared by every page that scopes money by year.
 * A page picks a single year by default; 'all' is an explicit opt-in.
 */
export const ALL_YEARS = 'all'
export type YearFilter = number | typeof ALL_YEARS

/** Distinct years, newest first, always including `alwaysInclude` (e.g. this year). */
export function yearList(years: number[], ...alwaysInclude: number[]): number[] {
  return [...new Set([...years, ...alwaysInclude])].sort((a, b) => b - a)
}

export function matchesYear(year: number, filter: YearFilter): boolean {
  return filter === ALL_YEARS || year === filter
}

export function yearFilterLabel(filter: YearFilter): string {
  return filter === ALL_YEARS ? 'All years' : String(filter)
}
