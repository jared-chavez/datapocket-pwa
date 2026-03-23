-- Ejecutar en Supabase → SQL Editor (proyecto nuevo o limpio).
-- Luego: Authentication → Providers → Email → desactivar "Confirm email" para pruebas rápidas, o dejar activado y usar el enlace del correo.

-- Perfiles (rol por usuario)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Catálogo remoto (admin CRUD; lectura pública de filas publicadas)
create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  source_url text not null,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists catalog_items_published_idx on public.catalog_items (published, sort_order);

alter table public.catalog_items enable row level security;

create policy "catalog_select_public_or_admin"
  on public.catalog_items for select
  using (
    published = true
    or (
      auth.uid() is not null
      and exists (
        select 1
        from public.profiles p
        where p.id = auth.uid()
          and p.role = 'admin'
      )
    )
  );

create policy "catalog_insert_admin"
  on public.catalog_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "catalog_update_admin"
  on public.catalog_items for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "catalog_delete_admin"
  on public.catalog_items for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Nuevo usuario → perfil con rol user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Datos iniciales (coinciden con data/catalog.json)
insert into public.catalog_items (slug, title, description, source_url, published, sort_order)
values
  (
    'iris',
    'Iris (Plotly)',
    'Clásico multivariado: largo y ancho de sépalos/pétalos por especie.',
    'https://raw.githubusercontent.com/plotly/datasets/master/iris.csv',
    true,
    1
  ),
  (
    'us-agencies',
    'Agencias federales EE.UU. (2011)',
    'Dataset liviano: agencia, subagencia y montos.',
    'https://raw.githubusercontent.com/plotly/datasets/master/2011_us_agencies.csv',
    true,
    2
  ),
  (
    'local-wine',
    'Wine quality (muestra local)',
    'Archivo pequeño servido desde esta app (útil sin red una vez cacheado).',
    '/samples/wine-sample.csv',
    true,
    3
  )
on conflict (slug) do nothing;

-- Tras crear tu cuenta: otorgar admin (sustituye el correo)
-- update public.profiles set role = 'admin' where email = 'tu@email.com';
