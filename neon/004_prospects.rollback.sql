-- PREPARED ONLY. Export saved prospects and notes first; dropping the table deletes them.
begin;
drop table if exists coai_hq.prospects;
delete from coai_hq.schema_migrations where version='004_prospects';
commit;
