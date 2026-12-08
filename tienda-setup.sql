-- ALX Racing Parts: pedidos, reseñas (ejecutar una vez en Supabase > SQL Editor)
create or replace function public.es_admin() returns boolean language sql stable as
$$ select lower(coalesce(auth.jwt()->>'email','')) = lower('fynex.investment@gmail.com') $$;

create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null,
  user_id uuid references auth.users(id) on delete set null,
  nombre text not null check (char_length(nombre) between 2 and 120),
  telefono text not null check (char_length(telefono) between 7 and 30),
  correo text check (correo is null or char_length(correo) <= 160),
  entrega text not null default 'tienda',
  direccion text check (direccion is null or char_length(direccion) <= 400),
  pago text not null default 'transferencia',
  pago_ref text,
  items jsonb not null default '[]'::jsonb,
  total numeric(12,2),
  nota text check (nota is null or char_length(nota) <= 1000),
  estado text not null default 'nuevo',
  creado timestamptz not null default now()
);
alter table public.pedidos enable row level security;
create policy "crear pedido" on public.pedidos for insert to anon, authenticated
  with check (estado = 'nuevo' and (user_id is null or user_id = auth.uid()) and jsonb_array_length(items) between 1 and 60);
create policy "ver mis pedidos" on public.pedidos for select to authenticated
  using (user_id = auth.uid() or public.es_admin());
create policy "admin pedidos" on public.pedidos for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "admin borra pedidos" on public.pedidos for delete to authenticated using (public.es_admin());
grant insert on public.pedidos to anon, authenticated;
grant select, update, delete on public.pedidos to authenticated;

create table if not exists public.resenas (
  id uuid primary key default gen_random_uuid(),
  producto text not null check (char_length(producto) <= 200),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 2 and 60),
  estrellas int not null check (estrellas between 1 and 5),
  texto text not null check (char_length(texto) between 3 and 800),
  aprobado boolean not null default false,
  creado timestamptz not null default now()
);
alter table public.resenas enable row level security;
create policy "ver resenas" on public.resenas for select
  using (aprobado or user_id = auth.uid() or public.es_admin());
create policy "escribir resena" on public.resenas for insert to authenticated
  with check (user_id = auth.uid() and aprobado = false);
create policy "admin resenas" on public.resenas for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "borrar resena" on public.resenas for delete to authenticated using (user_id = auth.uid() or public.es_admin());
grant select on public.resenas to anon, authenticated;
grant insert, update, delete on public.resenas to authenticated;
