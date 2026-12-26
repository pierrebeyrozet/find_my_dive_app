import type { ReactNode } from "react";
import Form from "next/form";
import Link from "next/link";

import {
  buildQuery,
  hasActiveFilters,
  weekendRanges,
  type DateRange,
  type DiveFilters,
} from "@/app/lib/filters";

const rangeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export default function DiveFilters({
  filters,
  charters,
  now,
}: {
  filters: DiveFilters;
  charters: string[];
  now: Date;
}) {
  const { thisWeekend, nextWeekend } = weekendRanges(now);
  const presets = [
    { label: "This weekend", range: thisWeekend },
    { label: "Next weekend", range: nextWeekend },
  ];

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <Form action="" aria-label="Filter dives" className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Dive site or wreck">
            <input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="e.g. HMS Minion"
              className={inputClass}
            />
          </Field>

          <Field label="From">
            <input
              type="date"
              name="from"
              defaultValue={filters.from}
              className={inputClass}
            />
          </Field>

          <Field label="To">
            <input
              type="date"
              name="to"
              defaultValue={filters.to}
              className={inputClass}
            />
          </Field>

          <Field label="Charter">
            <select
              name="charter"
              defaultValue={filters.charter}
              className={inputClass}
            >
              <option value="">All charters</option>
              {charters.map((charter) => (
                <option key={charter} value={charter}>
                  {charter}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-900">
          <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              name="past"
              value="1"
              defaultChecked={filters.includePast}
              className="size-4 rounded border-zinc-300 text-sky-600 focus:ring-sky-500 dark:border-zinc-700 dark:bg-zinc-900"
            />
            Include past events
          </label>

          <div className="flex items-center gap-3">
            {hasActiveFilters(filters) && (
              <Link
                href="/"
                className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Reset
              </Link>
            )}
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              Filter dives
            </button>
          </div>
        </div>
      </Form>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-900">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Quick ranges
        </span>
        {presets.map(({ label, range }) => (
          <PresetLink
            key={label}
            label={label}
            range={range}
            filters={filters}
            active={
              filters.from === range.from && filters.to === range.to
            }
          />
        ))}
      </div>

      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
        Dates and times are UTC. Upcoming dives are shown by default.
      </p>
    </section>
  );
}

function PresetLink({
  label,
  range,
  filters,
  active,
}: {
  label: string;
  range: DateRange;
  filters: DiveFilters;
  active: boolean;
}) {
  return (
    <Link
      href={buildQuery(filters, range)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "border-sky-600 bg-sky-600 text-white"
          : "border-zinc-300 bg-white text-zinc-700 hover:border-sky-400 hover:text-sky-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-sky-500 dark:hover:text-sky-400"
      }`}
    >
      {label}
      <span className={active ? "text-sky-100" : "text-zinc-500 dark:text-zinc-400"}>
        {formatRange(range)}
      </span>
    </Link>
  );
}

function formatRange({ from, to }: DateRange): string {
  const start = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T00:00:00.000Z`);

  if (start.getUTCMonth() === end.getUTCMonth()) {
    return `${start.getUTCDate()}–${rangeFormatter.format(end)}`;
  }
  return `${rangeFormatter.format(start)} – ${rangeFormatter.format(end)}`;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";
