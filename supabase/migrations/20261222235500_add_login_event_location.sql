alter table public.auth_login_events
  add column if not exists country text,
  add column if not exists region text,
  add column if not exists city text;

comment on column public.auth_login_events.country is 'Best-effort country from Cloudflare or IP geolocation.';
comment on column public.auth_login_events.region is 'Best-effort region from Cloudflare or IP geolocation.';
comment on column public.auth_login_events.city is 'Best-effort city from Cloudflare or IP geolocation.';
