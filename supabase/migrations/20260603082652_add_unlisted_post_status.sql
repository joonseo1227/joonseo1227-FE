alter table public.posts
drop
constraint posts_status_valid;

alter table public.posts
    add constraint posts_status_valid
        check (status in ('draft', 'published', 'unlisted', 'archived'));

alter table public.posts
drop
constraint posts_published_at_required;

alter table public.posts
    add constraint posts_published_at_required
        check (
            status not in ('published', 'unlisted')
                or published_at is not null
            );

drop
policy "Public can read published posts" on public.posts;

create
policy "Public can read visible posts"
on public.posts
for
select
    to anon
    using (status in ('published', 'unlisted'));

drop
policy "Public can read tags used by published content" on public.tags;

create
policy "Public can read tags used by visible content"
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
    and posts.status in ('published', 'unlisted')
    )
    or exists (
    select 1
    from public.work_tags
    join public.works on works.id = work_tags.work_id
    where work_tags.tag_id = tags.id
    and works.status = 'published'
    )
    );

drop
policy "Public can read tags for published posts" on public.post_tags;

create
policy "Public can read tags for visible posts"
on public.post_tags
for
select
    to anon
    using (
    exists (
    select 1
    from public.posts
    where posts.id = post_tags.post_id
    and posts.status in ('published', 'unlisted')
    )
    );
