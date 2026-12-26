+++
title = "03 · Configuration"
date = 2026-09-02
weight = 3
description = "Every zola.toml option, with copy-ready snippets."
+++

Site configuration lives in the root `zola.toml`. The sections below cover the type, values, and defaults; the repository's `zola.toml` contains the full working example. Add `theme = "elysia"` only when using the theme as a Git submodule.

## Base and build

```toml
base_url = "https://example.com"
author = "Elysia"
title = "My Blog"
description = "Posts and notes"
default_language = "en"
generate_feeds = true
feed_filenames = ["atom.xml"]
theme = "elysia"  # only when installed as themes/elysia
```

- `base_url` must be the production URL; it affects links, feeds, sitemap, and canonical URLs.
- `author` is the fallback for the license notice and the resume footer.
- `generate_feeds` / `feed_filenames` control feed output.

## Taxonomies

```toml
taxonomies = [
  {name = "categories", feed = true},
  {name = "tags", feed = true},
]
```

- `categories` / `tags` must be written under `[taxonomies]` in posts, otherwise counts remain zero.
- `feed` controls feed generation. Category and tag pages filter by `main_sections` and render all matching pages at once; the theme templates do not paginate them.

## Slugify

```toml
[slugify]
paths = "on"
taxonomies = "off"
anchors = "on"
```

- `taxonomies = "off"` keeps non-ASCII names (e.g., Chinese) unchanged. Keep it `off` for Chinese sites.

## Markdown

```toml
[markdown]
render_emoji = true
github_alerts = true
bottom_footnotes = true

[markdown.highlighting]
light_theme = "ayu-light"
dark_theme = "ayu-dark"
style = "class"
```

- `render_emoji` enables `:smile:` shortcuts.
- `github_alerts` enables `> [!NOTE]` / `> [!TIP]` / `> [!WARNING]`.
- `bottom_footnotes` collects footnotes at the bottom.
- `highlighting`: `style` must be `"class"`; dual `light_theme` / `dark_theme` generate `giallo-light.css` / `giallo-dark.css` at build time, enabled on demand by the site theme toggle. A single `theme` leaves dark-mode highlighting unstyled.

## Extra — identity and footer

```toml
[extra]
main_sections = ["blog"]   # top-level directories counted as the main stream
avatar = "/avatar.jpg"
avatar_alt = "Site avatar"
site_motto = "Notes, sharing, and reading"

[extra.language_names]
zh = "中文"
en = "English"

[extra.assets]
version = "20261210"

[extra.footer]
text = "© 2026 My Blog"
icp = ""
police = ""
moe = ""
```

- `main_sections`: top-level content directories counted as the main stream, default `["blog"]`. The home, archive, categories, tags, heatmap and previous/next queries only include pages under these directories; the Wiki root, `resume` and other utility pages are still built, just kept out of the blog stream. A new main-stream directory needs `transparent = true` in its `_index.md` so its pages reach the parent listing. Use Zola's native `hidden = true` when a page must leave lists, the sitemap and feeds entirely (it remains reachable by direct URL).
- `avatar` / `avatar_alt`: site avatar path (under `static/`) and its alt text.
- `site_motto`: tagline next to the brand.
- `language_names`: display names for the language switcher, keyed by Zola language code; a missing entry falls back to the code itself.
- `assets.version`: cache-busting version appended as `?v=` to theme CSS / JS; bump it after editing static assets.
- `footer.text` supports Markdown and raw HTML; empty text hides the footer line.
- `footer.icp` / `footer.police` / `footer.moe` are ICP, public security, and Moe ICP entries rendered as entered; leave a field empty to hide it (e.g. `moe = "萌 ICP 备案 2026xxxx 号"`).

## Navigation and translations

Navigation lives in `[[extra.nav]]`. Top-level items may nest `children`; an item without `url` acts as a group only (a dropdown in the top bar, a collapsible group in the sidebar and mobile drawer). Menu labels support `name` / `name_key` dual mode (orthogonal to the `[extra.features].i18n` switch; both work either way):

