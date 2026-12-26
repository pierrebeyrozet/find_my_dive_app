import postgres, { type Sql } from "postgres";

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

export async function fetchDiveEvents(): Promise<DiveEvent[]> {
  const sql = getDb();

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
    order by datetime desc
    limit 500
  `;
}
