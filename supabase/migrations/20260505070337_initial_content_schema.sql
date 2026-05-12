-- Initial Supabase schema for the rebuilt joonseo1227 site.
-- This is a squashed baseline for a clean Supabase project.

create
extension if not exists "pgcrypto";

create schema if not exists private;

create table public.posts
(
    id               uuid primary key     default gen_random_uuid(),
    slug             text        not null unique,
    title            text        not null,
    excerpt          text        not null,
    content          text        not null,
    cover_image_path text,
    status           text        not null default 'draft',
    published_at     timestamptz,
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),
    constraint posts_slug_not_empty check (length(btrim(slug)) > 0),
    constraint posts_title_not_empty check (length(btrim(title)) > 0),
    constraint posts_excerpt_not_empty check (length(btrim(excerpt)) > 0),
    constraint posts_content_not_empty check (length(btrim(content)) > 0),
    constraint posts_status_valid check (status in ('draft', 'published', 'archived')),
    constraint posts_published_at_required check (
        status <> 'published'
            or published_at is not null
        )
);

create table public.works
(
    id               uuid primary key     default gen_random_uuid(),
    slug             text        not null unique,
    title            text        not null,
    summary          text        not null,
    role             text,
    cover_image_path text,
    status           text        not null default 'draft',
    started_at       date,
    ended_at         date,
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),
    constraint works_slug_not_empty check (length(btrim(slug)) > 0),
    constraint works_title_not_empty check (length(btrim(title)) > 0),
    constraint works_summary_not_empty check (length(btrim(summary)) > 0),
    constraint works_role_not_empty check (role is null or length(btrim(role)) > 0),
    constraint works_status_valid check (status in ('draft', 'published', 'archived')),
    constraint works_date_order check (
        started_at is null
            or ended_at is null
            or started_at <= ended_at
        )
);

create table public.tags
(
    id   uuid primary key default gen_random_uuid(),
    name text not null unique,
    slug text not null unique,
    constraint tags_name_not_empty check (length(btrim(name)) > 0),
    constraint tags_slug_not_empty check (length(btrim(slug)) > 0)
);

create table public.admin_users
(
    user_id    uuid primary key references auth.users (id) on delete cascade,
    created_at timestamptz not null default now()
);

create table public.post_tags
(
    post_id uuid not null references public.posts (id) on delete cascade,
    tag_id  uuid not null references public.tags (id) on delete cascade,
    primary key (post_id, tag_id)
);

create table public.work_tags
(
    work_id uuid not null references public.works (id) on delete cascade,
    tag_id  uuid not null references public.tags (id) on delete cascade,
    primary key (work_id, tag_id)
);

create table public.home_featured_works
(
    id            uuid primary key default gen_random_uuid(),
    work_id       uuid    not null unique references public.works (id) on delete cascade,
    display_order integer not null,
    constraint home_featured_works_display_order_positive check (display_order > 0),
    constraint home_featured_works_display_order_unique
        unique (display_order) deferrable initially deferred
);

create table public.work_sections
(
    id            uuid primary key     default gen_random_uuid(),
    work_id       uuid        not null references public.works (id) on delete cascade,
    display_order integer     not null,
    title         text,
    body          text        not null,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now(),
    constraint work_sections_display_order_positive check (display_order > 0),
    constraint work_sections_title_not_empty check (title is null or length(btrim(title)) > 0),
    constraint work_sections_body_not_empty check (length(btrim(body)) > 0),
    constraint work_sections_work_id_display_order_unique
        unique (work_id, display_order) deferrable initially deferred
);

create table public.work_links
(
    id            uuid primary key     default gen_random_uuid(),
    work_id       uuid        not null references public.works (id) on delete cascade,
    display_order integer     not null,
    label         text        not null,
    url           text        not null,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now(),
    constraint work_links_display_order_positive check (display_order > 0),
    constraint work_links_label_not_empty check (length(btrim(label)) > 0),
    constraint work_links_url_not_empty check (length(btrim(url)) > 0),
    constraint work_links_work_id_display_order_unique
        unique (work_id, display_order) deferrable initially deferred,
    constraint work_links_work_id_url_unique unique (work_id, url)
);

