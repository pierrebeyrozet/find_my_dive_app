export type DiveFilters = {
  q: string;
  from: string;
  to: string;
  charter: string;
  includePast: boolean;
};

export type RawSearchParams = {
  [key: string]: string | string[] | undefined;
};

export type DateRange = {
  from: string;
  to: string;
};

export const EMPTY_FILTERS: DiveFilters = {
  q: "",
  from: "",
  to: "",
  charter: "",
  includePast: false,
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseIsoDate(value: string | undefined): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return "";
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? value
    : "";
}

export function parseFilters(raw: RawSearchParams): DiveFilters {
  let from = parseIsoDate(first(raw.from));
  let to = parseIsoDate(first(raw.to));

  // Treat a reversed range as the same range, rather than returning nothing.
  if (from && to && from > to) {
    [from, to] = [to, from];
  }

  return {
    q: (first(raw.q) ?? "").trim().slice(0, 100),
    from,
    to,
    charter: (first(raw.charter) ?? "").trim().slice(0, 100),
    includePast: first(raw.past) === "1",
  };
}

export function hasActiveFilters(filters: DiveFilters): boolean {
  return Boolean(
    filters.q ||
      filters.from ||
      filters.to ||
      filters.charter ||
      filters.includePast,
  );
}

export function buildQuery(
  filters: DiveFilters,
  overrides: Partial<DiveFilters> = {},
): string {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();

  if (merged.q) params.set("q", merged.q);
  if (merged.from) params.set("from", merged.from);
  if (merged.to) params.set("to", merged.to);
  if (merged.charter) params.set("charter", merged.charter);
  if (merged.includePast) params.set("past", "1");

  const query = params.toString();
  return query ? `/?${query}` : "/";
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Weekend ranges in UTC. "This weekend" is the current Saturday–Sunday
 * pair, so on a Sunday it includes yesterday.
 */
export function weekendRanges(now: Date): {
  thisWeekend: DateRange;
  nextWeekend: DateRange;
} {
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const day = today.getUTCDay();
  const daysToSaturday = day === 6 ? 0 : day === 0 ? -1 : 6 - day;

  const saturday = addDays(today, daysToSaturday);
  const nextSaturday = addDays(saturday, 7);

  return {
    thisWeekend: { from: isoDate(saturday), to: isoDate(addDays(saturday, 1)) },
    nextWeekend: {
      from: isoDate(nextSaturday),
      to: isoDate(addDays(nextSaturday, 1)),
    },
  };
}
