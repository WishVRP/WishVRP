create table customers (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  contact_name text not null,
  email text not null,
  email_norm text not null unique,
  phone text,
  created_at timestamptz not null default now()
);

create table inquiries (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  idempotency_key uuid not null unique,
  offer_key text not null check (offer_key in ('bestand','neubau','betreuung')),
  company text not null,
  contact_name text not null,
  email text not null,
  phone text,
  data jsonb not null,
  findings jsonb,
  status text not null default 'neu' check (status in ('neu','in_pruefung','angebot','angenommen','abgelehnt','erledigt')),
  mail_ok boolean not null default false,
  customer_id uuid references customers(id) on delete set null,
  created_at timestamptz not null default now()
);

create table contact_events (
  id bigserial primary key,
  inquiry_id uuid not null references inquiries(id) on delete cascade,
  kind text not null check (kind in ('notiz','telefonat','mail','status')),
  note text not null,
  author text not null,
  created_at timestamptz not null default now()
);

create table offers (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  inquiry_id uuid references inquiries(id) on delete set null,
  customer_id uuid not null references customers(id),
  offer_key text not null check (offer_key in ('bestand','neubau','betreuung')),
  title text not null,
  scope jsonb not null,
  price_cents integer not null check (price_cents >= 0),
  regular_cents integer not null check (regular_cents >= 0),
  billing text not null check (billing in ('einmalig','monatlich')),
  price_kind text not null check (price_kind in ('regulaer','einfuehrung','individuell')),
  promo_key text,
  promo_months integer,
  tax_note text not null,
  calc jsonb,
  status text not null default 'entwurf' check (status in ('entwurf','gesendet','angenommen','abgelehnt','storniert')),
  valid_until date not null,
  sent_at timestamptz,
  accepted_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now()
);

-- Ab dem Versand sind Preis und Umfang unveränderlich.
create function offers_frozen() returns trigger language plpgsql as $$
begin
  if old.status <> 'entwurf' and (
    new.price_cents, new.regular_cents, new.billing, new.price_kind, new.promo_key, new.promo_months, new.scope, new.title, new.offer_key, new.customer_id, new.tax_note, new.valid_until
  ) is distinct from (
    old.price_cents, old.regular_cents, old.billing, old.price_kind, old.promo_key, old.promo_months, old.scope, old.title, old.offer_key, old.customer_id, old.tax_note, old.valid_until
  ) then
    raise exception 'Preis und Umfang eines versendeten Angebots sind unveränderlich';
  end if;
  return new;
end $$;
create trigger offers_frozen before update on offers for each row execute function offers_frozen();

-- Einführungsaktion: ein Platz je Kunde und Aktion
create table promo_campaigns (key text primary key, max_customers integer not null check (max_customers > 0));
create table promo_redemptions (
  promo_key text not null references promo_campaigns(key),
  customer_id uuid not null references customers(id),
  created_at timestamptz not null default now(),
  primary key (promo_key, customer_id)
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  offer_id uuid unique references offers(id),
  title text not null,
  phase text not null default 'start' check (phase in ('start','messung','planung','umsetzung','abnahme','nachbericht','abgeschlossen','betreuung')),
  progress_note text not null default '',
  created_at timestamptz not null default now()
);
create table tasks (
  id bigserial primary key,
  project_id uuid references projects(id) on delete cascade,
  inquiry_id uuid references inquiries(id) on delete cascade,
  title text not null,
  kind text not null default 'aufgabe' check (kind in ('aufgabe','wiedervorlage')),
  visible boolean not null default false,
  due date,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  check (project_id is not null or inquiry_id is not null)
);
create table changes (
  id bigserial primary key,
  project_id uuid not null references projects(id) on delete cascade,
  changed_on date not null default current_date,
  place text not null,
  before_text text,
  after_text text not null,
  reason text not null
);
create table documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  mime text not null,
  bytes bytea not null check (octet_length(bytes) <= 8000000),
  created_at timestamptz not null default now()
);
create table approvals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  subject text not null,
  details text not null default '',
  status text not null default 'offen' check (status in ('offen','freigegeben','korrektur')),
  comment text,
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create table reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  period text not null,
  done text not null,
  measured text not null,
  uncertain text not null,
  next_steps text not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create table time_entries (
  id bigserial primary key,
  project_id uuid not null references projects(id) on delete cascade,
  minutes integer not null check (minutes between 1 and 1440),
  note text not null default '',
  worked_on date not null default current_date
);

create table invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role text not null check (role in ('admin','kunde')),
  project_id uuid references projects(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  check (role = 'admin' or project_id is not null)
);
create table project_members (
  project_id uuid not null references projects(id) on delete cascade,
  user_id text not null,
  primary key (project_id, user_id)
);

create table mail_outbox (
  id bigserial primary key,
  recipient text not null,
  subject text not null,
  body text not null,
  status text not null check (status in ('testpostfach','gesendet','fehler')),
  error text,
  created_at timestamptz not null default now()
);
create table rate_limits (bucket text not null, slot timestamptz not null, hits integer not null default 1, primary key (bucket, slot));
create table funnel_daily (day date not null, step text not null, hits integer not null default 1, primary key (day, step));
create table settings (key text primary key, value jsonb not null);
insert into settings values ('kapazitaet', '{"stundenProWoche": 30, "zielstundensatz": 60}');

create index on inquiries (created_at desc);
create index on tasks (due) where done_at is null;
create index on offers (customer_id);
