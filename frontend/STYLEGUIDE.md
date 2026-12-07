# Style guide

Minimal on purpose: what a new page needs so that it looks like the others. The values live in `src/assets/style/includes/_vars.scss`; this file says how to use them.

## Look

Dark and sober: navy-blue background, warm cream text, amber for everything you can click. No light theme.

## Colours

| Variable            | Value     | Use                                           |
| ------------------- | --------- | --------------------------------------------- |
| `$body-bg`          | `#001229` | page background, dropdowns, tooltips          |
| `$block-bg`         | `#001b3d` | header, footer, content blocks (`.app-block`) |
| `$grey`             | `#233144` | borders, table separators, disabled fields    |
| `$body-color`       | `#ffeac2` | all text, titles included                     |
| `$link-color`       | `#cc8800` | links, buttons, hovered option                |
| `$link-color-hover` | `#ffa90a` | hover / selected state of the above           |
| `$danger-color`     | `#b32727` | errors, invalid fields (`.danger`)            |
| `$success-color`    | `#41bb2a` | success messages (`.success`)                 |
| `$warning-color`    | `#cc8800` | warnings (`.warning`)                         |

- Use a variable, never a hex value: the palette changes in one place only. In a component, `@use '@/assets/style/includes/vars' as *;` at the top of `<style lang="scss">` (component styles don't see the globals).
- Add a colour only for a new role, as a variable with its role in a comment.
- Exception: data colours (language colours in `stores/search/types.ts`, chart series in `composables/admin/`) identify data, not UI, and stay where they are.

## Typography

- Font: `Avenir, Helvetica, Arial, sans-serif`, base size `0.95rem`.
- `h1` (site title only) `1.5rem`, `h2` (page or block title) `1.2rem`, `h3` (section) `1.1rem`; no margins by default, space them with utilities.
- Paragraphs in `.app-block` are justified.

## Spacing and shapes

- Spacing scale (utilities `m-*`, `p-*`, `mx-*`, `mt-*`…, also per breakpoint like `mb-md-0`): `1` = 0.25rem, `2` = 0.5rem, `3` = 1rem, `4` = 1.5rem, `5` = 3rem. Prefer these to custom margins.
- Border radius `0.375rem` (buttons, tooltips), borders `1px`.
- Transitions `350ms ease-in-out` (links, buttons), `200ms` for table rows.

## Components

- **Link**: plain `<a>` or `<router-link>`, amber with an underline growing from the centre on hover; `.no-deco` removes the underline, `.link` gives the look to a non-link element.
- **Button**: `.btn`, amber background, dark text.
- **Block**: `.app-block` = a framed content area on `$block-bg`.
- **Forms**: Bootstrap `.form-control`, `.form-select`, `.input-group`, `.is-invalid` for errors.
- **Icons**: Font Awesome via `<font-awesome icon="…" />`; register a new icon in `src/utils/fontAwesome.ts`.
- **Layout**: Bootstrap grid only (`container`, `row`, `col-*`); the rest of Bootstrap is not loaded (see `app.scss`).

## New page

Start from this skeleton (same as `AboutPage.vue`): a centred block, 9/12 wide from `md`.

```vue
<template>
  <div class="container">
    <div class="row">
      <div class="p-3 app-block col-md-9 mx-auto mb-2">
        <h2>Title</h2>
        <p>Content…</p>
      </div>
    </div>
  </div>
</template>
```
