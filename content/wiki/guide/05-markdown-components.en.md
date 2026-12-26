+++
title = "05 · Markdown and Components"
date = 2026-09-02
weight = 5
description = "Front Matter, Markdown, and Elysia components (syntax plus rendered output)."
+++

Examples in this chapter can be copied into posts. Components use the Zola 0.23+ component syntax. Each section shows the syntax first, then the rendered result.


> [!important]
> {% raw %}
> When using Zola, to use `{{ ... }}` or `{% ... %}` in Markdown source files, wrap them with `\{% raw %\}` and `\{% endraw %\}`, otherwise Zola will try to execute them and fail to parse.{% endraw %}

## Article Front Matter

Minimal post:

```toml
+++
title = "My first post"
date = 2026-03-10
description = "A short summary"
+++
```

Common fields for blog posts:

```toml
+++
title = "A post"
date = 2026-03-10
description = "Summary shown in lists"
weight = 1

[taxonomies]
categories = ["Technology"]
tags = ["zola", "blog"]

[extra]
sticky = true
indent_enable = true    # per-page first-line indent
indent_size = 2         # unit is em; write the number only; defaults to 2
+++
```

- `date` controls sorting and display; `updated` records a later update.
- `description` is used for summaries and page metadata; regular posts can also use `<!-- more -->` to generate `page.summary`.
- `weight` orders Wiki chapters.
- `sticky = true` pins a post.
- `indent_enable` / `indent_size`: per-page first-line indent switch and amount (`em`; write the number only).
- Categories and tags belong under `[taxonomies]`.

Encrypted post (`password` is an alias matching a key in `encrypt.toml` `[passwords]`; the real password lives only there and takes effect via post-build encryption, see chapter 04):

```toml
+++
title = "Private post"
[extra]
encrypted = true
password = "blog"
password_hint = "Enter the password"
+++
```

## Basic Markdown

**Syntax:**

```md
# Heading 1
## Heading 2

This paragraph contains **bold**, *italic*, ~~strikethrough~~, `code`, and a [link](https://example.com).

- Unordered item
- Another item

1. Ordered item
2. Another item

> A quotation.

---

| Name | Age | City |
| --- | --- | --- |
| Alice | 24 | Beijing |
| Bob | 30 | Shanghai |
```

**Rendered:**

# Heading 1
## Heading 2

