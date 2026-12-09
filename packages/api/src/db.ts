import { SQL } from "bun";
import { ENV } from "varlock/env";

import schemaSql from "./schema.sql" with { type: "text" };

const pool: { db?: SQL } = {};

const getDb = (): SQL => (pool.db ??= new SQL(ENV.DATABASE_URL));

// Boot-time DDL so a fresh database and a redeploy share one path. No migration runner.
const ensureSchema = async (): Promise<void> => {
	await getDb().unsafe(schemaSql);
};

export { ensureSchema, getDb };
