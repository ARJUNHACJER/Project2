# sync-opportunities

Deploy: `supabase functions deploy sync-opportunities`

Schedule (example, daily at 03:00 UTC) via pg_cron + pg_net once deployed:

```sql
select cron.schedule(
  'sync-opportunities-daily',
  '0 3 * * *',
  $$
  select net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/sync-opportunities',
    headers := jsonb_build_object('Authorization', 'Bearer ' || '<service-role-or-scheduler-key>')
  );
  $$
);
```

Required secrets (auto-injected by the platform for Edge Functions, no
manual step needed in most projects): `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`.

Part 3+ TODO: implement `fetchFromExternalSource()` for each real source
and set `item.source` to something other than `"admin"` per source
(e.g. `"handshake"`). Everything else — dedupe, upsert, `last_verified_at`
stamping — already works against that shape.