This paragraph contains **bold**, *italic*, ~~strikethrough~~, `code`, and a [link](https://example.com).

- Unordered item
- Another item

1. Ordered item
2. Another item

> A quotation.

---

| Name | Age | City |
| --- | --- | --- |
| Alice | 24 | Beijing |
| Bob | 30 | Shanghai |

Markdown links inside article content automatically receive a link icon; image links are excluded.

## Alerts, footnotes, and formulas

**Syntax (GitHub Alerts):**

```md
> [!NOTE]
> A regular note.

> [!TIP]
> A useful tip.

> [!WARNING]
> A warning.
```

**Rendered:**

> [!NOTE]
> A regular note.

> [!TIP]
> A useful tip.

> [!WARNING]
> A warning.

Alerts use a border-only style with no background (same border as `note`, fixed type title); for tinted boxes with custom titles or colors, use the `note` component below.

**Syntax (footnotes):**

```md
This sentence has a footnote[^source].

[^source]: The footnote text.
```

**Rendered:**

This sentence has a footnote[^source].

[^source]: The footnote text.

**Syntax (KaTeX, requires `[extra.features].katex_enable = true`):**

```md
Inline formula: $E=mc^2$

$$
\int_0^\infty e^{-x}dx = 1
$$
```

**Rendered:**

Inline formula: $E=mc^2$

$$
\int_0^\infty e^{-x}dx = 1
$$

Configuration:

```toml
[extra.features]
katex_enable = true
```

## Code blocks

**Syntax:** language, line numbers, filename, and highlighted lines:

````md
```ts,linenos,name=example.ts,hl_lines=2 3
interface User {
  name: string;
  age: number;
}
```
````

**Rendered:**

```ts,linenos,name=example.ts,hl_lines=2 3
interface User {
  name: string;
  age: number;
}
```

Line numbers are controlled by `extra.features.code_line_numbers`; the copy button is provided automatically by the script.

## Component syntax

Inline component:

```jinja
{% raw %}{{ <component-name parameter="value" /> }}{% endraw %}
```

Block component:

```jinja
{% raw %}{% <component-name parameter="value"> %}{% endraw %}
body
{% raw %}{% </component-name> %}{% endraw %}
```

Parameters normally use double quotes; body supports full Markdown.

### note

**Syntax:**

{% raw %}
```jinja
{% <note title="Note" color="note"> %}
This is a note.
{% </note> %}
{% <note title="Success" color="tip"> %}...{% </note> %}
{% <note title="Custom" color="#e8590c"> %}...{% </note> %}
```
{% endraw %}

Available colors are `note` (default) / `tip` / `important` / `warning` / `caution` (same palette as GitHub Alerts), or any hex color such as `#e8590c` / `#f00`; invalid values fall back to `note`.

| Parameter | Required | Description |
| --- | --- | --- |
| `title` | No | Heading text; no heading bar when omitted |
| `color` | No | `note` (default) / `tip` / `important` / `warning` / `caution` / hex color; invalid values fall back to `note` |
| Body | Yes | Note text, full Markdown supported |

**Rendered:**

{% <note title="Note" color="note"> %}
This is a note with `color="note"` (default).
{% </note> %}

{% <note title="Tip" color="tip"> %}tip{% </note> %}
{% <note title="Important" color="important"> %}important{% </note> %}
{% <note title="Warning" color="warning"> %}warning{% </note> %}
{% <note title="Caution" color="caution"> %}caution{% </note> %}
{% <note title="Custom" color="#e8590c"> %}Any hex color, e.g. `#e8590c`.{% </note> %}

### video

**Syntax:**

{% raw %}
```jinja
{{ <video bilibili="BV1n8Q7B7Ekz" caption="Bilibili video" /> }}
{{ <video youtube="GoxJ4H8Chz8" width="80%" /> }}
{{ <video src="/video/demo.mp4" caption="Local video" /> }}
```
{% endraw %}

Use one of `bilibili`, `youtube`, or `src`. `width` sets the width, `caption` adds a caption, and `autoplay` will autoplay when set to `true`.

| Parameter | Required | Description |
| --- | --- | --- |
| `bilibili` | One of three | Bilibili BV id, e.g. `BV1n8Q7B7Ekz` |
| `youtube` | One of three | YouTube video id |
| `src` | One of three | Direct video URL (local videos go under `static/`) |
| `width` | No | Width, defaults to `100%` |
| `caption` | No | Caption text |
| `autoplay` | No | `true` to autoplay, off by default |

**Rendered:**

{{ <video bilibili="BV1n8Q7B7Ekz" caption="Bilibili video" autoplay="false" /> }}

### audio

**Syntax:**

Local audio:

{% raw %}
```jinja
{{ <audio src="/audio/demo.mp3" caption="Remote audio" autoplay="true" /> }}
```
{% endraw %}

NetEase (`type` supports `single` / `album` / `playlist`):

{% raw %}
```jinja
{{ <audio netease="1852892593" type="single" /> }}
{{ <audio netease="128938811" type="album" /> }}
{{ <audio netease="2246151876" type="playlist" /> }}
```
{% endraw %}

Spotify (`type` supports `single` / `album` / `playlist`, `single` maps to `track`):

{% raw %}
```jinja
{{ <audio spotify="3QQcmb87X6e10gdEXDx1ep" type="single" /> }}
{{ <audio spotify="3mlG9PR20AaeQQGA18PJ18" type="album" /> }}
{{ <audio spotify="6UEIDpoU9CJD0b0jg04kgP" type="playlist" /> }}
```
{% endraw %}

| Parameter | Required | Description |
| --- | --- | --- |
| `src` | One of three | Local/remote direct audio URL |
| `netease` | One of three | NetEase music id |
| `spotify` | One of three | Spotify id |
| `type` | No | `single` (default) / `album` / `playlist`; only applies to NetEase/Spotify (`single` maps to `track` on Spotify) |
| `caption` | No | Caption (shown as the track title in the local player) |
| `autoplay` | No | `true` to autoplay, off by default |

**Rendered (local player):**

{{ <audio src="/audio/demo.wav" caption="Local audio example" autoplay="false" /> }}

**Rendered (NetEase single / album / playlist):**

{{ <audio netease="1852892593" type="single" /> }}

{{ <audio netease="128938811" type="album" /> }}

{{ <audio netease="2246151876" type="playlist" /> }}

**Rendered (Spotify single / album / playlist):**

{{ <audio spotify="3QQcmb87X6e10gdEXDx1ep" type="single" /> }}

{{ <audio spotify="3mlG9PR20AaeQQGA18PJ18" type="album" /> }}

{{ <audio spotify="6UEIDpoU9CJD0b0jg04kgP" type="playlist" /> }}

### image

**Syntax:**

{% raw %}
```jinja
{{ <image src="https://picsum.photos/seed/elysia/800/300" alt="Example image" width="100%" caption="Image caption" /> }}
{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="Example image" position="left" caption="Floated left, text wraps" /> }}
{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="Example image" position="right" caption="Floated right, text wraps" /> }}
```
{% endraw %}

Put image files in the site's `static/` directory.

| Parameter | Required | Description |
| --- | --- | --- |
| `src` | Yes | Image URL; local images under `static/` use a `/`-prefixed path |
| `alt` | No | Alt text; falls back to `caption`, then `src` |
| `width` | No | Applies to the image when `center`, to the whole figure (incl. caption) when `left`/`right` |
| `caption` | No | Image caption |
| `position` | No | `center` (default, centered block) / `left` / `right`; invalid values fall back to `center` |

`position` accepts `center` (default, centered block) / `left` (floated left, text wraps on the right) / `right` (floated right, text wraps on the left); invalid values fall back to `center`. With `left`/`right` and no `width`, the figure is auto-capped at `min(42%, 320px)`; a given `width` (e.g. `30%–50%` or `200px–400px`, avoid `100%`) applies to the whole figure including the caption. On narrow screens (≤640px) floats are disabled and the image stacks centered. Floated images must be placed on their own line and only followed by body paragraphs — avoid placing them right before headings, code blocks, or tables.

**Rendered:**

{{ <image src="https://picsum.photos/seed/elysia/800/300" alt="Example image" width="100%" caption="Image caption" /> }}

**Rendered (floated left, text wraps):**

{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="Example image" position="left" caption="Floated left example" /> }}

