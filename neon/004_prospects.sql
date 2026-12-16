-- PREPARED ONLY. Review and test against an isolated database before applying.
-- Prospects are businesses we found ourselves. They are NOT leads: no consent, no inbox,
-- no notifications. Kept in a separate table on purpose so they never mix with inquiries.
begin;
create table coai_hq.prospects (
  place_id text primary key check(length(place_id) between 1 and 200),
  name text not null,
  address text not null default '',
  phone text not null default '',
  website text not null default '',
  score integer not null default 0 check(score between 0 and 100),
  reasons jsonb not null default '[]'::jsonb,
  consistency jsonb not null default '[]'::jsonb,
  suggested_offers text[] not null default '{}',
  status text not null default 'new' check(status in ('new','reviewing','contacted','client','skip')),
  notes text not null default '' check(length(notes)<=10000),
  saved_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp()
);
create index prospects_status_score on coai_hq.prospects(status, score desc);
alter table coai_hq.prospects enable row level security;
revoke all on coai_hq.prospects from public;
insert into coai_hq.schema_migrations(version) values('004_prospects');
commit;