create table public.work_gallery_images
(
    id            uuid primary key     default gen_random_uuid(),
    work_id       uuid        not null references public.works (id) on delete cascade,
    display_order integer     not null,
    image_path    text        not null,
    alt_text      text        not null,
    caption       text,
    width         integer     not null,
    height        integer     not null,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now(),
    constraint work_gallery_images_display_order_positive check (display_order > 0),
    constraint work_gallery_images_image_path_not_empty check (length(btrim(image_path)) > 0),
    constraint work_gallery_images_alt_text_not_empty check (length(btrim(alt_text)) > 0),
    constraint work_gallery_images_caption_not_empty check (caption is null or length(btrim(caption)) > 0),
    constraint work_gallery_images_width_positive check (width > 0),
    constraint work_gallery_images_height_positive check (height > 0),
    constraint work_gallery_images_work_id_display_order_unique
        unique (work_id, display_order) deferrable initially deferred,
    constraint work_gallery_images_work_id_image_path_unique unique (work_id, image_path)
);

create index posts_status_published_at_idx
    on public.posts (status, published_at desc);

create index works_status_started_at_idx
    on public.works (status, started_at desc);

create index post_tags_tag_id_idx
    on public.post_tags (tag_id);

create index work_tags_tag_id_idx
    on public.work_tags (tag_id);

create index work_sections_work_id_display_order_idx
    on public.work_sections (work_id, display_order);

create index work_links_work_id_display_order_idx
    on public.work_links (work_id, display_order);

create index work_gallery_images_work_id_display_order_idx
    on public.work_gallery_images (work_id, display_order);

create
or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
select exists (select 1
               from public.admin_users
               where admin_users.user_id = auth.uid());
$$;

revoke all on schema private from public;
revoke all on function private.is_admin() from public;
grant
usage
on
schema
private to authenticated;
grant execute on function private.is_admin
() to authenticated;

create
or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at
= pg_catalog.now();
return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger posts_set_updated_at
    before update
    on public.posts
    for each row
    execute function public.set_updated_at();

create trigger works_set_updated_at
    before update
    on public.works
    for each row
    execute function public.set_updated_at();

create trigger work_sections_set_updated_at
    before update
    on public.work_sections
    for each row
    execute function public.set_updated_at();

create trigger work_links_set_updated_at
    before update
    on public.work_links
    for each row
    execute function public.set_updated_at();

create trigger work_gallery_images_set_updated_at
    before update
    on public.work_gallery_images
    for each row
    execute function public.set_updated_at();

alter table public.posts enable row level security;
alter table public.works enable row level security;
alter table public.tags enable row level security;
alter table public.admin_users enable row level security;
alter table public.post_tags enable row level security;
alter table public.work_tags enable row level security;
alter table public.home_featured_works enable row level security;
alter table public.work_sections enable row level security;
alter table public.work_links enable row level security;
alter table public.work_gallery_images enable row level security;

revoke all on table
    public.posts,
    public.works,
    public.tags,
    public.admin_users,
    public.post_tags,
    public.work_tags,
    public.home_featured_works,
    public.work_sections,
    public.work_links,
    public.work_gallery_images
    from anon, authenticated;

grant
usage
on
schema
public to anon, authenticated;

grant
select
on table
    public.posts,
    public.works,
    public.tags,
    public.post_tags,
    public.work_tags,
    public.home_featured_works,
    public.work_sections,
    public.work_links,
    public.work_gallery_images
    to anon, authenticated;

grant select on table public.admin_users to authenticated;

grant
insert,
update,
delete
on table
    public.posts,
    public.works,
    public.tags,
    public.post_tags,
    public.work_tags,
    public.home_featured_works,
    public.work_sections,
    public.work_links,
    public.work_gallery_images
    to authenticated;