```toml
# Mode 1: plain label, zero translations maintenance
[[extra.nav]]
name = "Blog"
url = "/"
icon = "✍️"

# Mode 2: translated via translations (recommended for multilingual sites)
[[extra.nav]]
name_key = "menu_wiki"
url = "/docs/"
icon = "📚"
is_wiki = true

# Group only: no url, just children
[[extra.nav]]
name_key = "menu_more"
icon = "⋯"
children = [
  { name_key = "menu_heatmap", url = "/heatmap/", icon = "🔥" },
  { name_key = "menu_resume", url = "/resume/", icon = "📄" },
]

[translations]
menu_wiki = "Wiki"
menu_more = "More"
menu_heatmap = "Heatmap"
menu_resume = "Resume"

[languages.zh.translations]
menu_wiki = "Wiki"
menu_more = "更多"
menu_heatmap = "热力图"
menu_resume = "简历"
```

- `name` only: rendered as-is; `name_key` only: rendered via `trans(key=item.name_key, lang=cur_lang)` and must exist in `[translations]` and every `[languages.<code>.translations]`; when both are set, `name` wins.
- `url` stays language-agnostic (e.g., `/docs/`); the template prefixes it by `cur_lang`. `http(s)`, `mailto:`, `tel:` and `#` links pass through untouched.
- `children` supports one nested level, with the same `name` / `name_key` / `url` / `icon` fields; children can also set `is_wiki = true`. A parent is highlighted and expanded automatically when a child matches the current page.
- Layout, palette, font and language live in the Settings panel (sliders icon). The language switcher renders only when `[extra.features].i18n = true` (default) **and** `config.languages` is configured. Single-language users can set `i18n = false`, use `name` everywhere, and drop `[languages.zh]` plus `*.zh.md`.

### Wiki root

The Wiki root is marked by `is_wiki = true` on a site-path navigation item — either a top-level item or an entry in `children`. The URL and content directory can be anything as long as the nav `url` points to the content directory (the example above uses `/docs/` with `content/docs/`).

- The Wiki root `_index.md` uses `template = "wiki/grid.html"` and `page_template = "wiki/page.html"`; the page renders a project card grid containing the root's direct subdirectories (projects) and direct pages.
- Direct subdirectories with a title automatically become projects: each project's `_index.md` uses `template = "wiki/doc.html"` and `page_template = "wiki/page.html"`. Projects appear automatically in both the root card grid and the project switcher; do not list them manually under `children`.
- The Wiki root itself keeps the regular sidebar navigation and shows the project cards. On any project page and its descendants, the sidebar switches to the dedicated Wiki navigation: a back-to-root button and project switcher at the top (clicking either the project title or the arrow opens the dropdown listing every project plus the "All knowledge" entry), followed by the project tree generated from the content directory.
- In the project tree, titled subsections render as collapsible groups (only the branch containing the current page is expanded), untitled intermediate directories are flattened into their parent; item numbers are generated in order by CSS, leading handwritten ordinals such as `01 · ` are stripped from page titles, and the tree shows no post counts.
- A breadcrumb trail appears above the title on project homepages and Wiki article pages (`Wiki root › project › group › current page or section`), derived from the content path.
- The right-side table of contents still works on Wiki pages: project homepages (`wiki/doc.html`) show it by default and can opt out with `[extra] toc = false`; article pages show it by default and can opt out per page with `extra.toc = false`; the global `toc` switch controls every page.

## Social links

```toml
[[extra.socials]]
name = "GitHub"
url = "https://github.com/yourname"
icon = "github"

[[extra.socials]]
name = "RSS"
url = "/atom.xml"
icon = "rss"
```

- Built-in SVG icons: `github` / `rss` / `mail`; other values are rendered as Emoji or text.

## Inject and style

```toml
[extra.inject]
head = [
  { rel = "stylesheet", href = "https://cdn.jsdelivr.net/npm/lxgw-wenkai-screen-web/style.css" },
  { rel = "stylesheet", href = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap" },
]

[extra.style]
# Default navigation layout: "side" (sidebar) or "top" (sticky top bar)
layout = "side"
default_palette = "default" # default | lime | orange | violet | custom
font_base_size = "16px"
font_body_size = "16px"
font_code_size = "14px"
font_body_family = ["LXGW WenKai Screen", "Inter", "system-ui", "sans-serif"]
font_code_family = ["JetBrains Mono", "ui-monospace", "monospace"]
fonts = [
  { id = "wenkai", name = "WenKai", body_family = "LXGW WenKai Screen", code_family = "JetBrains Mono" },
  { id = "sans", name = "Sans", body_family = "Inter" },
  { id = "serif", name = "Serif", body_family = "Noto Serif SC" },
]
```

