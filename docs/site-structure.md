# Site Structure

## Purpose

This document defines the public site structure: routes, page roles, navigation, and content relationships.

For canonical vocabulary, see [Vocabulary](../.ai/vocabulary.md). For database details,
see [Content Schema Plan](../.ai/archive/content-schema-plan.md).

## Routes

```txt
/          Home / curated index
/profile   Profile + web CV
/blog      Blog archive
/blog/[slug]
/blog/tags/[slug]
/works     Works archive
/works/[slug]
/works/tags/[slug]
```

## Global Navigation

```txt
Profile
Blog
Works
```

All global nav items point to page routes. Section anchors can still exist inside pages, especially inside `/profile`,
but they should not be mixed into the global nav.

## Page Roles

```txt
Home    = identity, selected works, recent posts, current focus
Profile = static CV-like background, experience, education, skills, certifications, CV download
Blog    = thinking, notes, retrospectives, technical writing
Works   = output, proof, case studies
Footer  = copyright + contact links
```

## Home

Home is a curated first impression.

It can be more expressive than Profile. Specific interaction patterns should be decided later with the design system.

Sections:

```txt
Hero
주요 Works
최근 Posts
Footer Copyright + Links
```

Home should not duplicate `/profile`. It should preview the person and point to the most useful next pages.

## Profile

Profile is the detailed personal/professional page.

It should be static, ordered, and CV-like.

Sections:

```txt
Profile Overview
Experience
Education
Skills
Certifications
CV Download
Contact Links
```

Local section anchors are appropriate inside this page:

```txt
/profile#experience
/profile#education
/profile#skills
/profile#cv
```

## Blog

Use:

```txt
Blog  -> Post  -> Tags
```

Routes:

```txt
/blog
/blog/[slug]
/blog/tags/[slug]
```

Use tags instead of categories.

## Works

Use:

```txt
Works -> Work -> Tags
```

Routes:

```txt
/works
/works/[slug]
/works/tags/[slug]
```

Works use the same shared tag vocabulary as Blog. Technologies, domains, formats, and themes are all represented as
tags.

Example work tags:

```txt
WebGL
Three.js
Real-time
Mobility
V2X
Dashboard
Frontend
Supabase
```

## Tags

Use one shared tag table conceptually:

```txt
tags
post_tags
work_tags
```

Expose section-specific tag pages first:

```txt
/blog/tags/[slug]
/works/tags/[slug]
```

## URL Principle

Use public section names in URLs:

```txt
/blog/[slug]
/works/[slug]
```

Use internal UUIDs for stable database references and public slugs only for URLs.
