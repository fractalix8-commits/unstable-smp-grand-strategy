-- UNSTABLE SMP alternate-history simulator: initial persistent schema.
-- Apply only after a Supabase project has been explicitly selected and approved.

create extension if not exists pgcrypto;

create table if not exists public.lore_sources (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  source_url text,
  source_type text not null check (source_type in ('official_video','official_site','community_archive','community_wiki','other')),
  reliability text not null check (reliability in ('primary','corroborating','index_only','unverified')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.canon_facts (
  id uuid primary key default gen_random_uuid(),
  fact_key text not null unique,
  subject_type text not null,
  subject_key text not null,
  claim text not null,
  evidence_status text not null check (evidence_status in ('VERIFIED','DISPUTED','UNKNOWN','UNCONFIRMED')),
  confidence numeric(4,3) not null default 0.5 check (confidence between 0 and 1),
  first_known_tick integer,
  disclosure_tick integer,
  source_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.saves (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  seed bigint not null,
  world_tick bigint not null default 0 check (world_tick >= 0),
  paused boolean not null default false,
  simulation_speed numeric(5,2) not null default 1 check (simulation_speed between 0.25 and 100),
  state_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.world_snapshots (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.saves(id) on delete cascade,
  world_tick bigint not null,
  state_version integer not null,
  state jsonb not null,
  state_hash text not null,
  created_at timestamptz not null default now(),
  unique(save_id, world_tick)
);

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  canon_key text unique,
  display_name text not null,
  evidence_status text not null default 'UNCONFIRMED' check (evidence_status in ('VERIFIED','DISPUTED','UNKNOWN','UNCONFIRMED')),
  canon_profile jsonb not null default '{}'
);

create table if not exists public.factions (
  id uuid primary key default gen_random_uuid(),
  canon_key text unique,
  display_name text not null,
  evidence_status text not null default 'UNCONFIRMED' check (evidence_status in ('VERIFIED','DISPUTED','UNKNOWN','UNCONFIRMED')),
  canon_profile jsonb not null default '{}'
);

create table if not exists public.character_states (
  save_id uuid not null references public.saves(id) on delete cascade,
  character_id uuid not null references public.characters(id),
  status text not null default 'active',
  traits jsonb not null default '{}',
  motivations jsonb not null default '[]',
  ambitions jsonb not null default '[]',
  memory jsonb not null default '[]',
  current_faction_id uuid references public.factions(id),
  updated_at timestamptz not null default now(),
  primary key(save_id, character_id)
);

create table if not exists public.faction_states (
  save_id uuid not null references public.saves(id) on delete cascade,
  faction_id uuid not null references public.factions(id),
  leader_character_id uuid references public.characters(id),
  objectives jsonb not null default '[]',
  capabilities jsonb not null default '{}',
  stability integer not null default 50 check (stability between 0 and 100),
  status text not null default 'active',
  updated_at timestamptz not null default now(),
  primary key(save_id, faction_id)
);

create table if not exists public.faction_memberships (
  save_id uuid not null references public.saves(id) on delete cascade,
  faction_id uuid not null references public.factions(id),
  character_id uuid not null references public.characters(id),
  role text not null default 'member',
  loyalty integer not null default 50 check (loyalty between 0 and 100),
  joined_tick bigint not null default 0,
  left_tick bigint,
  primary key(save_id, faction_id, character_id, joined_tick)
);

create table if not exists public.relationships (
  save_id uuid not null references public.saves(id) on delete cascade,
  source_character_id uuid not null references public.characters(id),
  target_character_id uuid not null references public.characters(id),
  affinity integer not null default 0 check (affinity between -100 and 100),
  trust integer not null default 0 check (trust between -100 and 100),
  relation_type text not null default 'neutral',
  history jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key(save_id, source_character_id, target_character_id),
  check (source_character_id <> target_character_id)
);

create table if not exists public.territories (
  id uuid primary key default gen_random_uuid(),
  canon_key text unique,
  display_name text not null,
  dimension text not null default 'overworld',
  map_geometry jsonb,
  evidence_status text not null default 'UNCONFIRMED' check (evidence_status in ('VERIFIED','DISPUTED','UNKNOWN','UNCONFIRMED'))
);


create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  canon_key text unique,
  display_name text not null,
  dimension text not null default 'overworld',
  territory_id uuid references public.territories(id),
  map_position jsonb,
  evidence_status text not null default 'UNCONFIRMED' check (evidence_status in ('VERIFIED','DISPUTED','UNKNOWN','UNCONFIRMED'))
);

create table if not exists public.faction_relations (
  save_id uuid not null references public.saves(id) on delete cascade,
  source_faction_id uuid not null references public.factions(id),
  target_faction_id uuid not null references public.factions(id),
  relation_type text not null default 'neutral',
  trust integer not null default 0 check (trust between -100 and 100),
  treaty_terms jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key(save_id, source_faction_id, target_faction_id),
  check (source_faction_id <> target_faction_id)
);

create table if not exists public.diplomatic_proposals (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.saves(id) on delete cascade,
  proposer_character_id uuid references public.characters(id),
  recipient_character_id uuid references public.characters(id),
  proposer_faction_id uuid references public.factions(id),
  recipient_faction_id uuid references public.factions(id),
  proposal_type text not null check (proposal_type in ('alliance','trade','non_aggression','peace','independence','other')),
  status text not null default 'pending' check (status in ('pending','accepted','rejected','expired','withdrawn')),
  terms jsonb not null default '{}',
  created_tick bigint not null,
  resolved_tick bigint,
  created_at timestamptz not null default now(),
  check (proposer_character_id is not null or proposer_faction_id is not null),
  check (recipient_character_id is not null or recipient_faction_id is not null)
);

create table if not exists public.territory_control (
  save_id uuid not null references public.saves(id) on delete cascade,
  territory_id uuid not null references public.territories(id),
  faction_id uuid references public.factions(id),
  control_strength integer not null default 100 check (control_strength between 0 and 100),
  controlled_since_tick bigint not null default 0,
  primary key(save_id, territory_id)
);

create table if not exists public.item_catalog (
  item_id text primary key,
  display_name text not null,
  category text not null,
  base_market_value_tp numeric(18,2) not null check (base_market_value_tp >= 0),
  currency_denomination_tp numeric(18,2) check (currency_denomination_tp > 0),
  is_enabled boolean not null default true
);

create table if not exists public.item_inventory (
  save_id uuid not null references public.saves(id) on delete cascade,
  holder_type text not null check (holder_type in ('faction','character','treasury')),
  holder_key text not null,
  item_id text not null references public.item_catalog(item_id),
  holding_role text not null check (holding_role in ('goods','currency')),
  quantity numeric(20,3) not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  primary key(save_id, holder_type, holder_key, item_id, holding_role)
);

create table if not exists public.market_quotes (
  save_id uuid not null references public.saves(id) on delete cascade,
  item_id text not null references public.item_catalog(item_id),
  world_tick bigint not null,
  price_tp numeric(18,2) not null check (price_tp >= 0),
  previous_price_tp numeric(18,2),
  primary key(save_id, item_id, world_tick)
);

create table if not exists public.player_orders (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.saves(id) on delete cascade,
  issued_by uuid not null references auth.users(id) on delete cascade,
  world_tick bigint not null,
  order_type text not null,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending','validated','executed','rejected','cancelled')),
  validation_result jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.game_events (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.saves(id) on delete cascade,
  world_tick bigint not null,
  event_type text not null,
  title text not null,
  description text not null,
  involved_character_ids uuid[] not null default '{}',
  involved_faction_ids uuid[] not null default '{}',
  consequences jsonb not null default '{}',
  previous_event_id uuid references public.game_events(id),
  canon_fact_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);


insert into public.item_catalog (item_id, display_name, category, base_market_value_tp, currency_denomination_tp)
values
  ('coal','Coal','currency',1,1),
  ('diamond','Diamond','currency',34,100),
  ('copper_ingot','Copper Ingot','mineral',3,null),
  ('iron_ingot','Iron Ingot','mineral',8,null),
  ('gold_ingot','Gold Ingot','mineral',16,null),
  ('lapis_lazuli','Lapis Lazuli','mineral',5,null),
  ('redstone','Redstone Dust','mineral',4,null),
  ('emerald','Emerald','mineral',22,null),
  ('ancient_debris','Ancient Debris','mineral',55,null),
  ('netherite_ingot','Netherite Ingot','mineral',220,null),
  ('raw_iron','Raw Iron','mineral',6,null),
  ('raw_gold','Raw Gold','mineral',12,null),
  ('raw_copper','Raw Copper','mineral',2,null),
  ('oak_log','Oak Log','building',2,null),
  ('stone','Stone','building',1,null),
  ('cobblestone','Cobblestone','building',1,null),
  ('dirt','Dirt','building',1,null),
  ('glass','Glass','building',2,null),
  ('obsidian','Obsidian','building',7,null),
  ('sand','Sand','building',1,null),
  ('wheat','Wheat','food',2,null),
  ('bread','Bread','food',3,null),
  ('cooked_beef','Cooked Beef','food',5,null),
  ('golden_carrot','Golden Carrot','food',9,null),
  ('elytra','Elytra','equipment',180,null),
  ('shulker_box','Shulker Box','utility',90,null),
  ('totem_of_undying','Totem of Undying','equipment',75,null),
  ('enchanted_golden_apple','Enchanted Golden Apple','food',250,null),
  ('book','Book','misc',3,null),
  ('paper','Paper','misc',1,null),
  ('gunpowder','Gunpowder','misc',6,null),
  ('ender_pearl','Ender Pearl','misc',12,null),
  ('blaze_rod','Blaze Rod','misc',8,null)
on conflict (item_id) do nothing;

create index if not exists game_events_save_tick_idx on public.game_events(save_id, world_tick desc);
create index if not exists market_quotes_save_tick_idx on public.market_quotes(save_id, world_tick desc);
create index if not exists orders_save_status_idx on public.player_orders(save_id, status);

create or replace function public.owns_save(target_save_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.saves s
    where s.id = target_save_id and s.owner_id = auth.uid()
  );
$$;

alter table public.saves enable row level security;
create policy "owners manage their saves" on public.saves
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'world_snapshots','character_states','faction_states','faction_memberships',
    'relationships','faction_relations','diplomatic_proposals','territory_control','item_inventory','market_quotes',
    'player_orders','game_events'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format(
      'create policy "save owners manage rows" on public.%I for all using (public.owns_save(save_id)) with check (public.owns_save(save_id))',
      table_name
    );
  end loop;
end $$;

alter table public.lore_sources enable row level security;
alter table public.canon_facts enable row level security;
alter table public.characters enable row level security;
alter table public.factions enable row level security;
alter table public.territories enable row level security;
alter table public.locations enable row level security;
alter table public.item_catalog enable row level security;

create policy "authenticated read lore sources" on public.lore_sources for select to authenticated using (true);
create policy "authenticated read canon facts" on public.canon_facts for select to authenticated using (true);
create policy "authenticated read characters" on public.characters for select to authenticated using (true);
create policy "authenticated read factions" on public.factions for select to authenticated using (true);
create policy "authenticated read territories" on public.territories for select to authenticated using (true);
create policy "authenticated read locations" on public.locations for select to authenticated using (true);
create policy "authenticated read item catalog" on public.item_catalog for select to authenticated using (true);


create or replace function public.create_save_with_snapshot(
  p_name text,
  p_seed bigint,
  p_state jsonb,
  p_state_hash text
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  created_save public.saves;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  insert into public.saves (owner_id, name, seed)
  values (auth.uid(), p_name, p_seed)
  returning * into created_save;

  insert into public.world_snapshots (save_id, world_tick, state_version, state, state_hash)
  values (created_save.id, 0, created_save.state_version, p_state, p_state_hash);

  return to_jsonb(created_save);
end;
$$;

grant execute on function public.create_save_with_snapshot(text, bigint, jsonb, text) to authenticated;


create or replace function public.advance_save_with_snapshot(
  p_save_id uuid,
  p_expected_tick bigint,
  p_new_tick bigint,
  p_state jsonb,
  p_state_hash text,
  p_events jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  save_row public.saves;
  snapshot_id uuid;
  event_row jsonb;
begin
  select * into save_row
  from public.saves
  where id = p_save_id
  for update;

  if not found then
    raise exception 'SAVE_NOT_FOUND';
  end if;
  if save_row.world_tick <> p_expected_tick then
    raise exception 'STALE_WORLD_TICK';
  end if;
  if p_new_tick <> p_expected_tick + 1 then
    raise exception 'INVALID_TICK_INCREMENT';
  end if;

  update public.saves
  set world_tick = p_new_tick, updated_at = now()
  where id = p_save_id;

  insert into public.world_snapshots (save_id, world_tick, state_version, state, state_hash)
  values (p_save_id, p_new_tick, save_row.state_version, p_state, p_state_hash)
  returning id into snapshot_id;

  for event_row in select * from jsonb_array_elements(coalesce(p_events, '[]'::jsonb))
  loop
    insert into public.game_events (save_id, world_tick, event_type, title, description)
    values (
      p_save_id,
      p_new_tick,
      coalesce(event_row->>'event_type', 'world'),
      coalesce(event_row->>'title', 'World event'),
      coalesce(event_row->>'description', '')
    );
  end loop;

  return jsonb_build_object('save_id', p_save_id, 'world_tick', p_new_tick, 'snapshot_id', snapshot_id);
end;
$$;

grant execute on function public.advance_save_with_snapshot(uuid, bigint, bigint, jsonb, text, jsonb) to authenticated;
