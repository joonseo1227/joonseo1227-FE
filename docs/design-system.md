# Design System

## Direction

The site should feel minimal, calm, precise, and personal.

Use Carbon Design System as the baseline reference for foundational UI behavior:

- role-based color tokens.
- restrained neutral surfaces.
- clear hierarchy through typography and spacing.
- rectangular, zero-radius controls.
- strong focus states.
- accessible interactive states.
- productive UI patterns for archives, lists, navigation, tags, and admin.

This project does not need to visually impersonate IBM. Carbon is the grammar, not the brand.

## Carbon Reference

Use Carbon's light and dark themes as the starting point:

```txt
Light page feel: Gray 10 / White light theme relationship
Dark page feel: Gray 90 / Gray 80-like layer relationship
Primary action: Carbon Blue 60
Neutral structure: Gray family
Focus: Carbon Blue 60
```

Local CSS tokens should map to Carbon-like roles:

```txt
--cds-background
--cds-background-hover
--cds-background-active
--cds-layer
--cds-layer-hover
--cds-text-primary
--cds-text-secondary
--cds-text-helper
--cds-border-subtle
--cds-border-strong
--cds-border-interactive
--cds-icon-primary
--cds-icon-secondary
--cds-interactive
--cds-interactive-hover
--cds-button-primary
--cds-button-primary-hover
--cds-button-primary-active
--cds-button-secondary
--cds-button-secondary-hover
--cds-button-secondary-active
--cds-link
--cds-focus
--cds-code-surface
```

Do not choose colors directly because they look good in one component. Add or reuse a role token first.

Theme behavior:

```txt
Default = system preference
User choices = System / Light / Dark
Persistence = localStorage
```

## Typography

Default font:

```txt
Pretendard Variable
```

Use Pretendard for all non-code text:

- body text.
- headings.
- navigation.
- buttons.
- tags.
- captions.
- metadata.
- form labels.

Use a monospace stack only for code:

```txt
SFMono-Regular, SF Mono, Consolas, Liberation Mono, Menlo, monospace
```

Code font is allowed only inside:

- inline code.
- code blocks.
- technical data previews.
- future admin editor code/MDX views.

Typography should stay quiet and legible:

- no negative letter spacing.
- no viewport-width-based font sizing.
- prefer Carbon-like productive sizes for lists, cards, admin, and navigation.
- use expressive sizes only for true page heroes and article titles.

## Color

Default public pages should support calm light and dark themes:

```txt
Light background: Gray 10-like
Light layer: White
Dark background: Gray 90-like
Dark layer: Gray 80-like
Interactive/focus: Blue 60-like
```

Color should be sparse. Avoid building a one-note palette around blue, purple, beige, brown, or slate.

Blue is primarily for:

- focus.
- text links where useful.
- selected/active states.
- rare primary actions.

Most public content should be carried by typography, spacing, image content, and layout rather than saturated color.

## Shape

Carbon-style components are mostly rectangular and direct.

Rules:

- default radius: `0`.
- cards, tiles, buttons, code blocks, and media frames should keep square corners.
- tags are the exception and should use Carbon-like pill geometry.
- avoid nested cards.
- page sections should be unframed layouts or full-width bands, not stacked decorative cards.

## Spacing And Layout

Use an 8px-based rhythm.

Preferred spacing steps:

```txt
4, 8, 12, 16, 24, 32, 48, 64, 80, 96
```

Layout should feel editorial but not magazine-like:

- archives should be scannable.
- detail pages should prioritize reading.
- admin pages should be dense, predictable, and task-focused.
- keep line lengths controlled on prose-heavy pages.

## Components

### Navigation

Global navigation should remain route-based:

```txt
Profile
Blog
Works
```

The global header should follow Carbon UI shell header behavior, adapted for a personal site:

- full-width shell at the top of the viewport.
- `48px` header height.
- product/name area on the left, using compact `14px` type.
- primary route links immediately after the name on desktop.
- utility actions aligned on the right with no visual gaps and no default separators between action buttons.
- header action selected/open states use Carbon's `$layer` background without adding separators between action buttons.
- theme selection should live behind a single `48px` icon action, then open a compact menu for `System`, `Light`, and
  `Dark`.
- when the preference is `System`, the trigger icon should show the resolved system theme with the same Sun/Moon icons
  used by explicit `Light` and `Dark`.
