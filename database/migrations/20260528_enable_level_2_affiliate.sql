-- Activate second-level affiliate commissions.
-- Level 1 remains 10%; level 2 adds 2.5% for the referrer affiliate.

insert into affiliate_settings (key, value)
values
  ('level_2_enabled', 'true'::jsonb),
  ('level_2_rate', '2.5'::jsonb)
on conflict (key) do update set value = excluded.value;
