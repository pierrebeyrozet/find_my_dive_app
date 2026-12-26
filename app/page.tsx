import { Suspense } from "react";

import type { RawSearchParams } from "./lib/filters";
import DiveEventsView from "./ui/dive-events-view";

export default function Home({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-16">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400">
          Find My Dive
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Find a dive
        </h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          Filter the schedule by date, dive site, or charter to find the right
          trip.
        </p>
      </header>

      <Suspense fallback={<ResultsSkeleton />}>
        <DiveEventsView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function ResultsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
      <div className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
      </div>
    </div>
  );
}
