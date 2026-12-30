-- Der stündliche Push-Aufruf wartet bis zu einer Minute auf die Antwort (Vorgabe von pg_net sind 5 Sekunden).
select cron.schedule('familienplaner-push', '0 * * * *', $job$
  select net.http_post(
    url := 'https://dwuenzezcxfrsuesavlf.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select v from public.push_config where k = 'cron')),
    body := '{"action":"cron"}'::jsonb,
    timeout_milliseconds := 60000)
$job$);
