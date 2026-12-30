-- Umstellung auf einmalige Festpreise mit optionalem, zeitlich begrenztem Support.
-- Vorhandene Anfragen, Angebote, Projekte und Rechnungen bleiben unverändert. Alte Schlüssel bleiben deshalb zulässig.

create sequence customer_seq start 1001;
create sequence project_seq start 1;
create sequence offer_seq start 1;
create sequence support_seq start 1;

alter table customers
  add column number text unique, add column website text, add column address text not null default '',
  add column industry text, add column notes text not null default '', add column archived_at timestamptz;
update customers c set number = 'KD-' || n.v from (select id, nextval('customer_seq') v from (select id from customers order by created_at) s) n where n.id = c.id;
alter table customers alter column number set default 'KD-' || nextval('customer_seq'), alter column number set not null;

alter table inquiries drop constraint inquiries_offer_key_check;
alter table inquiries add constraint inquiries_offer_key_check check (offer_key in ('seo','onepager','business','premium','individuell','unsicher','bestand','neubau','betreuung'));
alter table inquiries add column plan jsonb, add column marketing_ok boolean not null default false;

alter table offers drop constraint offers_offer_key_check;
alter table offers add constraint offers_offer_key_check check (offer_key in ('seo','onepager','business','premium','individuell','bestand','neubau','betreuung'));
alter table offers
  add column project_id uuid references projects(id),
  add column items jsonb not null default '[]',
  add column discount_cents integer not null default 0 check (discount_cents >= 0),
  add column discount_reason text not null default '',
  add column support_months integer check (support_months between 1 and 12),
  add column support_month_cents integer check (support_month_cents >= 0),
  add column rejected_at timestamptz,
  add constraint offers_support_pair check ((support_months is null) = (support_month_cents is null));

create or replace function offers_frozen() returns trigger language plpgsql as $$
begin
  if old.status <> 'entwurf' and (
    new.price_cents, new.regular_cents, new.billing, new.price_kind, new.promo_key, new.promo_months, new.scope, new.title, new.offer_key, new.customer_id, new.tax_note, new.valid_until,
    new.items, new.discount_cents, new.discount_reason, new.support_months, new.support_month_cents
  ) is distinct from (
    old.price_cents, old.regular_cents, old.billing, old.price_kind, old.promo_key, old.promo_months, old.scope, old.title, old.offer_key, old.customer_id, old.tax_note, old.valid_until,
    old.items, old.discount_cents, old.discount_reason, old.support_months, old.support_month_cents
  ) then
    raise exception 'Preis und Umfang eines versendeten Angebots sind unveränderlich';
  end if;
  return new;
end $$;

alter table projects
  add column number text unique, add column inquiry_id uuid references inquiries(id) on delete set null,
  add column status text not null default 'neue_anfrage' check (status in ('neue_anfrage','in_pruefung','angebot_erstellt','angebot_versendet','angenommen','materialien_fehlen','in_bearbeitung','kundenfreigabe','korrekturphase','abgeschlossen','abgelehnt','archiviert')),
  add column summary text not null default '', add column preview_url text, add column handed_over_on date, add column corrections_used integer not null default 0, add column archived_at timestamptz;
update projects p set number = 'PR-' || lpad(n.v::text, 4, '0') from (select id, nextval('project_seq') v from (select id from projects order by created_at) s) n where n.id = p.id;
-- Alte Phasen bleiben in der Spalte phase stehen. Der neue Status wird daraus abgeleitet.
update projects p set inquiry_id = (select inquiry_id from offers o where o.id = p.offer_id),
  status = case phase when 'start' then 'angenommen' when 'abnahme' then 'kundenfreigabe' when 'nachbericht' then 'abgeschlossen' when 'abgeschlossen' then 'abgeschlossen' else 'in_bearbeitung' end;
alter table projects alter column number set default 'PR-' || lpad(nextval('project_seq')::text, 4, '0'), alter column number set not null;
update offers o set project_id = p.id from projects p where p.offer_id = o.id;

