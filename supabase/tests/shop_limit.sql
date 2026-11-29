-- Run against a disposable database: psql -v ON_ERROR_STOP=1 -f supabase/tests/shop_limit.sql
begin;
insert into auth.users (id) values ('00000000-0000-4000-8000-0000000000a1');
insert into buykub.profiles (id) values ('00000000-0000-4000-8000-0000000000a1');
insert into buykub.shops (owner_id, slug, name)
  select '00000000-0000-4000-8000-0000000000a1', 'limit-test-' || n, 'Limit ' || n from generate_series(1, 5) n;
do $$ begin
  begin
    insert into buykub.shops (owner_id, slug, name) values ('00000000-0000-4000-8000-0000000000a1', 'limit-test-6', 'Limit 6');
    raise exception 'sixth shop was accepted';
  exception when others then
    if sqlerrm <> 'shop_limit_reached' then raise; end if;
  end;
end $$;
-- Editing an existing shop is unaffected at the cap.
update buykub.shops set name = 'Renamed' where slug = 'limit-test-1';
rollback;
