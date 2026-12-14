create extension if not exists pgcrypto;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'apartamento' check (kind in ('apartamento', 'casa', 'outro')),
  stage text not null default 'na_planta' check (stage in ('pesquisando', 'na_planta', 'em_obras', 'pronto', 'quitado')),
  ownership text not null default 'individual' check (ownership in ('individual', 'casal', 'grupo')),
  address text,
  developer text,
  private_area_m2 numeric(10, 2) check (private_area_m2 > 0),
  total_price numeric(14, 2) check (total_price >= 0),
  down_payment numeric(14, 2) check (down_payment >= 0),
  keys_date date,
  correction_index text not null default 'INCC' check (correction_index in ('INCC', 'IPCA', 'IGPM', 'TR', 'NENHUM')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger properties_touch_updated_at
before update on public.properties
for each row execute function public.touch_updated_at();

create table public.property_members (
  property_id uuid not null references public.properties (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (property_id, user_id)
);

create index property_members_user_idx on public.property_members (user_id);

create or replace function public.member_role(target_property uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select m.role
  from public.property_members m
  where m.property_id = target_property
    and m.user_id = auth.uid();
$$;

create or replace function public.is_property_member(target_property uuid)
returns boolean
language sql
stable
as $$
  select public.member_role(target_property) is not null;
$$;

create or replace function public.can_edit_property(target_property uuid)
returns boolean
language sql
stable
as $$
  select coalesce(public.member_role(target_property) in ('owner', 'editor'), false);
$$;

create or replace function public.is_property_owner(target_property uuid)
returns boolean
language sql
stable
as $$
  select coalesce(public.member_role(target_property) = 'owner', false);
$$;

create or replace function public.add_owner_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.property_members (property_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  return new;
end;
$$;

create trigger properties_add_owner_membership
after insert on public.properties
for each row execute function public.add_owner_membership();

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  email text check (email is null or email = lower(email)),
  user_id uuid references auth.users (id) on delete set null,
  color text not null default '#0f766e' check (color ~ '^#[0-9a-fA-F]{6}$'),
  monthly_income numeric(14, 2) check (monthly_income >= 0),
  created_at timestamptz not null default now()
);

create index participants_property_idx on public.participants (property_id);

create table public.property_invites (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  email text not null check (email = lower(email) and position('@' in email) > 1),
  role text not null default 'editor' check (role in ('editor', 'viewer')),
  invited_by uuid default auth.uid() references auth.users (id) on delete set null,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (property_id, email)
);

create or replace function public.accept_property_invites()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_email text := lower(auth.jwt() ->> 'email');
  accepted_count integer := 0;
begin
  if not exists (
    select 1 from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null
  ) then
    return 0;
  end if;

  with pending as (
    update public.property_invites i
    set accepted_at = now()
    where i.accepted_at is null and i.email = current_email
    returning i.property_id, i.role
  ), inserted as (
    insert into public.property_members (property_id, user_id, role)
    select p.property_id, auth.uid(), p.role from pending p
    on conflict (property_id, user_id) do nothing
    returning property_id
  )
  select count(*) into accepted_count from inserted;

  update public.participants pa
  set user_id = auth.uid()
  where pa.email = current_email
    and pa.user_id is null
    and public.is_property_member(pa.property_id);

  return accepted_count;
end;
$$;

create table public.payment_plan_items (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  kind text not null check (kind in ('sinal', 'mensal', 'balao', 'chaves', 'pos_chave', 'outro')),
  description text,
  installment_amount numeric(14, 2) not null check (installment_amount > 0),
  installments_count integer not null default 1 check (installments_count between 1 and 600),
  first_due_date date not null,
  interval_months integer not null default 1 check (interval_months between 1 and 120),
  created_at timestamptz not null default now()
);

create index payment_plan_items_property_idx on public.payment_plan_items (property_id);

create table public.financings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  bank text not null check (char_length(bank) between 1 and 80),
  financed_amount numeric(14, 2) not null check (financed_amount > 0),
  annual_interest_rate numeric(7, 4) not null check (annual_interest_rate >= 0 and annual_interest_rate < 100),
  term_months integer not null check (term_months between 1 and 600),
  amortization_system text not null default 'SAC' check (amortization_system in ('SAC', 'PRICE')),
  first_due_date date not null,
  fgts_amount numeric(14, 2) not null default 0 check (fgts_amount >= 0),
  monthly_insurance numeric(10, 2) not null default 0 check (monthly_insurance >= 0),
  monthly_fee numeric(10, 2) not null default 0 check (monthly_fee >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index financings_property_idx on public.financings (property_id);

create trigger financings_touch_updated_at
before update on public.financings
for each row execute function public.touch_updated_at();

create table public.amortizations (
  id uuid primary key default gen_random_uuid(),
  financing_id uuid not null references public.financings (id) on delete cascade,
  paid_on date not null,
  amount numeric(14, 2) not null check (amount > 0),
  strategy text not null default 'prazo' check (strategy in ('prazo', 'parcela')),
  created_at timestamptz not null default now()
);

create index amortizations_financing_idx on public.amortizations (financing_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  paid_on date not null,
  amount numeric(14, 2) not null check (amount > 0),
  category text not null check (category in (
    'sinal', 'mensal', 'balao', 'chaves', 'pos_chave', 'financiamento', 'amortizacao',
    'itbi', 'cartorio', 'taxas', 'reforma', 'moveis', 'condominio', 'iptu', 'outro'
  )),
  description text,
  plan_item_id uuid references public.payment_plan_items (id) on delete set null,
  receipt_path text,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index payments_property_paid_on_idx on public.payments (property_id, paid_on desc);

create table public.payment_contributions (
  payment_id uuid not null references public.payments (id) on delete cascade,
  participant_id uuid not null references public.participants (id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  primary key (payment_id, participant_id)
);

create index payment_contributions_participant_idx on public.payment_contributions (participant_id);

create table public.floor_plans (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  name text not null default 'Planta' check (char_length(name) between 1 and 80),
  image_path text not null,
  image_width integer not null check (image_width > 0),
  image_height integer not null check (image_height > 0),
  pixels_per_meter numeric(10, 4) check (pixels_per_meter > 0),
  rooms jsonb not null default '[]'::jsonb check (jsonb_typeof(rooms) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index floor_plans_property_idx on public.floor_plans (property_id);

create trigger floor_plans_touch_updated_at
before update on public.floor_plans
for each row execute function public.touch_updated_at();

create table public.furniture_layouts (
  id uuid primary key default gen_random_uuid(),
  floor_plan_id uuid not null references public.floor_plans (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  source text not null default 'manual' check (source in ('manual', 'assistente')),
  request_summary text,
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index furniture_layouts_floor_plan_idx on public.furniture_layouts (floor_plan_id);

create trigger furniture_layouts_touch_updated_at
before update on public.furniture_layouts
for each row execute function public.touch_updated_at();

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  kind text not null check (kind in ('video_decorado', 'foto', 'documento')),
  title text not null check (char_length(title) between 1 and 120),
  storage_path text,
  external_url text check (external_url is null or external_url ~ '^https://'),
  created_at timestamptz not null default now(),
  check (storage_path is not null or external_url is not null)
);

create index media_assets_property_idx on public.media_assets (property_id);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  property_id uuid references public.properties (id) on delete cascade,
  floor_plan_id uuid references public.floor_plans (id) on delete cascade,
  channel text not null check (channel in ('assistente', 'moveis')),
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 20000),
  layout_id uuid references public.furniture_layouts (id) on delete set null,
  created_at timestamptz not null default now()
);

create index chat_messages_lookup_idx on public.chat_messages (user_id, channel, property_id, created_at);
