-- J Rock's backend: first tables.
-- Emails are always stored lowercased. Passwords are scrypt hashes, never plain text.

create table admins (
  id integer generated always as identity primary key,
  email text not null unique,
  name text not null default '',
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table admin_sessions (
  token_hash text primary key,
  admin_id integer not null references admins(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table customers (
  id integer generated always as identity primary key,
  email text not null unique,
  name text not null,
  phone text not null default '',
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table customer_sessions (
  token_hash text primary key,
  customer_id integer not null references customers(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table password_resets (
  token_hash text primary key,
  kind text not null check (kind in ('admin', 'customer')),
  subject_id integer not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);

create table inquiries (
  id integer generated always as identity primary key,
  ref text not null unique,
  customer_id integer references customers(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null default '',
  piece_type text not null,
  budget text not null default '',
  timeline text not null default '',
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'in_progress', 'completed', 'archived')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index inquiries_created_idx on inquiries (created_at desc);
create index inquiries_email_idx on inquiries (email);
create index inquiries_status_idx on inquiries (status);
create index inquiries_customer_idx on inquiries (customer_id);

create table inquiry_images (
  id integer generated always as identity primary key,
  inquiry_id integer not null references inquiries(id) on delete cascade,
  content_type text not null,
  size_bytes integer not null,
  data bytea not null,
  created_at timestamptz not null default now()
);
create index inquiry_images_inquiry_idx on inquiry_images (inquiry_id);

create table popups (
  id integer generated always as identity primary key,
  name text not null,
  kind text not null check (kind in ('signup', 'announcement')),
  enabled boolean not null default false,
  eyebrow text not null default '',
  title text not null,
  body text not null default '',
  button_label text not null default '',
  button_href text not null default '',
  success_message text not null default '',
  pages text not null default 'all' check (pages in ('all', 'home')),
  delay_seconds integer not null default 5,
  frequency_days integer not null default 7,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table subscribers (
  id integer generated always as identity primary key,
  email text not null unique,
  popup_id integer references popups(id) on delete set null,
  created_at timestamptz not null default now()
);

create table rate_limits (
  key_hash text not null,
  window_start timestamptz not null,
  count integer not null default 1,
  primary key (key_hash, window_start)
);