This is sample body text demonstrating text wrap. With `position="left"`, the image floats left and paragraphs flow around its right side — handy for profiles or mixed text-image layouts. Without `width` it is auto-capped; on narrow screens it stacks centered for readability.

**Rendered (floated right, text wraps):**

{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="Example image" position="right" caption="Floated right example" /> }}

This is sample body text demonstrating text wrap. With `position="right"`, the image floats right and paragraphs flow around its left side, mirroring `left`. Use `width="300px"` or `width="40%"` to size the whole figure including its caption.

### gallery

Responsive photo wall. All three layouts share one `size` semantic (target image width, px): wider containers fit more columns, narrow ones degrade to a single column without overflow.

**Syntax:** block component, one minimal Markdown image per body line:

{% raw %}
```jinja
{% <gallery style="grid" size="220"> %}
![lake](https://example.com/lake.jpg)
![peak](/photos/peak.png)
{% </gallery> %}
```
{% endraw %}

- Each line must strictly be `![alt](src)`: `alt` may not contain `[` or `]`; titles (`"title"`) and reference-style images are not supported; surrounding whitespace is ignored.
- An `http(s)` `src` is emitted as-is (remote image); anything else is looked up as a project-relative path under `static/`, `content/`, etc., and a `/`-prefixed path gets the `base_url` prefix via `get_url` (e.g. `/photos/peak.png` maps to `static/photos/peak.png`).
- Image lines render in written order; non-image lines are ignored; empty body renders a placeholder.

