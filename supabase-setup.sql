-- ALX Racing Parts: configuración de la base de datos en Supabase
-- 1) Reemplaza CORREO_DEL_CLIENTE por el correo real del cliente (en las 5 reglas de abajo).
-- 2) Pega todo en Supabase > SQL Editor y presiona "Run".

create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null default 'capo',
  marca text,
  modelo text,
  descripcion text,
  precio numeric(12,2),
  etiqueta text,
  imagen_url text,
  activo boolean not null default true,
  orden int not null default 0,
  creado timestamptz not null default now()
);

alter table public.productos enable row level security;

-- Cualquiera puede ver los productos visibles; el cliente ve también los ocultos
create policy "ver productos" on public.productos for select
  using (activo or lower(auth.jwt()->>'email') = lower('CORREO_DEL_CLIENTE'));

-- Solo el cliente puede crear, editar y borrar
create policy "cliente administra" on public.productos for all to authenticated
  using (lower(auth.jwt()->>'email') = lower('CORREO_DEL_CLIENTE'))
  with check (lower(auth.jwt()->>'email') = lower('CORREO_DEL_CLIENTE'));

-- Carpeta pública para las fotos
insert into storage.buckets (id, name, public) values ('productos', 'productos', true)
  on conflict (id) do nothing;

create policy "fotos publicas" on storage.objects for select using (bucket_id = 'productos');
create policy "cliente sube fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'productos' and lower(auth.jwt()->>'email') = lower('CORREO_DEL_CLIENTE'));
create policy "cliente cambia fotos" on storage.objects for update to authenticated
  using (bucket_id = 'productos' and lower(auth.jwt()->>'email') = lower('CORREO_DEL_CLIENTE'));
create policy "cliente borra fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'productos' and lower(auth.jwt()->>'email') = lower('CORREO_DEL_CLIENTE'));
