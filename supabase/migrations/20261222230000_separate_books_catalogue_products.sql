create table if not exists public.books_catalogue_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text,
  subcategory text,
  price numeric(12,2) not null default 0,
  sale_price numeric(12,2),
  stock integer not null default 0,
  minimum_order_quantity integer not null default 1,
  is_active boolean not null default true,
  is_preorder boolean not null default false,
  image_url text,
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint books_catalogue_products_moq_check check (minimum_order_quantity >= 1),
  constraint books_catalogue_products_stock_check check (stock >= 0)
);

insert into public.books_catalogue_products (
  id, name, description, category, subcategory, price, sale_price, stock,
  minimum_order_quantity, is_active, is_preorder, image_url, image_urls,
  created_at, updated_at
)
select
  id, name, description, category, subcategory, price, sale_price, stock,
  coalesce(nullif(minimum_order_quantity, 0), 1), is_active, is_preorder,
  image_url, coalesce(image_urls, '{}'), created_at, updated_at
from public.products
on conflict (id) do nothing;

alter table public.books_catalogue_products enable row level security;

create index if not exists books_catalogue_products_active_idx
  on public.books_catalogue_products(is_active, category, name);

create index if not exists books_catalogue_products_updated_idx
  on public.books_catalogue_products(updated_at desc);
