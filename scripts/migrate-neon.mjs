import { readFile } from 'node:fs/promises';
import { Pool } from '@neondatabase/serverless';

// Provision the dedicated production database once. Local and preview builds
// leave their databases alone. The advisory lock serializes concurrent deploys.
if (process.env.VERCEL_ENV === 'production' && process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 15000 });
  let client;
  try {
    client = await pool.connect();
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock(45821937)');
    const { rows: [state] } = await client.query(`
      select to_regclass('public.reports') is not null as reports,
             to_regclass('public.leads') is not null as leads,
             to_regprocedure('public.save_report_with_lead(jsonb,text,text,text,text,text)') is not null as save_function
    `);
    if (!state.reports && !state.leads && !state.save_function) {
      const schema = await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
      await client.query(schema.replace(/^\s*begin;\s*/i, '').replace(/\s*commit;\s*$/i, ''));
      console.log('Initialized BurnRate AI database schema.');
    } else if (!state.reports || !state.leads || !state.save_function) {
      throw new Error('Incomplete BurnRate AI schema');
    } else {
      console.log('BurnRate AI database schema is present.');
    }
    await client.query('commit');
  } catch {
    if (client) await client.query('rollback').catch(() => {});
    console.error('BurnRate AI database initialization failed. Check the production database and schema.');
    process.exitCode = 1;
  } finally {
    client?.release();
    await pool.end();
  }
}
