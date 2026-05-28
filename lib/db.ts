import { Pool } from "pg";

let pool: Pool | null = null;

function databaseUrl() {
  return process.env.DATABASE_URL ?? process.env.SUPABASE_DATABASE_URL ?? "";
}

export function getPool() {
  if (!pool) {
    const connectionString = databaseUrl();
    if (!connectionString) {
      throw new Error("Missing DATABASE_URL or SUPABASE_DATABASE_URL");
    }
    pool = new Pool({
      connectionString,
      ssl: process.env.PGSSLMODE === "disable" ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []) {
  return getPool().query<T>(text, params);
}