- the theme menu should follow Carbon Menu specs: `160px` minimum width, `288px` maximum width, `40px` medium option
  height, `$layer` background, `$layer-hover` hover state, `0 2px 6px rgb(0 0 0 / 20%)` container shadow, and
  left-aligned single-select checkmark spacing.
- selected route shown by an interactive bottom border.
- hover and active states use background role tokens.
- narrow screens collapse route links behind a menu button rather than wrapping.

The current site does not need a permanent side nav. The mobile menu is only the collapsed version of the top-level
route links.

Reference:

- [Carbon UI shell header usage](https://carbondesignsystem.com/components/UI-shell-header/usage/)
- [Carbon UI shell header style](https://carbondesignsystem.com/components/UI-shell-header/style/)
- [Carbon Menu usage](https://carbondesignsystem.com/components/menu/usage/)
- [Carbon Menu style](https://carbondesignsystem.com/components/menu/style/)

### Buttons And Links

Buttons should follow Carbon-like hierarchy:

```txt
Primary   = principal CTA, strong fill, rare
Secondary = paired negative action such as Cancel or Back
Tertiary  = lower-emphasis outline action, independent or paired
Ghost     = least-pronounced action, transparent/link-colored
Danger    = reserved for destructive admin actions
```

Use icons in tool buttons when a familiar symbol exists.

Use Carbon Icons React for shell and utility iconography. Avoid hand-drawn inline SVGs for standard actions such as
menu, close, theme, and selected states.

Links should be visually clear without overdecorating the whole page. Hover and focus states must be obvious.

### Tags

Tags are navigation and classification, not decoration.

Rules:

- use compact labels.
- keep tag pills visually quiet.
- use Carbon-like tag shape: `24px` height, `24px` radius, and `8px` horizontal padding.
- active tag pages should show a selected state.
- Blog and Works tag URLs remain section-specific.

```txt
/blog/tags/[slug]
/works/tags/[slug]
```

### Cards And Lists

Use cards only for repeated items or genuinely framed tools.

Blog archives use quiet list items. Works archives use quiet tile grids.

Rules:

- use thin borders.
- avoid shadows.
- keep radius at `0`.
- Blog list items stay text-led on desktop, and may place covers first on mobile for scanning.
- Works tiles stay media-first.
- Profile does not become tile-heavy; it stays structured and CV-like.

### Prose And MDX

The MDX renderer should inherit this system:

- Pretendard for text.
- monospace only for code.
- restrained headings.
- clear but subtle blockquotes.
- images with stable dimensions and minimal framing.
- tables styled like structured lists.
- code blocks are the one place where a darker or more technical surface is acceptable.

## Home Hero

The home hero is the only section allowed to feel more visually expressive.

It may use:

- larger type.
- richer composition.
- a canvas/WebGL system visual when it has a non-blocking fallback.
- subtle contrast between layer and background.

It must still obey the system:

- use the same tokens.
- keep Pretendard.
- keep focus and link behavior consistent.
- avoid decorative gradient orbs and generic bokeh.
- avoid a disconnected marketing-page look.
- do not use a visual treatment that cannot be extended into the rest of the site.
- keep canvas/WebGL enhancement optional: empty assets, unavailable WebGL, and reduced-motion users must still get the
  hero copy and global header immediately.
- keep pointer and scroll response subtle enough that the hero reads as a system surface, not a game or splash screen.

The desired feeling is:

```txt
quiet system, expressive first impression
```

## Implementation Notes

Current first-pass implementation:

- `pretendard` package is installed.
- `app/layout.tsx` imports Pretendard Variable.
- `app/globals.css` defines light/dark Carbon-like CSS role tokens.
- `app/layout.tsx` no longer depends on Google-hosted Geist fonts.
- `app/layout.tsx` includes the theme initialization script and theme toggle.
- Public archives use quiet local tiles instead of the earlier data-check UI.
- Home uses a first-pass WebGL hero visual backed by published Work/Post cover assets, with immediate fallback behavior
  for reduced motion, missing assets, and unavailable WebGL.

Near-term implementation work:

1. Continue replacing one-off page styling with local primitives.
2. Tighten MDX prose rendering and allowed component policy.
3. Add final static Profile content and the PDF CV file.
4. Extend the same local design language into future Admin screens.
