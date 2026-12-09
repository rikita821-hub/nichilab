-- New isolated tables; never changes existing instagram_accounts.
begin;
create table if not exists public.nma_analyses (
 id uuid primary key default gen_random_uuid(), owner_id text not null,
 market text not null, result jsonb not null, created_at timestamptz not null default now()
);
create index if not exists nma_analyses_owner_date on public.nma_analyses(owner_id,created_at desc);
create table if not exists public.nma_accounts (
 id uuid primary key default gen_random_uuid(), owner_id text not null,
 instagram_user_id text not null, api_source text not null,
 username text not null, snapshot jsonb not null, fetched_at timestamptz not null default now(),
 unique(owner_id,api_source,instagram_user_id)
);
create table if not exists public.nma_posts (
 id uuid primary key default gen_random_uuid(), account_id uuid not null references public.nma_accounts(id) on delete cascade,
 instagram_media_id text not null, snapshot jsonb not null, fetched_at timestamptz not null default now(),
 unique(account_id,instagram_media_id)
);
create table if not exists public.nma_run_limits(owner_id text primary key,last_run timestamptz not null);
alter table public.nma_analyses enable row level security;
alter table public.nma_accounts enable row level security;
alter table public.nma_posts enable row level security;
alter table public.nma_run_limits enable row level security;
-- Browser access denied. Private Sites server authorizes owner_id on each operation.
revoke all on public.nma_analyses,public.nma_accounts,public.nma_posts,public.nma_run_limits from anon,authenticated;
grant all on public.nma_analyses,public.nma_accounts,public.nma_posts,public.nma_run_limits to service_role;
create or replace function public.nma_claim_run(p_owner text) returns void language plpgsql security invoker set search_path=public as $$
begin
 insert into public.nma_run_limits(owner_id,last_run) values(p_owner,now())
 on conflict(owner_id) do update set last_run=now() where nma_run_limits.last_run < now()-interval '60 seconds';
 if not found then raise exception 'RATE_LIMIT';end if;
end; $$;
create or replace function public.nma_save_analysis(p_owner text,p_market text,p_result jsonb,p_accounts jsonb) returns uuid language plpgsql security invoker set search_path=public as $$
declare a jsonb;p jsonb;aid uuid;result_id uuid;
begin
 for a in select * from jsonb_array_elements(p_accounts) loop
 insert into public.nma_accounts(owner_id,instagram_user_id,api_source,username,snapshot)
 values(p_owner,a->>'id',p_result->>'source',a->>'username',a-'media')
 on conflict(owner_id,api_source,instagram_user_id) do update set username=excluded.username,snapshot=excluded.snapshot,fetched_at=now() returning id into aid;
 for p in select * from jsonb_array_elements(coalesce(a->'media'->'data','[]'::jsonb)) loop
 insert into public.nma_posts(account_id,instagram_media_id,snapshot) values(aid,p->>'id',p)
 on conflict(account_id,instagram_media_id) do update set snapshot=excluded.snapshot,fetched_at=now();
 end loop;
 end loop;
 insert into public.nma_analyses(owner_id,market,result) values(p_owner,p_market,p_result) returning id into result_id;
 return result_id;
end; $$;
revoke all on function public.nma_claim_run(text) from public,anon,authenticated;
revoke all on function public.nma_save_analysis(text,text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.nma_claim_run(text) to service_role;
grant execute on function public.nma_save_analysis(text,text,jsonb,jsonb) to service_role;
commit;
