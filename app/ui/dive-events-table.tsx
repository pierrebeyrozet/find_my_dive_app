import type { ReactNode } from "react";
import { connection } from "next/server";

import {
  fetchDiveEvents,
  isDatabaseConfigured,
  type DiveEvent,
} from "@/app/lib/data";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

const numberFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default async function DiveEventsTable() {
  // Fresh data on every request instead of freezing the result at build
  // time. The page wraps this component in <Suspense>.
  await connection();

  if (!isDatabaseConfigured()) {
    return <SetupNotice />;
  }

  let events: DiveEvent[];
  try {
    events = await fetchDiveEvents();
  } catch (error) {
    return (
      <QueryError
        message={error instanceof Error ? error.message : String(error)}
      />
    );
  }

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
        <EmptyState />
      ) : (
        <div className="max-h-[70vh] overflow-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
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
              {events.map((event) => (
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
                  <Td align="right" className="tabular-nums">
                    {event.spaces ?? "—"}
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
              ))}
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
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right";
}) {
  return (
    <td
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

function SetupNotice() {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm dark:border-amber-900 dark:bg-amber-950/40">
      <h2 className="font-semibold text-amber-900 dark:text-amber-200">
        Database not connected
      </h2>
      <p className="mt-2 text-amber-800 dark:text-amber-300">
        Add your Supabase Postgres connection string to{" "}
        <code className="font-mono">.env.local</code>, then restart the dev
        server.
      </p>
      <pre className="mt-4 overflow-x-auto rounded-lg bg-white/70 p-4 font-mono text-xs text-amber-900 dark:bg-black/30 dark:text-amber-200">
        {`POSTGRES_URL=postgresql://postgres.<project-ref>:<password>@<region>.pooler.supabase.com:6543/postgres`}
      </pre>
      <p className="mt-3 text-xs text-amber-800/80 dark:text-amber-300/80">
        Use the “Session pooler” or “Transaction pooler” string from Supabase
        → Project Settings → Database. Direct connections are IPv6-only.
      </p>
    </div>
  );
}

function QueryError({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-red-300 bg-red-50 p-6 text-sm dark:border-red-900 dark:bg-red-950/40">
      <h2 className="font-semibold text-red-900 dark:text-red-200">
        Could not read “dive_events”
      </h2>
      <p className="mt-2 text-red-800 dark:text-red-300">{message}</p>
      <p className="mt-2 text-red-800/80 dark:text-red-300/80">
        Check that the connection string is valid and that the table exists.
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
      <p>The “dive_events” table returned no rows.</p>
    </div>
  );
}
