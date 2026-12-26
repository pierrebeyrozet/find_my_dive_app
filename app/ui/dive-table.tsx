import type { ReactNode } from "react";
import Link from "next/link";

import type { DiveEvent } from "@/app/lib/data";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

const numberFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function DiveTable({
  events,
  hasFilters,
}: {
  events: DiveEvent[];
  hasFilters: boolean;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
          dive_events
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {events.length} {events.length === 1 ? "event" : "events"}
        </p>
      </div>

      {events.length === 0 ? (
        <EmptyState hasFilters={hasFilters} />
      ) : (
        <div className="max-h-[60vh] overflow-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <table className="min-w-full divide-y divide-zinc-200 text-left text-sm dark:divide-zinc-800">
            <thead className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <Th>Event</Th>
                <Th>Date (UTC)</Th>
                <Th>Charter</Th>
                <Th align="right">Spaces</Th>
                <Th align="right">Price</Th>
                <Th>Link</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
              {events.map((event) => {
                const spaces = formatSpaces(event.spaces);
                return (
                  <tr
                    key={event.id}
                    className="align-top transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                  >
                    <Td className="font-medium text-zinc-900 dark:text-zinc-100">
                      {event.name}
                    </Td>
                    <Td className="whitespace-nowrap tabular-nums">
                      {formatDate(event.datetime)}
                    </Td>
                    <Td className="whitespace-nowrap">
                      {event.charter_name ?? "—"}
                    </Td>
                    <Td
                      align="right"
                      className="tabular-nums"
                      title={spaces.title}
                    >
                      {spaces.label}
                    </Td>
                    <Td align="right" className="tabular-nums">
                      {formatPrice(event.price)}
                    </Td>
                    <Td className="max-w-xs">
                      {event.description ? (
                        <a
                          href={event.description}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={event.description}
                          className="block truncate text-sky-700 hover:underline hover:underline-offset-2 dark:text-sky-400"
                        >
                          {event.description}
                        </a>
                      ) : (
                        "—"
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      scope="col"
      className={`whitespace-nowrap px-4 py-3 font-semibold text-zinc-700 dark:text-zinc-300 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  className = "",
  align = "left",
  title,
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right";
  title?: string;
}) {
  return (
    <td
      title={title}
      className={`px-4 py-3 ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </td>
  );
}

function formatDate(value: Date): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function formatPrice(value: number | null): string {
  return value === null ? "—" : numberFormatter.format(value);
}

function formatSpaces(value: number | null): {
  label: string;
  title?: string;
} {
  if (value === null || value === -1) {
    return { label: "—", title: "Spaces not reported" };
  }
  return { label: String(value), title: `${value} spaces` };
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
      {hasFilters ? (
        <>
          <p className="font-medium text-zinc-700 dark:text-zinc-300">
            No dives match these filters.
          </p>
          <p className="mt-1">
            Try a wider date range, a different charter, or a shorter search.
          </p>
          <Link
            href="/"
            className="mt-3 inline-block font-medium text-sky-700 hover:underline dark:text-sky-400"
          >
            Reset filters
          </Link>
        </>
      ) : (
        <>
          <p className="font-medium text-zinc-700 dark:text-zinc-300">
            No upcoming dives.
          </p>
          <Link
            href="/?past=1"
            className="mt-3 inline-block font-medium text-sky-700 hover:underline dark:text-sky-400"
          >
            Show past events
          </Link>
        </>
      )}
    </div>
  );
}
