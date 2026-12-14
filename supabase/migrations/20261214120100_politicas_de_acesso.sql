alter table public.properties enable row level security;
alter table public.property_members enable row level security;
alter table public.participants enable row level security;
alter table public.property_invites enable row level security;
alter table public.payment_plan_items enable row level security;
alter table public.financings enable row level security;
alter table public.amortizations enable row level security;
alter table public.payments enable row level security;
alter table public.payment_contributions enable row level security;
alter table public.floor_plans enable row level security;
alter table public.furniture_layouts enable row level security;
alter table public.media_assets enable row level security;
alter table public.chat_messages enable row level security;

create policy properties_select on public.properties
  for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_property_member(id));

create policy properties_insert on public.properties
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy properties_update on public.properties
  for update to authenticated
  using (public.can_edit_property(id))
  with check (public.can_edit_property(id));

create policy properties_delete on public.properties
  for delete to authenticated
  using (public.is_property_owner(id));

create policy property_members_select on public.property_members
  for select to authenticated
  using (public.is_property_member(property_id));

create policy property_members_update on public.property_members
  for update to authenticated
  using (public.is_property_owner(property_id) and user_id <> (select auth.uid()))
  with check (role in ('editor', 'viewer'));

create policy property_members_delete on public.property_members
  for delete to authenticated
  using (
    (public.is_property_owner(property_id) and user_id <> (select auth.uid()))
    or (user_id = (select auth.uid()) and role <> 'owner')
  );

create policy property_invites_select on public.property_invites
  for select to authenticated
  using (public.can_edit_property(property_id));

create policy property_invites_insert on public.property_invites
  for insert to authenticated
  with check (public.can_edit_property(property_id));

create policy property_invites_delete on public.property_invites
  for delete to authenticated
  using (public.can_edit_property(property_id));

create policy participants_select on public.participants
  for select to authenticated using (public.is_property_member(property_id));
create policy participants_insert on public.participants
  for insert to authenticated with check (public.can_edit_property(property_id));
create policy participants_update on public.participants
  for update to authenticated
  using (public.can_edit_property(property_id))
  with check (public.can_edit_property(property_id));
create policy participants_delete on public.participants
  for delete to authenticated using (public.can_edit_property(property_id));

create policy payment_plan_items_select on public.payment_plan_items
  for select to authenticated using (public.is_property_member(property_id));
create policy payment_plan_items_insert on public.payment_plan_items
  for insert to authenticated with check (public.can_edit_property(property_id));
create policy payment_plan_items_update on public.payment_plan_items
  for update to authenticated
  using (public.can_edit_property(property_id))
  with check (public.can_edit_property(property_id));
create policy payment_plan_items_delete on public.payment_plan_items
  for delete to authenticated using (public.can_edit_property(property_id));

create policy financings_select on public.financings
  for select to authenticated using (public.is_property_member(property_id));
create policy financings_insert on public.financings
  for insert to authenticated with check (public.can_edit_property(property_id));
create policy financings_update on public.financings
  for update to authenticated
  using (public.can_edit_property(property_id))
  with check (public.can_edit_property(property_id));
create policy financings_delete on public.financings
  for delete to authenticated using (public.can_edit_property(property_id));

create policy amortizations_select on public.amortizations
  for select to authenticated
  using (exists (
    select 1 from public.financings f
    where f.id = financing_id and public.is_property_member(f.property_id)
  ));
create policy amortizations_write on public.amortizations
  for all to authenticated
  using (exists (
    select 1 from public.financings f
    where f.id = financing_id and public.can_edit_property(f.property_id)
  ))
  with check (exists (
    select 1 from public.financings f
    where f.id = financing_id and public.can_edit_property(f.property_id)
  ));

create policy payments_select on public.payments
  for select to authenticated using (public.is_property_member(property_id));
create policy payments_insert on public.payments
  for insert to authenticated with check (public.can_edit_property(property_id));
create policy payments_update on public.payments
  for update to authenticated
  using (public.can_edit_property(property_id))
  with check (public.can_edit_property(property_id));
create policy payments_delete on public.payments
  for delete to authenticated using (public.can_edit_property(property_id));

create policy payment_contributions_select on public.payment_contributions
  for select to authenticated
  using (exists (
    select 1 from public.payments p
    where p.id = payment_id and public.is_property_member(p.property_id)
  ));
create policy payment_contributions_write on public.payment_contributions
  for all to authenticated
  using (exists (
    select 1 from public.payments p
    where p.id = payment_id and public.can_edit_property(p.property_id)
  ))
  with check (exists (
    select 1
    from public.payments p
    join public.participants pa on pa.property_id = p.property_id
    where p.id = payment_id
      and pa.id = participant_id
      and public.can_edit_property(p.property_id)
  ));

create policy floor_plans_select on public.floor_plans
  for select to authenticated using (public.is_property_member(property_id));
create policy floor_plans_insert on public.floor_plans
  for insert to authenticated with check (public.can_edit_property(property_id));
create policy floor_plans_update on public.floor_plans
  for update to authenticated
  using (public.can_edit_property(property_id))
  with check (public.can_edit_property(property_id));
create policy floor_plans_delete on public.floor_plans
  for delete to authenticated using (public.can_edit_property(property_id));

create policy furniture_layouts_select on public.furniture_layouts
  for select to authenticated
  using (exists (
    select 1 from public.floor_plans fp
    where fp.id = floor_plan_id and public.is_property_member(fp.property_id)
  ));
create policy furniture_layouts_write on public.furniture_layouts
  for all to authenticated
  using (exists (
    select 1 from public.floor_plans fp
    where fp.id = floor_plan_id and public.can_edit_property(fp.property_id)
  ))
  with check (exists (
    select 1 from public.floor_plans fp
    where fp.id = floor_plan_id and public.can_edit_property(fp.property_id)
  ));

create policy media_assets_select on public.media_assets
  for select to authenticated using (public.is_property_member(property_id));
create policy media_assets_insert on public.media_assets
  for insert to authenticated with check (public.can_edit_property(property_id));
create policy media_assets_delete on public.media_assets
  for delete to authenticated using (public.can_edit_property(property_id));

create policy chat_messages_select on public.chat_messages
  for select to authenticated
  using (
    user_id = (select auth.uid())
    and (property_id is null or public.is_property_member(property_id))
  );
create policy chat_messages_insert on public.chat_messages
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (property_id is null or public.is_property_member(property_id))
  );
create policy chat_messages_delete on public.chat_messages
  for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke execute on all functions in schema public from anon, public;
grant execute on function public.accept_property_invites() to authenticated;
grant execute on function public.member_role(uuid) to authenticated;
grant execute on function public.is_property_member(uuid) to authenticated;
grant execute on function public.can_edit_property(uuid) to authenticated;
grant execute on function public.is_property_owner(uuid) to authenticated;