alter table tasks add column owner text not null default 'fmgr' check (owner in ('fmgr','kunde')), add column code text;
alter table documents add column source text not null default 'fmgr' check (source in ('fmgr','kunde')), add column category text not null default 'dokument' check (category in ('logo','bild','text','dokument','angebot')), add column note text not null default '';
alter table time_entries add column kind text not null default 'aktiv' check (kind in ('aktiv','automatisiert','sonstig'));

create table messages (
  id bigserial primary key,
  project_id uuid not null references projects(id) on delete cascade,
  from_customer boolean not null,
  author text not null,
  kind text not null default 'nachricht' check (kind in ('nachricht','aenderungswunsch','text')),
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table costs (
  id bigserial primary key,
  project_id uuid not null references projects(id) on delete cascade,
  kind text not null check (kind in ('software','fremd','sonstige')),
  cents integer not null check (cents > 0),
  note text not null default '',
  spent_on date not null default current_date
);
-- Tatsächlich eingegangene Zahlungen, von Hand nach Kontoauszug erfasst.
create table payments (
  id bigserial primary key,
  project_id uuid not null references projects(id),
  cents integer not null check (cents > 0),
  note text not null default '',
  received_on date not null default current_date
);

create table support_contracts (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default 'SU-' || lpad(nextval('support_seq')::text, 4, '0'),
  customer_id uuid not null references customers(id),
  project_id uuid references projects(id),
  offer_id uuid unique references offers(id),
  months integer not null check (months between 1 and 12),
  month_cents integer not null check (month_cents >= 0),
  minutes integer not null check (minutes > 0),
  starts_on date not null,
  ends_on date not null,
  status text not null default 'aktiv' check (status in ('aktiv','beendet','storniert')),
  reminded_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_on > starts_on)
);
create table support_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  idempotency_key uuid unique,
  kind text not null check (kind in ('buchung','verlaengerung','aufgabe')),
  customer_id uuid references customers(id),
  project_id uuid references projects(id),
  contract_id uuid references support_contracts(id),
  company text not null default '', contact_name text not null, email text not null, project_hint text not null default '',
  months integer check (months between 1 and 12), quoted_cents integer,
  subject text not null, message text not null default '',
  status text not null default 'neu' check (status in ('neu','in_arbeit','zustimmung','erledigt','abgelehnt')),
  -- Mängel aus dem ursprünglichen Projekt belasten das Supportkontingent nie.
  is_defect boolean not null default false,
  extra_minutes integer check (extra_minutes > 0), extra_cents integer check (extra_cents >= 0), extra_approved_at timestamptz, extra_approved_by text,
  created_at timestamptz not null default now(), closed_at timestamptz
);
create table support_usage (
  id bigserial primary key,
  contract_id uuid not null references support_contracts(id) on delete cascade,
  request_id uuid references support_requests(id) on delete set null,
  minutes integer not null check (minutes between 1 and 600),
  extra boolean not null default false,
  note text not null default '',
  worked_on date not null default current_date
);

-- Pflege im internen Bereich: überschreibt Vorgaben aus dem Code.
create table inhalte (key text primary key, value jsonb not null, updated_at timestamptz not null default now(), updated_by text not null default '');

alter table mail_outbox add column html text, add column template text;

create index on projects (customer_id); create index on projects (status);
create index on offers (project_id);
create index on messages (project_id, created_at);
create index on support_contracts (customer_id); create index on support_contracts (ends_on) where status = 'aktiv';
create index on support_requests (status);
create index on support_usage (contract_id);
create index on payments (received_on);

-- Freiwillige Werbeeinwilligung mit Bestätigung per Link. Ohne Bestätigung gilt sie nicht.
create table consents (
  id uuid primary key default gen_random_uuid(),
  email text not null, purpose text not null check (purpose in ('hinweise')),
  wording text not null, token_hash text not null unique,
  created_at timestamptz not null default now(), confirmed_at timestamptz, revoked_at timestamptz
);