| Parameter | Required | Description |
| --- | --- | --- |
| body | Yes | One `![alt](src)` per line; `alt` is the alt text |
| `style` | No | `grid` (default, uniform 4:3 crop) / `masonry` (keeps original ratio) / `justified` (equal-height rows, needs JS) |
| `size` | No | Target image width in px, default `240` (clamped 80–800); grid/masonry derive column count from it, justified derives target row height (≈ size×0.75) |
| `gap` | No | Spacing in px, default `5` (clamped 0–48), passed via CSS variable |
| `radius` | No | Corner radius in px, default `10` (clamped 0–32), passed via CSS variable |

Local raster images (`jpg/jpeg/png/webp/avif/gif/bmp`, any case) get build-time 800px thumbnails (`fit`, never upscaled) with real aspect ratios embedded, so no layout shift; remote images and other formats are emitted as-is, ratios are measured at runtime and justified/masonry reflow once after load; a missing local path fails the build.

Click-to-zoom: with `[extra.features] lightbox_enable = true` (default on), every article image (gallery included) opens in a lightbox with prev/next inside its group; `false` keeps plain links.

Known limits: masonry uses CSS Columns (column-major visual order, not strict row order); in narrow containers (≤560px) grid / masonry automatically use two columns (old browsers without container queries fall back to viewport ≤640px); the justified last row keeps fixed height and left-aligns instead of stretching; extreme ratios are clamped to 0.25–4; failed images are hidden and the row repacked; without JS, justified degrades to an equal-height flex fallback.

**Which layout to use:**

- `grid`: many images and a tidy uniform look, e.g. event photos, product shots; everything is cropped to 4:3, so avoid it when images must stay whole.
- `masonry`: mixed heights and orientations, e.g. photography, travel snaps; column count derives from `size`, and it looks best with plenty of images in varied shapes — too few looks sparse.
- `justified`: the classic album look, prettiest with mostly landscape images, e.g. scenery, gatherings; equal height, no cropping, edge-to-edge rows, closest to a traditional photo wall.

**Photo tips:** masonry looks best with photos in the same orientation (mostly portrait or mostly landscape) and ratios converged to one or two stops (e.g. portraits at 3:4, landscapes at 4:3); avoid mixing extreme panoramas, extra-tall strips, and squares. A unified color grade (same filter/scene) helps but is optional.

**Rendered (grid):**

