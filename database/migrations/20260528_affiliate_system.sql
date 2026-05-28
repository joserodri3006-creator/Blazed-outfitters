-- Blazed Affiliate System MVP
-- Run against the Supabase/Postgres database before enabling the UI.

create extension if not exists pgcrypto;

create table if not exists customer_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  first_name text,
  last_name text,
  role text not null default 'customer' check (role in ('customer', 'affiliate', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists customer_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references customer_accounts(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists affiliates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references customer_accounts(id) on delete cascade,
  affiliate_code text not null unique,
  slug text not null unique,
  first_name text not null,
  last_name text not null,
  display_name text not null,
  email text not null unique,
  status text not null default 'pending' check (status in ('pending', 'active', 'rejected', 'suspended', 'inactive')),
  main_channel text not null,
  social_url text,
  website_url text,
  target_audience text,
  country text not null,
  phone text,
  vat_id text,
  payout_method text,
  payout_email text,
  iban text,
  notes text,
  referred_by_affiliate_id uuid references affiliates(id) on delete set null,
  approved_at timestamptz,
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists affiliate_links (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete cascade,
  target_url text not null,
  generated_url text not null,
  campaign_name text,
  created_at timestamptz not null default now()
);

create table if not exists affiliate_coupons (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete cascade,
  code text not null unique,
  discount_type text not null default 'percent' check (discount_type in ('percent')),
  discount_value numeric(8, 2) not null default 5,
  status text not null default 'active' check (status in ('active', 'inactive', 'expired')),
  usage_count integer not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

create table if not exists affiliate_visits (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete cascade,
  visitor_id text not null,
  landing_url text not null,
  referrer_url text,
  ip_hash text,
  user_agent_hash text,
  device_type text,
  campaign text,
  created_at timestamptz not null default now(),
  converted_at timestamptz,
  order_id text
);

create table if not exists affiliate_orders (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  affiliate_id uuid not null references affiliates(id) on delete restrict,
  attribution_type text not null check (attribution_type in ('link', 'coupon', 'manual')),
  coupon_code text,
  visit_id uuid references affiliate_visits(id) on delete set null,
  order_total numeric(12, 2) not null default 0,
  product_total numeric(12, 2) not null default 0,
  discount_total numeric(12, 2) not null default 0,
  shipping_total numeric(12, 2) not null default 0,
  tax_total numeric(12, 2) not null default 0,
  commissionable_amount numeric(12, 2) not null default 0,
  currency text not null default 'EUR',
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

create table if not exists affiliate_commissions (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete restrict,
  order_id text not null,
  order_item_ids text[],
  level integer not null default 1 check (level in (1, 2)),
  rate_type text not null default 'percent' check (rate_type in ('percent')),
  rate_value numeric(8, 2) not null,
  commissionable_amount numeric(12, 2) not null,
  commission_amount numeric(12, 2) not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled', 'paid')),
  reason text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  cancelled_at timestamptz,
  paid_at timestamptz,
  payout_id uuid
);

create table if not exists affiliate_payouts (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete restrict,
  amount numeric(12, 2) not null,
  currency text not null default 'EUR',
  status text not null default 'queued' check (status in ('unpaid', 'queued', 'paid', 'failed')),
  payout_method text,
  payout_reference text,
  period_start date,
  period_end date,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'affiliate_commissions_payout_fk'
  ) then
    alter table affiliate_commissions
      add constraint affiliate_commissions_payout_fk
      foreign key (payout_id) references affiliate_payouts(id) on delete set null;
  end if;
end $$;

create table if not exists affiliate_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null,
  file_url text not null,
  thumbnail_url text,
  status text not null default 'active' check (status in ('active', 'draft', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists affiliate_settings (
  key text primary key,
  value jsonb not null
);

insert into affiliate_settings (key, value) values
  ('default_commission_rate', '10'),
  ('default_coupon_discount', '5'),
  ('cookie_duration_days', '30'),
  ('minimum_payout', '25'),
  ('approval_period_days', '30'),
  ('level_2_enabled', 'false'),
  ('level_2_rate', '2.5')
on conflict (key) do nothing;

create index if not exists affiliate_visits_affiliate_created_idx on affiliate_visits(affiliate_id, created_at desc);
create index if not exists affiliate_commissions_affiliate_status_idx on affiliate_commissions(affiliate_id, status);
create index if not exists affiliate_orders_affiliate_created_idx on affiliate_orders(affiliate_id, created_at desc);
