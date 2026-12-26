import { Suspense } from "react";

import DiveEventsTable from "./ui/dive-events-table";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-16">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400">
          Find My Dive
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Dive events
        </h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          Live data read from your Supabase database on every request.
        </p>
      </header>

      <Suspense fallback={<TableSkeleton />}>
        <DiveEventsTable />
      </Suspense>
    </main>
  );
}

function TableSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="flex items-baseline justify-between">
        <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-4 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
    </div>
  );
}