{% <gallery style="grid" size="220"> %}
![eg-grid-1](https://picsum.photos/seed/eg-grid-1/600/400)
![eg-grid-2](https://picsum.photos/seed/eg-grid-2/500/700)
![eg-grid-3](https://picsum.photos/seed/eg-grid-3/700/500)
![eg-grid-4](https://picsum.photos/seed/eg-grid-4/400/400)
![eg-grid-5](https://picsum.photos/seed/eg-grid-5/800/600)
![eg-grid-6](https://picsum.photos/seed/eg-grid-6/450/650)
{% </gallery> %}

**Rendered (masonry):**

{% <gallery style="masonry" size="220"> %}
![eg-mas-1](https://picsum.photos/seed/eg-mas-1/600/800)
![eg-mas-2](https://picsum.photos/seed/eg-mas-2/800/600)
![eg-mas-3](https://picsum.photos/seed/eg-mas-3/450/600)
![eg-mas-4](https://picsum.photos/seed/eg-mas-4/480/640)
![eg-mas-5](https://picsum.photos/seed/eg-mas-5/640/480)
![eg-mas-6](https://picsum.photos/seed/eg-mas-6/540/720)
![eg-mas-7](https://picsum.photos/seed/eg-mas-7/720/540)
![eg-mas-8](https://picsum.photos/seed/eg-mas-8/510/680)
![eg-mas-9](https://picsum.photos/seed/eg-mas-9/570/760)
![eg-mas-10](https://picsum.photos/seed/eg-mas-10/760/570)
![eg-mas-11](https://picsum.photos/seed/eg-mas-11/420/560)
![eg-mas-12](https://picsum.photos/seed/eg-mas-12/660/495)
{% </gallery> %}

**Rendered (justified):**

{% <gallery style="justified" size="240"> %}
![eg-jus-1](https://picsum.photos/seed/eg-jus-1/600/400)
![eg-jus-2](https://picsum.photos/seed/eg-jus-2/500/700)
![eg-jus-3](https://picsum.photos/seed/eg-jus-3/700/500)
![eg-jus-4](https://picsum.photos/seed/eg-jus-4/400/400)
![eg-jus-5](https://picsum.photos/seed/eg-jus-5/800/600)
![eg-jus-6](https://picsum.photos/seed/eg-jus-6/450/650)
![eg-jus-7](https://picsum.photos/seed/eg-jus-7/650/450)
{% </gallery> %}

### link card

**Syntax:**

{% raw %}
```jinja
{{ <link href="https://www.getzola.org/" title="Zola" icon="https://www.getzola.org/icons/apple-touch-icon.png" desc="The official Zola website" /> }}
```
{% endraw %}

| Parameter | Required | Description |
| --- | --- | --- |
| `href` | Yes | Link URL; `/`-prefixed internal paths get `base_url` prepended, `http` links open in a new tab |
| `title` | No | Card title, defaults to `href` |
| `icon` | No | Icon: remote/local image URL, or an emoji/character (image URLs follow the same rules as `href`) |
| `desc` | No | Description text |

With `[extra.api.sitemap]` enabled, card metadata is fetched with the card `href` on page visit; on success the returned title/description/icon overwrite the card (API first), on failure the handwritten values here are kept.

**Rendered:**

{{ <link href="https://www.getzola.org/" title="Zola" icon="https://www.getzola.org/icons/apple-touch-icon.png" desc="The official Zola website" /> }}

### links collection

Prepare `data/links.yaml`:

```yaml
github:
  - title: Zola
    url: https://github.com/getzola/zola
    cover: https://picsum.photos/seed/zola/600/300
    desc: Official Zola repository
```

Cards show only the cover, title, and summary — no URL or icon. `cover` accepts remote URLs and local images (placed under `static/`, e.g. `/images/tool.jpg`, automatically prefixed with `base_url`); the ★ before the title marks a personal pick. When the summary is clamped, hovering reveals the full text.

Component parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `group` | Yes | Top-level group name in `data/links.yaml` |

Data fields (each entry in `data/links.yaml`):

| Field | Required | Description |
| --- | --- | --- |
| `title` | No | Title, falls back to `name`, then `url` |
| `url` | No | Link, falls back to `href`, then `#` |
| `cover` | No | Cover image; `/`-prefixed paths get `base_url` prepended, empty shows a gradient placeholder |
| `desc` | No | Summary, falls back to `description`; clamped to two lines, full text on hover |

**Syntax:**

{% raw %}
```jinja
{{ <links group="github" /> }}
```
{% endraw %}

**Rendered:**

{{ <links group="github" /> }}

### friends

`friends` reads `data/friends.yaml` (only these fields):

```yaml
developer:
  - title: Friend name
    url: https://example.com
    icon: https://example.com/avatar.jpg
    description: One-line intro
    feed: https://example.com/atom.xml
```

- `title` / `url` / `icon`: required (strings). `title` is the display name, `url` the homepage (clicking the card opens it), `icon` the site icon (may be an empty string; falls back to the first letter of the title when empty).
- `description`: optional one-line intro, shown below the name; missing/non-string values are treated as empty.
- `feed`: optional subscription URL; nothing is fetched at build time — the latest 3 posts are fetched by `friends.js` when a visitor opens the page and shown on the right side of the card.
  Missing, empty, or non-string values show a "no feed configured" note and sort later; an unreachable feed (or one disallowing cross-origin access) shows an "unavailable" note without breaking the build.
- Article titles that are too long are truncated with an ellipsis; hover an item to see the full title.
- Cards show the title, description, and icon without the raw site URL; top-level keys are groups, use `group` to render one group only.

Component parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `group` | No | Renders that group only; defaults to all groups; ignored when `api` is set |
| `api` | No | Remote endpoint URL, pure client-side rendering (no SEO, endpoint must allow CORS); the whole grid hides on failure or empty data |

Data fields (each entry in `data/friends.yaml`, only these fields):

| Field | Required | Description |
| --- | --- | --- |
| `title` | Yes (string) | Display name |
| `url` | Yes (string) | Homepage link, defaults to `#` |
| `icon` | Yes (string, may be empty) | Site icon; empty shows the first letter of the title |
| `description` | No | One-line intro; missing/non-string values are treated as empty |
| `feed` | No | Subscription URL; entries without a feed show a "no feed configured" note and sort later |

The `api` parameter fetches remote data with pure client-side rendering: nothing is requested
at build time; `friends.js` fetches and renders on every page visit (empty in view-source, no SEO;
the endpoint must allow CORS via `Access-Control-Allow-Origin`). If the fetch fails or returns
no data, the whole remote grid is hidden without breaking the build.
The endpoint returns `{"version": "v2", "content": [...]}`; only the same fields as static (`title/url/icon/description/feed`) plus the `posts` list
(`posts[].title / posts[].link / posts[].published`, first 3) are used, other fields are ignored;
entries with `feed` sort first. `group` is ignored when `api` is set; to show both sources,
use two blocks (as the friends page does):

**Syntax:**

{% raw %}
```jinja
{{ <friends group="developer" /> }}
{{ <friends /> }}
{{ <friends api="https://example.com/api/friends" /> }}
```
{% endraw %}

**Rendered (developer group):**

{{ <friends group="developer" /> }}

### poetry

**Syntax:**

{% raw %}
```jinja
{% <poetry title="Spring Dawn" author="Meng Haoran"> %}
Spring sleep unaware of dawn,
Everywhere I hear birds.
{% </poetry> %}
```
{% endraw %}

| Parameter | Required | Description |
| --- | --- | --- |
| `title` | No | Poem title |
| `author` | No | Author, shown as `— Author` |
| Body | Yes | Poem text, Markdown supported |

**Rendered:**

{% <poetry title="Spring Dawn" author="Meng Haoran"> %}
Spring sleep unaware of dawn,
Everywhere I hear birds.
{% </poetry> %}

### letter

**Syntax:**

{% raw %}
```jinja
{% <letter author="Elysia" date="2026-11-15" salutation="Dear friend,"> %}
Long time no see.

This is a simple letter; the body supports full Markdown.
{% </letter> %}
```
{% endraw %}

| Parameter | Required | Description |
| --- | --- | --- |
| `salutation` | No | Opening salutation, shown flush left at the top; hidden when empty |
| `author` | No | Signature, right-aligned at the end of the letter |
| `date` | No | Date, right-aligned below the signature and printed as-is |
| Body | Yes | Letter body, full Markdown supported |

Either `author` or `date` may be omitted; when both are empty the signature block is hidden.

**Rendered:**

{% <letter author="Elysia" date="2026-11-15" salutation="Dear friend,"> %}
Long time no see.

This is a simple letter; the body supports full Markdown, including lists and quotes.
{% </letter> %}

### tabs

**Syntax:**

{% raw %}
````jinja
{% <tabs> %}
{% <tab title="bash"> %}
```bash
echo "hello"
```
{% </tab> %}

{% <tab title="powershell"> %}
```powershell
Write-Output "hello"
```
{% </tab> %}
{% </tabs> %}
````
{% endraw %}

Wrap each panel in {% raw %}`{% <tab title="label"> %}...{% </tab> %}`{% endraw %}; labels are lowercased. Panels can nest (a `tabs` inside a `tab`, or any other block component).

`tabs` takes no parameters; its body is a set of `tab` blocks (required).

`tab` parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `title` | No | Tab label, defaults to `Tab`; blank values fall back to `Tab` |

**Rendered:**

{% <tabs> %}
{% <tab title="bash"> %}
```bash
echo "hello"
```
{% </tab> %}

{% <tab title="powershell"> %}
```powershell
Write-Output "hello"
```
{% </tab> %}

{% <tab title="javascript"> %}
```javascript
console.log("hello")
```
{% </tab> %}
{% </tabs> %}

**Rendered (nested):**

{% <tabs> %}
{% <tab title="outer"> %}

Outer text.

{% <tabs> %}
{% <tab title="inner-a"> %}
Inner A.
{% </tab> %}

{% <tab title="inner-b"> %}
Inner B.
{% </tab> %}
{% </tabs> %}

{% </tab> %}

{% <tab title="note"> %}
{% <note title="Tip" color="tip"> %}
A `note` inside a `tab`.
{% </note> %}
{% </tab> %}
{% </tabs> %}

### columns

**Syntax:**

{% raw %}
````jinja
{% <columns layout="h"> %}
{% <column color="green" width="1"> %}
Left column, full Markdown supported, other block components can nest inside.
{% </column> %}

{% <column color="red" width="2"> %}
Right column, `width="2"` takes two shares of the row.
{% </column> %}
{% </columns> %}
````
{% endraw %}

- Outer `columns`: `layout="h"` for horizontal (default), `layout="v"` for vertical stacking.
- Inner `column`: `color` sets the whole card background, accepting `blue` / `green` / `yellow` / `orange` / `red` / `black` (defaults to a neutral card); `width` is a flex ratio from `1` to `6` (defaults to `1`, invalid values fall back to `1`).
- Other block components (e.g. `poetry`) and inline components (e.g. `link`) can nest inside; keep blank lines between outer and inner blocks; on narrow screens (≤640px) columns stack vertically and `width` is ignored.

`columns` parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `layout` | No | `h` for horizontal (default) / `v` for vertical; invalid values fall back to `h`; narrow screens always stack |
| Body | Yes | A set of `column` blocks with blank lines between them |

`column` parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `color` | No | Whole-card background, `blue` / `green` / `yellow` / `orange` / `red` / `black` (neutral card by default) |
| `width` | No | Flex ratio `1`–`6` (defaults to `1`, invalid values fall back to `1`); ignored on narrow screens |
| Body | Yes | Column text, full Markdown supported, other block/inline components may nest inside |

**Rendered:**

{% <columns layout="h"> %}
{% <column color="green" width="1"> %}
Left column, `width="1"`.

{% <poetry title="Spring Dawn" author="Meng Haoran"> %}
`poetry` nested inside a `column`.
{% </poetry> %}
{% </column> %}

{% <column color="red" width="2"> %}
Right column, `width="2"`, takes two shares.

{{ <link href="https://www.getzola.org/" title="Zola" desc="Inline components nest too" /> }}
{% </column> %}
{% </columns> %}

### steps

**Syntax (numbered by default):**

{% raw %}
```jinja
{% <steps> %}
{% <step title="Install dependencies"> %}
Run the install command; full Markdown is supported.
{% </step> %}

{% <step title="Edit the config"> %}
Update the configuration file.
{% </step> %}
{% </steps> %}
```
{% endraw %}

- Outer `steps`: `type` is optional — omit it to show automatic sequence numbers before each `title`; use `type="timeline"` for the hollow-dot timeline style across the whole group, suitable for dates. Its body is a set of `step` blocks (nodes only, with blank lines between them).
- Inner `step`: only one parameter, `title`, the node heading (optional); when omitted only the body is rendered.
- Numbers are generated with CSS and do not need to be written manually. Timeline mode shows no numbers at all.
- Node bodies support full Markdown and can nest other block/inline components; the whole `steps` can also live inside `tab` / `column` etc. — connector lines and numbers are scoped via direct-child selectors so nesting stays independent.
- Keep block components indented by less than 4 spaces and leave blank lines between nodes, otherwise Markdown may treat them as code blocks or merge them into paragraphs.

`steps` parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | No | `timeline` shows the timeline dot style for the whole group; omitted or any other value shows automatic sequence numbers |
| Body | Yes | A set of `step` blocks with blank lines between them |

`step` parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `title` | No | Node heading, rendered verbatim; when omitted only the body is shown |
| Body | Yes | Node text, full Markdown supported, other block/inline components may nest inside |

**Rendered (numbered):**

{% <steps> %}
{% <step title="Install dependencies"> %}
Run the install command.
{% </step> %}

{% <step title="Edit the config"> %}
Update the configuration file.

{% <note title="Tip" color="tip"> %}
A `note` nested inside the step.
{% </note> %}
{% </step> %}

{% <step title="Restart the service"> %}
Apply the new configuration.
{% </step> %}
{% </steps> %}

**Rendered (timeline, `steps type="timeline"`):**

{% <steps type="timeline"> %}
{% <step title="2026-10-16, a quick note"> %}
some text, full Markdown supported.
{% </step> %}

{% <step title="2026-10-17, another note"> %}
some text
{% </step> %}
{% </steps> %}

## Wiki sections

The Wiki root and its projects are determined by the content directories and a navigation marker: set `is_wiki = true` on the `[[extra.nav]]` item pointing at the Wiki root, and its direct subdirectories automatically become projects. The root path can be anything; the example below uses `content/docs/` (nav `/docs/`):

```text
content/docs/
├── _index.md          # Wiki home: template = "wiki/grid.html", page_template = "wiki/page.html"
└── my-guide/
    ├── _index.md      # project home: template = "wiki/doc.html", page_template = "wiki/page.html"
    ├── 01-start.md
    └── 02-config.md
```

`content/docs/_index.md`:

```toml
+++
title = "Wiki"
description = "Knowledge base"
sort_by = "date"
template = "wiki/grid.html"
page_template = "wiki/page.html"
transparent = false
+++
```

`content/docs/my-guide/_index.md`:

```toml
+++
title = "My Guide"
description = "One-line intro shown as the card summary in the Wiki list."
sort_by = "weight"
weight = 2
template = "wiki/doc.html"
page_template = "wiki/page.html"
+++
```

- The root `_index.md` uses `wiki/grid.html`, rendering a two-column card grid of its direct subdirectories (projects) and direct pages; cards show the title and a summary (up to 80 characters). Project cards prefer the section `description` and otherwise truncate the body; direct page cards prefer the page summary or `description`, and encrypted pages show no summary.
- A project's `_index.md` uses `wiki/doc.html`, and its pages automatically use `wiki/page.html`. On a project homepage and its descendants, the sidebar switches to the dedicated Wiki navigation: a back-to-root button and project switcher at the top (clicking the project title or the arrow opens a dropdown listing every project plus "All knowledge"), followed by the project tree generated from the content directory. The Wiki root itself keeps the regular site sidebar.
- In the project tree, titled subsections render as collapsible groups (only the active branch is expanded), untitled intermediate directories are flattened into their parent; item numbers are generated in order by CSS, leading handwritten ordinals such as `01 · ` are stripped from page titles, and the tree shows no post counts.
- A breadcrumb trail appears above the title on project homepages and Wiki article pages (Wiki root › project › group › current page or section), derived from the content path.
- The right-side table of contents works on Wiki pages: article pages show it by default and can opt out per page with `extra.toc = false`; project homepages (`wiki/doc.html`) show it by default and can opt out with `[extra] toc = false`; the global `[extra.features].toc` switch controls the whole site.
- Chapter pages order by `weight` (`sort_by = "weight"`); blog posts order by `date`.
- The layout is determined by file location, the `_index.md` `template` / `page_template`, and the nav item's `is_wiki = true`. Do not set `extra.style`.
- **Never set `transparent = true` on Wiki sections**: it copies subdirectory pages into the ancestor's `.pages`, duplicating cards or list entries.
- Wiki component class names are stable: `.wiki-grid` / `.wiki-card` (card grid), `.wiki-switcher` (project switcher), `.wiki-tree` (project tree), and `.breadcrumbs` (breadcrumbs); override them in `static/css/custom.css`.

> [!NOTE]
> A Wiki project homepage (`_index.md`) is a Section, so it has no `page.summary` and `<!-- more -->` does not work there.
> To show a proper summary in the Wiki list, set `description` in the front matter; otherwise the template falls back to truncating the full body text (up to 80 characters).

## Custom CSS

Create `static/css/custom.css` in the site root and inject it:

```toml
[extra.inject]
head = [
  { rel = "stylesheet", href = "/css/custom.css" },
]
```

Example:

```css
:root {
  --accent: #0ea5e9;
}
```
