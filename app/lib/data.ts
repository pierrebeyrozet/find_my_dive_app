import postgres, { type Sql } from "postgres";

import type { DiveFilters } from "./filters";

let client: Sql | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.POSTGRES_URL);
}

export function getDb(): Sql {
  if (client) {
    return client;
  }

  const url = process.env.POSTGRES_URL;
  if (!url) {
    throw new Error(
      "POSTGRES_URL is not set. Add your Supabase connection string to .env.local.",
    );
  }

  client = postgres(url, {
    ssl: "require",
    // The Supabase pooler runs in transaction mode, where prepared
    // statements are not shared between connections.
    prepare: false,
    max: 5,
    idle_timeout: 20,
    connect_timeout: 15,
  });

  return client;
}

export type DiveEvent = {
  id: string;
  datetime: Date;
  name: string;
  description: string | null;
  price: number | null;
  spaces: number | null;
  charter_name: string | null;
};

export async function fetchDiveEvents(
  filters: DiveFilters,
): Promise<DiveEvent[]> {
  const sql = getDb();

  const conditions = [
    filters.from ? sql`datetime >= ${filters.from}::date` : null,
    !filters.from && !filters.includePast ? sql`datetime >= now()` : null,
    filters.to
      ? sql`datetime < (${filters.to}::date + interval '1 day')`
      : null,
    filters.q
      ? sql`strpos(lower(name), ${filters.q.toLowerCase()}) > 0`
      : null,
    filters.charter ? sql`charter_name = ${filters.charter}` : null,
  ].filter(Boolean);

  const where = conditions.length
    ? sql` where ${sql` and `.join(conditions)}`
    : sql``;

  return sql<DiveEvent[]>`
    select
      id::text as id,
      datetime,
      name,
      description,
      price,
      spaces,
      charter_name
    from dive_events
    ${where}
    order by datetime asc
    limit 500
  `;
}

export async function fetchCharterNames(): Promise<string[]> {
  const sql = getDb();

  const rows = await sql<{ charter_name: string }[]>`
    select distinct charter_name
    from dive_events
    where charter_name is not null and charter_name <> ''
    order by charter_name asc
  `;

  return rows.map((row) => row.charter_name);
}
