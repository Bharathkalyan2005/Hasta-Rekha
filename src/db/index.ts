import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { dohFetch } from "@/lib/doh";

neonConfig.fetchFunction = dohFetch as any;

const sql = neon(process.env.DATABASE_URL!);

export const db = drizzle(sql, { schema });
