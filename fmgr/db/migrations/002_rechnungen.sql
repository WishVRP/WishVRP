create sequence invoice_seq;
create table invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  offer_id uuid not null references offers(id),
  period text not null default 'einmalig',
  amount_cents integer not null,
  issuer jsonb not null,
  recipient jsonb not null,
  title text not null,
  tax_note text not null,
  service_date text not null,
  due_on date not null,
  status text not null default 'offen' check (status in ('offen','bezahlt','storniert')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
-- Je Angebot und Zeitraum höchstens eine gültige Rechnung
create unique index invoices_once on invoices (offer_id, period) where status <> 'storniert';