grant
all
privileges
on
table
public
.
posts
,
    public.works,
    public.tags,
    public.admin_users,
    public.post_tags,
    public.work_tags,
    public.home_featured_works,
    public.work_sections,
    public.work_links,
    public.work_gallery_images
to service_role;

create
policy "Public can read published posts"
on public.posts
for
select
    to anon
    using (status = 'published');

create
policy "Public can read published works"
on public.works
for
select
    to anon
    using (status = 'published');

create
policy "Public can read tags used by published content"
on public.tags
for
select
    to anon
    using (
    exists (
    select 1
    from public.post_tags
    join public.posts on posts.id = post_tags.post_id
    where post_tags.tag_id = tags.id
    and posts.status = 'published'
    )
    or exists (
    select 1
    from public.work_tags
    join public.works on works.id = work_tags.work_id
    where work_tags.tag_id = tags.id
    and works.status = 'published'
    )
    );

create
policy "Public can read tags for published posts"
on public.post_tags
for
select
    to anon
    using (
    exists (
    select 1
    from public.posts
    where posts.id = post_tags.post_id
    and posts.status = 'published'
    )
    );

create
policy "Public can read tags for published works"
on public.work_tags
for
select
    to anon
    using (
    exists (
    select 1
    from public.works
    where works.id = work_tags.work_id
    and works.status = 'published'
    )
    );

create
policy "Public can read featured published works"
on public.home_featured_works
for
select
    to anon
    using (
    exists (
    select 1
    from public.works
    where works.id = home_featured_works.work_id
    and works.status = 'published'
    )
    );

create
policy "Public can read sections for published works"
on public.work_sections
for
select
    to anon
    using (
    exists (
    select 1
    from public.works
    where works.id = work_sections.work_id
    and works.status = 'published'
    )
    );

create
policy "Public can read links for published works"
on public.work_links
for
select
    to anon
    using (
    exists (
    select 1
    from public.works
    where works.id = work_links.work_id
    and works.status = 'published'
    )
    );

create
policy "Public can read gallery images for published works"
on public.work_gallery_images
for
select
    to anon
    using (
    exists (
    select 1
    from public.works
    where works.id = work_gallery_images.work_id
    and works.status = 'published'
    )
    );

create
policy "Admins can read admin users"
on public.admin_users
for
select
    to authenticated
    using (private.is_admin());

create
policy "Admins can manage posts"
on public.posts
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage works"
on public.works
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage tags"
on public.tags
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage post tags"
on public.post_tags
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage work tags"
on public.work_tags
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage featured works"
on public.home_featured_works
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage work sections"
on public.work_sections
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage work links"
on public.work_links
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

create
policy "Admins can manage work gallery images"
on public.work_gallery_images
for all
to authenticated
using (private.is_admin())
with check (private.is_admin());

insert into storage.buckets (id,
                             name,
                             public,
                             file_size_limit,
                             allowed_mime_types)
values ('images',
        'images',
        true,
        10485760,
        array[
            'image/webp',
        'image/png',
        'image/jpeg',
        'image/gif'
            ]) on conflict (id) do
update
    set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create
policy "Admins can read images"
on storage.objects
for
select
    to authenticated
    using (
    bucket_id = 'images'
    and private.is_admin()
    );

create
policy "Admins can upload content images"
on storage.objects
for insert
to authenticated
with check (
    bucket_id = 'images'
    and private.is_admin()
    and (
        name like 'blog/%'
        or name like 'works/%'
    )
);

create
policy "Admins can update content images"
on storage.objects
for
update
    to authenticated
    using (
    bucket_id = 'images'
    and private.is_admin()
    )
with check (
    bucket_id = 'images'
    and private.is_admin()
    and (
    name like 'blog/%'
    or name like 'works/%'
    )
    );

create
policy "Admins can delete images"
on storage.objects
for delete
to authenticated
using (
    bucket_id = 'images'
    and private.is_admin()
);