- `inject.head` loads web fonts or custom CSS.
- `layout` is the default navigation layout, `side` (sidebar) or `top` (top bar). Visitors can override it from the settings panel, so the config only decides the first paint; both layouts are always rendered and `html[data-layout]` picks which one is visible.
- `default_palette` is the first-paint default; toggles persist to `localStorage`.
- `fonts` powers the font picker; the first entry is the default. `id` is the persisted key, `name` the label, `body_family` / `code_family` are single font names (strings, not arrays), and `code_family` is optional; omitted or empty values inherit `font_body_family` / `font_code_family`. The choice persists to `localStorage`. Configure it to show the Font dropdown in Settings.
- `font_body_family` / `font_code_family` are global fallback stacks (arrays). `font_base_size` is the site-wide base size (all UI text except body/code/resume scales with it), `font_body_size` drives article body text on all screens, `font_code_size` drives code blocks. The resume page uses a fixed print layout and follows none of these. Giscus/Artalk comments render in external iframes and ignore `font_base_size` (Waline follows it).

Palettes:

| Value | Light `--accent` | Dark |
| --- | --- | --- |
| `default` | `#18181b` | `#fafafa` |
| `lime` | `#5a7f2a` | `#8ab64a` |
| `orange` | `#ea580c` | `#fb923c` |
| `violet` | `#7c3aed` | `#a78bfa` |
| `custom` | visitor-selected (default `#0ea5e9`) | same |

`custom` appears as a rainbow swatch in the Settings panel: clicking it opens the system colour picker with live preview, and the choice persists to `localStorage`. The inline first-paint script applies it before the stylesheet to avoid a flash, and selecting a preset removes the custom overrides.

## Feature switches

```toml
[extra.features]
year_progress = true
toc = true
code_line_numbers = true
show_reading_time = true
i18n = true
# expiry / license / math sections below live in the same table
expiry_enable = true
expiry_days = 90
license_enable = true
katex_enable = true
lightbox_enable = true
```

- `year_progress`: sidebar year progress bar.
- `toc`: master switch for the right-side table of contents (`##` and deeper). Article pages show it by default and can opt out with `extra.toc = false`; Wiki document sections (`wiki/doc.html`) show it by default; other sections must opt in with `[extra] toc = true` in their `_index.md`.
- `code_line_numbers`: code line numbers.
- `i18n`: language switcher master switch, default `true`; `false` hides the language switcher in the Settings panel (menu `name` / `name_key` dual mode is unaffected).
- `expiry_enable` / `expiry_days`: article expiry banner switch and threshold (per-page `extra.expiry_enable` overrides; copy below).
- `license_enable`: article license notice switch.
- `katex_enable`: `$...$` / `$$...$$` math switch.
- `lightbox_enable`: click-to-zoom switch for article images, default `true`; `false` keeps plain links.

## Search

```toml
[extra.search]
enable = true              # master switch; false disables the search box and page
provider = "pagefind"      # pagefind (default, local index) | algolia | none
hits_per_page = 8          # search overlay result count
placeholder = "search_placeholder"   # translation key for the input placeholder
pagefind_path = "pagefind/"         # Pagefind bundle output dir (relative to site root)

[extra.search.algolia]
app_id = "YOUR_APP_ID"
api_key = "YOUR_SEARCH_ONLY_KEY"
index_name = "YOUR_INDEX"
show_powered_by = true
```

