-- One account may own at most five shops. The count runs under a per-owner
-- advisory lock so two concurrent creates cannot both slip in at four.
create or replace function buykub.enforce_shop_limit() returns trigger
language plpgsql security definer set search_path = buykub, pg_temp as $$
begin
  if tg_op = 'UPDATE' and new.owner_id is not distinct from old.owner_id then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('buykub.shops:' || new.owner_id::text, 0));
  if (select count(*) from buykub.shops where owner_id = new.owner_id and id <> new.id) >= 5 then
    raise exception 'shop_limit_reached' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function buykub.enforce_shop_limit() from public, anon, authenticated;

drop trigger if exists shops_owner_limit on buykub.shops;
create trigger shops_owner_limit before insert or update of owner_id on buykub.shops
  for each row execute function buykub.enforce_shop_limit();
