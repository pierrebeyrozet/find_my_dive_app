import { connection } from "next/server";

import {
  fetchCharterNames,
  fetchDiveEvents,
  isDatabaseConfigured,
  type DiveEvent,
} from "@/app/lib/data";
import {
  hasActiveFilters,
  parseFilters,
  type RawSearchParams,
} from "@/app/lib/filters";
import DiveFilters from "./dive-filters";
import DiveTable from "./dive-table";

export default async function DiveEventsView({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  // Render fresh data on every request instead of freezing the result at
  // build time. The page wraps this component in <Suspense>.
  await connection();

  const filters = parseFilters(await searchParams);

  if (!isDatabaseConfigured()) {
    return <SetupNotice />;
  }

  let events: DiveEvent[];
  let charters: string[];
  try {
    [events, charters] = await Promise.all([
      fetchDiveEvents(filters),
      fetchCharterNames(),
    ]);
  } catch (error) {
    return (
      <QueryError
        message={error instanceof Error ? error.message : String(error)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <DiveFilters filters={filters} charters={charters} now={new Date()} />
      <DiveTable events={events} hasFilters={hasActiveFilters(filters)} />
    </div>
  );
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
