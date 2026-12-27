-- ==========================================================
--  الطوفان سوشيال — جداول قاعدة البيانات وصلاحياتها
-- ==========================================================
--  شغّل الملف ده مرة واحدة في Supabase:
--    المشروع الجديد → SQL Editor → New query → الصق الكل → Run
--
--  ملاحظة مهمة: الملف ده متكتبش ومتجرّبش على قاعدة بيانات حقيقية لسه
--  (مفيش مشروع Supabase متوصّل وقت بناء الموقع). أول ما تحط بيانات
--  المشروع في supabase.js، شغّله وشوف لو ظهر أي خطأ.
--
--  الأمان هنا مش في الجافاسكريبت: كل جدول عليه RLS،
--  والكتابة مسموحة للأدمن بس، والقاعدة نفسها هي اللي بترفض.
-- ==========================================================


-- ---------- 1) الجداول ----------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer'
    check (role in ('customer', 'staff', 'admin', 'owner')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null default 0 check (price >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  price numeric(10, 2) not null default 0,
  customer_name text not null,
  customer_phone text,
  note text,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'paid', 'delivered', 'canceled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists products_sort_idx on public.products (sort_order, created_at);


-- ---------- 2) مين الأدمن؟ ----------

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('owner', 'admin')
  );
$$;


-- ---------- 3) بروفايل تلقائي لكل حساب جديد ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();


-- ---------- 4) تشغيل RLS ----------

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders   enable row level security;


-- ---------- 5) صلاحيات profiles ----------
-- كل واحد بيشوف بروفايله، والأدمن بيشوف الكل.
-- ومحدش يقدر يغيّر دوره بنفسه (العمود role مش قابل للتعديل من المتصفح).

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own"
on public.profiles for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own"
on public.profiles for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- منع رفع الصلاحية: الأعمدة المسموح تعديلها من المتصفح هي دي بس
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;


-- ---------- 6) صلاحيات products ----------
-- القراءة للكل (الباقات ظاهرة في الموقع)، والكتابة للأدمن بس.

drop policy if exists "products: read" on public.products;
create policy "products: read"
on public.products for select
to anon, authenticated
using (active or public.is_admin());

drop policy if exists "products: admin insert" on public.products;
create policy "products: admin insert"
on public.products for insert
to authenticated
with check (public.is_admin());

drop policy if exists "products: admin update" on public.products;
create policy "products: admin update"
on public.products for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "products: admin delete" on public.products;
create policy "products: admin delete"
on public.products for delete
to authenticated
using (public.is_admin());


-- ---------- 7) صلاحيات orders ----------
-- الطلب بيوصل من الموقع على واتساب دلوقتي، والجدول ده للتوسع بعدين.
-- القراءة والتعديل للأدمن بس.

drop policy if exists "orders: read admin" on public.orders;
create policy "orders: read admin"
on public.orders for select
to authenticated
using (public.is_admin() or user_id = auth.uid());

drop policy if exists "orders: insert" on public.orders;
create policy "orders: insert"
on public.orders for insert
to anon, authenticated
with check (true);

drop policy if exists "orders: update admin" on public.orders;
create policy "orders: update admin"
on public.orders for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "orders: delete admin" on public.orders;
create policy "orders: delete admin"
on public.orders for delete
to authenticated
using (public.is_admin());


-- ---------- 8) الباقات الأساسية ----------
-- بتتضاف بس لو الجدول فاضي، عشان متتكررش لو شغّلت الملف تاني.

insert into public.products (name, description, price, sort_order)
select v.name, v.description, v.price, v.sort_order
from (values
  ('لوجو', 'من 250 لـ 300 جنيه', 250, 1),
  ('بوستر', '150 جنيه', 150, 2),
  ('إعلان ممول', '1000 جنيه لمدة 3 أيام', 1000, 3),
  ('إدارة سوشيال ميديا — أسبوع', 'تبدأ من 1500 جنيه في الأسبوع', 1500, 4),
  ('إدارة سوشيال ميديا — شهر', '4500 جنيه في الشهر', 4500, 5),
  ('هوية بصرية كاملة', 'من 990 لـ 3500 جنيه', 990, 6),
  ('فيديو ذكاء اصطناعي', 'من 90 جنيه للفيديو', 90, 7),
  ('عرض 3 فيديوهات ذكاء اصطناعي', '3 فيديوهات بـ 230 جنيه', 230, 8),
  ('موقع إلكتروني', '4500 جنيه + الاستضافة', 4500, 9),
  ('متجر إلكتروني', '6500 جنيه + الاستضافة', 6500, 10),
  ('بوت تليجرام', '1500 جنيه + الاستضافة', 1500, 11),
  ('تطبيق موبايل', 'من 3900 جنيه', 3900, 12),
  ('استضافة + دومين', 'تبدأ من 1800 جنيه', 1800, 13)
) as v(name, description, price, sort_order)
where not exists (select 1 from public.products);


-- ---------- 9) خطوة أخيرة بعد التشغيل ----------
-- عشان حسابك يبقى مالك اللوحة، سجّل حساب من الموقع الأول،
-- وبعدها شغّل السطر ده (ببريدك):
--
--   update public.profiles set role = 'owner'
--   where id = (select id from auth.users where email = 'YOUR_EMAIL_HERE');
--
-- وبعد كده افتح admin.html وسجّل دخول.
