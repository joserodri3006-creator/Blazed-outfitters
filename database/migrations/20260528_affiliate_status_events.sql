-- Sends affiliate status changes made directly in Supabase through an outbox.
-- Apply after 20260528_affiliate_system.sql.

create table if not exists affiliate_email_events (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references affiliates(id) on delete cascade,
  event_type text not null check (event_type in ('affiliate_approved', 'affiliate_rejected')),
  note text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'sent', 'failed')),
  attempts integer not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists affiliate_email_events_status_created_idx
  on affiliate_email_events(status, created_at);

create unique index if not exists affiliate_assets_title_category_unique_idx
  on affiliate_assets(title, category);

create or replace function enqueue_affiliate_status_email()
returns trigger
language plpgsql
as $$
begin
  if current_setting('app.skip_affiliate_status_event', true) = 'true' then
    return new;
  end if;

  if old.status is distinct from new.status and new.status in ('active', 'rejected') then
    insert into affiliate_email_events (affiliate_id, event_type, note)
    values (
      new.id,
      case when new.status = 'active' then 'affiliate_approved' else 'affiliate_rejected' end,
      null
    );
  end if;

  return new;
end;
$$;

drop trigger if exists affiliates_status_email_event on affiliates;
create trigger affiliates_status_email_event
after update of status on affiliates
for each row
execute function enqueue_affiliate_status_email();

insert into affiliate_assets (title, description, category, file_url, thumbnail_url, status)
values
  (
    'Brand Story Caption',
    'Caption-Vorlage: Cannabis Culture Streetwear aus Frankfurt. Modern, ohne Klischees, mit Haltung.',
    'Captions',
    'https://www.blazedoutfitters.com/',
    'https://www.blazedoutfitters.com/',
    'active'
  ),
  (
    'Style over Stereotypes',
    'Messaging-Asset fuer Posts und Stories ueber die Blazed Haltung.',
    'Captions',
    'https://www.blazedoutfitters.com/story',
    'https://www.blazedoutfitters.com/story',
    'active'
  ),
  (
    'Spring 2026 Hero Look',
    'Hero-Bild fuer Story-Shares und Linkposts.',
    'Lifestyle',
    '/photos/hero.jpg',
    '/photos/hero.jpg',
    'active'
  ),
  (
    'Editorial Portrait',
    'Editorial-Bild fuer Creator-Posts und Feed-Teaser.',
    'Lifestyle',
    '/photos/editorial.jpg',
    '/photos/editorial.jpg',
    'active'
  ),
  (
    'Lookbook Grid',
    'Lookbook-Referenz fuer Outfit-Inspirationen.',
    'Lifestyle',
    '/lookbook',
    '/photos/lb1.jpg',
    'active'
  ),
  (
    'Shop the Drop Link',
    'Direkter Shop-Link fuer Bios, Stories und Link-Sticker.',
    'Banners',
    '/shop',
    '/photos/thumb1.jpg',
    'active'
  )
on conflict do nothing;
