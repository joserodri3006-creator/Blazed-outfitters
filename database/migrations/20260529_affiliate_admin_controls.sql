-- Admin controls for parent assignment and individual commission rates.

alter table affiliates
  add column if not exists commission_rate numeric(8, 2),
  add column if not exists level_2_commission_rate numeric(8, 2);

create index if not exists affiliates_referred_by_idx
  on affiliates(referred_by_affiliate_id);