- `pagefind`: no API key needed; run `pagefind_extended --site public` after each build to generate the index (download the matching `pagefind_extended` package from [Pagefind Releases](https://github.com/Pagefind/pagefind/releases); CI downloads it automatically). `pagefind_path` controls the bundle output dir. The search page embeds Pagefind's own UI; the search buttons in the header and sidebar, `/` and `Ctrl/⌘ K` all open the global search overlay.
> [!warning]
> Sites with Chinese content must use `pagefind_extended` instead of the regular `pagefind` binary: the regular build has no Chinese segmentation and Chinese queries will largely return nothing.
- `algolia`: uses `[extra.search.algolia]` (`app_id + api_key + index_name` required, search-only key), plus pushing content to the index (manual or crawler on `sitemap.xml`).
- `placeholder` is a key in `[translations]` (e.g. the default `search_placeholder`), rendered in the current language; a custom key must be defined in every language's translations (same rule as menu `name_key`), otherwise the build fails.
- `search/_index.md` is the standalone search page; `/` or `Ctrl/⌘ K` opens the search overlay, and `?q=` deep-links the search page.
- Indexing is allowlist-based: only blog and Wiki pages (`blog/page.html`, `wiki/page.html`, `wiki/doc.html`) are indexed; list pages (home/sections/categories/tags/archive/friends/resume/search/404) and encrypted bodies are excluded automatically. New templates must add a `data-pagefind-body` marker to searchable regions, or the page will be silently skipped.
- Heading-level jumps are supported: the main result links straight to the best-matching section `#` anchor (with that section's excerpt).

## API services

External integrations live in per-service subtables; add `[extra.api.xxx]` for new services:

```toml
[extra.api.sitemap]
enable = false
api = "https://melodious-lily-64ecd1.netlify.app/.netlify/functions/index?url={href}"
```

- `sitemap`: metadata enhancement for `link` cards. On page visit the card `href` is requested (`{href}` is replaced with `encodeURIComponent(href)`, 10s timeout); on success the returned `title` / `desc` / `icon` overwrite the card (API first), on failure/timeout the user-written content is kept (pure CSR, no build-time fetch, no SEO).
- `enable = false` or a missing table emits no requests and skips `static/js/sitemap.js`.

## Comments

Comments are configured under `[extra.comments]`: `enable` is the master switch and `provider` selects the service:

```toml
[extra.comments]
enable = true
provider = "giscus"  # giscus | artalk | waline | none
comment_title = "Leave a comment"
```

- `enable = false` disables site-wide; per-page overrides (page config beats global): `extra.comment_enable = false` disables / `true` forces it on.
- `provider` selects the comment service (`giscus` / `artalk` / `waline` / `none`) and is never inferred from configured server URLs; `none` renders no comment section.

### Giscus

```toml
[extra.comments.giscus]
repo = "user/repo"
repo_id = ""
category = "General"
category_id = ""
mapping = "pathname"
strict = "0"
reactions_enabled = "1"
emit_metadata = "0"
input_position = "top"
theme = "preferred_color_scheme"
lang = "zh-CN"
```

All official Giscus fields.

### Artalk

```toml
[extra.comments.artalk]
server = "https://artalk.example.com"
site = ""
placeholder = ""
no_comment = ""
page_key = ""
gravatar_mirror = ""
avatar_mirror = ""
```

### Waline

```toml
[extra.comments.waline]
serverURL = "https://waline.example.com"
lang = "zh-CN"
dark = "auto"
emoji = ["https://unpkg.com/@waline/emojis@1.1.0/bilibili"]
meta = ["nick", "mail", "link"]
requiredMeta = ["nick", "mail"]
login = "false"
placeholder = ""
```

Comment behavior lives in `static/js/comment.js`, loaded on demand only on article pages with comments (theme changes reach it via the `elysia:theme-change` event).

## Article expiry

```toml
[extra.features]
expiry_enable = true
expiry_days = 90

[translations]
article_expiry = "This article was last updated on {date} ({diff} days ago, over the {days}-day threshold). The content may be outdated, please verify the information."

[languages.zh.translations]
article_expiry = "本文最后更新于 {date}，距今已有 {diff} 天（超过 {days} 天未更新），内容可能已过时，请注意甄别。"
```

- `expiry_days` is the threshold. Copy supports `{date}` (last-updated date), `{diff}` (actual days elapsed), `{days}` (threshold) placeholders.
- Per-page overrides (page config beats global): `extra.expiry_enable = false` disables / `true` forces it on; `extra.expiry_days` overrides the threshold; `extra.expiry_text` overrides the copy.

## KaTeX

```toml
[extra.features]
katex_enable = true
# katex_css_url = "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css"
# katex_js_url = "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"
# katex_auto_render_url = "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"
```

Enables `$E=mc^2$` and `$$...$$`. Optional URLs allow self-hosted CDN.

## Languages

```toml
default_language = "en"

[translations]
menu_blog = "Blog"
menu_wiki = "Wiki"
menu_archive = "Archive"
menu_categories = "Categories"
menu_tags = "Tags"
menu_heatmap = "Heatmap"
menu_resume = "Resume"
menu_friends = "Friends"
menu_links = "Tools"
toc_title = "On this page"
article_expiry = "This article was last updated on {date} ({diff} days ago, over the {days}-day threshold). The content may be outdated, please verify the information."

[languages.zh]
title = "Elysia"
description = "A modern minimalist Zola theme"
generate_feeds = true
taxonomies = [{name = "categories", feed = true}, {name = "tags", feed = true}]

[languages.zh.translations]
menu_blog = "博客"
menu_wiki = "Wiki"
menu_archive = "归档"
menu_categories = "分类"
menu_tags = "标签"
menu_heatmap = "热力图"
menu_resume = "简历"
menu_friends = "友链"
menu_links = "工具集"
toc_title = "目录"
article_expiry = "本文最后更新于 {date}，距今已有 {diff} 天（超过 {days} 天未更新），内容可能已过时，请注意甄别。"
```

- URLs are prefixed by `cur_lang != default_language` (e.g., `/zh/docs/`).
- Custom sections (`archive` / `heatmap` / `friends` / `links` / `search` / `resume`) need an `_index.<lang>.md` or `resume.<lang>.md` per language, otherwise 404.
- To opt out of i18n: set `[extra.features].i18n = false`, use plain `name` for all menus, and drop extra `[languages.*]` sections plus `*.<lang>.md` files; keep `[translations]` (default-language strings) for search/TOC/expiry/license.

## First-line indent

First-line indent is configured **per article only**; there is no global switch. Enable it in the article front matter:

```toml
+++
title = "Preface to the Pavilion of Prince Teng"
[extra]
indent_enable = true
indent_size = 2      # unit is em; write the number only; defaults to 2
+++
```

For YAML front matter, use:

```yaml
extra:
  indent_enable: true
  indent_size: 2
```

- `indent_enable`: per-page switch for first-line indent, off by default.
- `indent_size`: indent amount in `em`; write the number only (`2` means roughly two CJK characters); defaults to `2`.
- Works on both blog posts and Wiki article pages; section `_index.md` intro content is not affected.
- Only top-level body paragraphs are indented. Blockquotes, lists, code blocks, tables, callouts and footnotes are not indented; image-only paragraphs are also skipped.
- This is CSS-only and does not affect list summaries or RSS.

## Front Matter quick reference

```toml
+++
title = "Example"
date = 2026-03-03
updated = 2026-03-10
weight = 1
description = "Summary"
[taxonomies]
categories = ["Tech"]
tags = ["zola"]
[extra]
sticky = true          # pinned
encrypted = true
password = "blog"      # password alias matching a key in encrypt.toml [passwords]; never the real password
password_hint = "hint"
expiry_enable = false   # per-page switch, beats the global one
expiry_days = 60
expiry_text = "Custom {date} {diff} {days}"
comment_enable = false   # per-page switch, beats the global one
license_enable = false   # per-page switch, beats the global one
indent_enable = true     # per-page first-line indent
indent_size = 2          # unit is em; write the number only; defaults to 2
+++
```

- `categories` / `tags` must be under `[taxonomies]` and quoted.
- Layout comes from file location, the `_index.md` `template` / `page_template`, and the navigation marker (`content/blog/` is blog; the Wiki root is the nav target marked with `is_wiki = true`, and project `_index.md` files use `wiki/doc.html`). Do not set `extra.style`.
- `weight` orders pages inside a Wiki project when its `sort_by = "weight"`; blog order uses `date`.
- `password` is an alias, see chapter 04 for the encryption flow.
