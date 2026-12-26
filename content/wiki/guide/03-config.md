+++
title = "03 · 配置详解"
date = 2026-09-02
weight = 3
description = "逐项说明 zola.toml 的配置，覆盖所有常用项，开箱即用。"
+++

根配置为站点根目录的 `zola.toml`。下文按区块说明字段含义、取值与默认值，完整示例见仓库根 `zola.toml`。使用 Git 子模块时需额外设置 `theme = "elysia"`。

## 基础与构建

```toml
base_url = "https://example.com"
author = "Elysia"
title = "我的博客"
description = "记录文章和笔记"
default_language = "zh"
generate_feeds = true
feed_filenames = ["atom.xml"]
theme = "elysia"  # 仅子模块方式需要
```

- `base_url`：线上真实地址，影响链接、Feed、sitemap 与 canonical。上线前必改。
- `author`：站点作者，用作许可声明与简历页页脚的回退作者。
- `default_language`：默认语言，如 `zh` / `en`。
- `generate_feeds` / `feed_filenames`：生成 `atom.xml` 等订阅。
- `theme`：主题目录名，仅在 `themes/elysia/` 方式下需要。

## Taxonomies

```toml
taxonomies = [
  {name = "categories", feed = true},
  {name = "tags", feed = true},
]
```

- `categories` / `tags` 为内置分类与标签，必须通过 `[taxonomies]` 写入文章，前台才会计数。
- `feed`：是否为该 taxonomy 生成订阅源；分类/标签页按 `main_sections` 过滤后一次性展示，主题模板不做分页。

## Slugify

```toml
[slugify]
paths = "on"
taxonomies = "off"
anchors = "on"
```

- `taxonomies = "off"`：保留中文分类/标签原文，否则会被转写导致 404。
- `paths` / `anchors`：路径与锚点转写规则，一般保持默认。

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

- `render_emoji`：支持 `:smile:` 简码。
- `github_alerts`：支持 `> [!NOTE]` / `> [!TIP]` / `> [!WARNING]` 等。
- `bottom_footnotes`：脚注沉底。
- `highlighting`：`style` 必须为 `"class"`；`light_theme` / `dark_theme` 双主题构建期生成 `giallo-light.css` / `giallo-dark.css`，由站内亮暗切换按需启用。只写单个 `theme` 会导致暗色切换无高亮样式。

## Extra — 站点身份与页脚

```toml
[extra]
main_sections = ["blog"]   # 主内容流目录，可写多个
avatar = "/avatar.jpg"
avatar_alt = "Elysia"
site_motto = "记录、分享与阅读"

[extra.language_names]
zh = "中文"
en = "English"

[extra.assets]
version = "20261210"

[extra.footer]
text = "© 2026 我的博客"
icp = ""
police = ""
moe = ""
```

- `main_sections`：主内容流目录列表，默认 `["blog"]`。首页、归档、分类、标签、热力图与上一篇/下一篇只收录这些目录下的页面；Wiki 根目录、`resume` 及其他功能页仍会构建，只是不进入博客流。新增主内容流目录时，该目录的 `_index.md` 需写 `transparent = true`，其文章才会进入父级列表；页面需要完全退出列表、sitemap 与 feed 时可用 Zola 原生的 `hidden = true`（仍可直链访问）。
- `avatar`：头像路径（`static/` 下）。
- `site_motto`：品牌旁的标语。
- `language_names`：语言切换器显示名，键为 Zola 语言代码；缺失时回退为代码本身。
- `assets.version`：主题 CSS / JS 的缓存版本号（追加为 `?v=`）；修改静态资源后更新一次即可。
- `footer.text`：页脚，支持 Markdown，可嵌入 HTML / 脚本；留空则不显示页脚文本行。
- `footer.icp` / `footer.police` / `footer.moe`：备案信息，分别对应 ICP、公安、萌 ICP；填入完整显示文案（如 `萌 ICP 备案 2026xxxx 号`），留空不显示。

## 导航与多语言

菜单写在 `[[extra.nav]]` 中，顶层项可带 `children` 子项；省略 `url` 的顶层项只作为分组（桌面端为下拉，侧栏与移动抽屉中为可折叠分组）。菜单名称支持 `name` / `name_key` 双模式（与 `[extra.features].i18n` 开关正交，均可用）：

```toml
# 模式一：直接写名称，零 translations 维护成本
[[extra.nav]]
name = "博客"
url = "/"
icon = "✍️"

# 模式二：经 translations 翻译（多语言站点推荐）
[[extra.nav]]
name_key = "menu_wiki"
url = "/docs/"
icon = "📚"
is_wiki = true

# 纯分组：不写 url，只展开 children
[[extra.nav]]
name_key = "menu_more"
icon = "⋯"
children = [
  { name_key = "menu_heatmap", url = "/heatmap/", icon = "🔥" },
  { name_key = "menu_resume", url = "/resume/", icon = "📄" },
]

[translations]
menu_wiki = "Wiki"
menu_more = "更多"
menu_heatmap = "热力图"
menu_resume = "简历"

[languages.en.translations]
menu_wiki = "Wiki"
menu_more = "More"
menu_heatmap = "Heatmap"
menu_resume = "Resume"
```

- 只写 `name`：直接显示；只写 `name_key`：经 `trans(key, lang=cur_lang)` 翻译，需在 `[translations]` 与各 `[languages.<code>.translations]` 中同时存在；两者都写时 `name` 优先。
- `url` 使用不带语言前缀的路径（如 `/docs/`），模板按 `cur_lang` 自动加前缀；`http(s)`、`mailto:`、`tel:`、`#` 原样输出。
- `children` 支持一级子项，子项同样支持 `name` / `name_key` / `url` / `icon`，也可以在子项上设置 `is_wiki = true`。当前页面命中子项时，父级会自动高亮并展开。
- 布局、配色、字体与语言切换器都在「设置」面板中（滑块图标）；语言切换器仅在 `[extra.features].i18n = true`（默认）**且**配置了 `config.languages` 时显示。单语言用户可直接 `i18n = false` + 全用 `name`，并删除 `[languages.en]` 与 `*.en.md`。

### Wiki 根目录

Wiki 根目录由站点路径导航项上的 `is_wiki = true` 指定，顶层项或 `children` 子项均有效；根目录路径与内容目录名可任意，只需让 `url` 与内容目录对应（上例为 `/docs/` 与 `content/docs/`）。

- Wiki 根目录的 `_index.md` 使用 `template = "wiki/grid.html"`、`page_template = "wiki/page.html"`，页面以项目卡片网格展示根目录的直接子目录（项目）与直接页面。
- 根目录下一层带标题的子目录自动成为项目：各自的 `_index.md` 使用 `template = "wiki/doc.html"`、`page_template = "wiki/page.html"`。项目自动出现在根目录卡片和项目切换面板中，无需在 `[[extra.nav]]` 的 `children` 中手动列出。
- Wiki 根目录本身显示普通侧栏导航与项目卡片；进入任意项目及其下级页面后，侧栏切换为专属 Wiki 导航：顶部为返回根目录按钮、项目切换按钮（点击项目标题或箭头都会展开下拉，列出所有项目与「全部知识库」入口），下方为按内容目录自动生成的项目文章树。
- 项目文章树中，带标题的子目录显示为可折叠分组（仅当前所在分支默认展开），无标题的中间目录平铺到上一级；条目序号由样式按顺序自动生成，标题开头的 `01 · ` 等手写序号会被隐藏，树不显示文章数量。
- 项目首页与文章页标题上方显示面包屑（Wiki 根目录 › 项目 › 分组 › 当前页面或栏目），由内容路径推导。
- Wiki 页面的右侧目录仍然生效：项目首页（`wiki/doc.html`）默认显示目录并可用 `[extra] toc = false` 关闭；文章页默认显示并可用单篇 `extra.toc = false` 关闭；全局 `toc` 开关控制全部页面。

## 社交链接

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

- 内置 SVG：`github` / `rss` / `mail`，其他值按 Emoji 或文本原样渲染。

## 注入与样式

```toml
[extra.inject]
head = [
  { rel = "stylesheet", href = "https://cdn.jsdelivr.net/npm/lxgw-wenkai-screen-web/style.css" },
  { rel = "stylesheet", href = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap" },
]

[extra.style]
# 默认导航布局："side"（侧栏，默认）| "top"（顶部栏）
layout = "side"
default_palette = "default" # default | lime | orange | violet | custom
font_base_size = "16px"
font_body_size = "16px"
font_code_size = "14px"
font_body_family = ["LXGW WenKai Screen", "Inter", "system-ui", "sans-serif"]
font_code_family = ["JetBrains Mono", "ui-monospace", "monospace"]
fonts = [
  { id = "wenkai", name = "霞鹜文楷", body_family = "LXGW WenKai Screen", code_family = "JetBrains Mono" },
  { id = "sans", name = "系统黑体", body_family = "Inter" },
  { id = "serif", name = "宋体", body_family = "Noto Serif SC" },
]
```

- `inject.head`：任意 `<link>` / `<script>` 注入，用于加载网络字体或自定义 CSS。
- `layout`：默认导航布局，`side`（侧栏）或 `top`（顶部栏）。访客可在「设置」面板临时切换，配置值只决定首屏；两种布局始终同时渲染，由 `html[data-layout]` 决定显示哪一个。
- `default_palette`：首屏调色默认值，用户切换后持久化到 `localStorage`。
- `fonts`：字体切换器预设列表，首项为默认字体。`id` 为持久化标识，`name` 为显示名，`body_family` / `code_family` 只配置单个字体名（字符串，不是数组），`code_family` 可选；省略或留空的字段使用 `font_body_family` / `font_code_family` 兜底。用户选择后持久化到 `localStorage`；配置后「设置」面板出现字体下拉框。
- `font_*`：`font_body_family` / `font_code_family` 为全局兜底字体栈（数组）；`font_base_size` 为全站基准字号（除正文/代码/简历外的 UI 文字都以此缩放），`font_body_size` 为文章正文字号（全端生效），`font_code_size` 为代码块字号。简历页为定宽打印版式，不跟随这三项。Giscus/Artalk 评论为外部 iframe，不受 `font_base_size` 影响（Waline 跟随）。

调色盘：

| 值 | 亮色 `--accent` | 暗色 |
| --- | --- | --- |
| `default` | `#18181b` | `#fafafa` |
| `lime` | `#5a7f2a` | `#8ab64a` |
| `orange` | `#ea580c` | `#fb923c` |
| `violet` | `#7c3aed` | `#a78bfa` |
| `custom` | 访客自选（默认 `#0ea5e9`） | 同左 |

`custom` 在「设置」面板中显示为彩虹色块：点击后打开系统取色器，可实时预览强调色，选择结果保存在 `localStorage`，首屏由内联脚本提前应用以避免闪烁。切换回预设配色时会清除自定义变量。

## 功能开关

```toml
[extra.features]
year_progress = true
toc = true
code_line_numbers = true
show_reading_time = true
i18n = true
# 文章过期提示 / 许可声明 / 公式见下文同表字段
expiry_enable = true
expiry_days = 90
license_enable = true
katex_enable = true
lightbox_enable = true
```

- `year_progress`：侧边栏年进度条。
- `toc`：右侧目录总开关（`##` 起）。文章页默认显示，可用单篇 `extra.toc = false` 关闭；Wiki 目录页（`wiki/doc.html`）默认显示；其他 section 需在 `_index.md` 中写 `[extra] toc = true`。
- `code_line_numbers`：代码行号。
- `show_reading_time`：标题下方阅读时间。
- `i18n`：多语言切换器总开关，默认 `true`；`false` 则隐藏「设置」面板中的语言切换器（菜单 `name` / `name_key` 双模式均不受影响）。
- `expiry_enable` / `expiry_days`：文章过期提示总开关与阈值天数（单篇可用 `extra.expiry_enable` 覆盖，文案见下节）。
- `license_enable`：文章许可声明总开关。
- `katex_enable`：`$...$` / `$$...$$` 数学公式总开关。
- `lightbox_enable`：正文图片点击放大总开关，默认 `true`；`false` 则点击走原链接。

## 搜索

```toml
[extra.search]
enable = true              # 总开关，false 则关闭搜索框与搜索页
provider = "pagefind"      # pagefind（默认，本地索引）| algolia | none
hits_per_page = 8          # 搜索浮层结果数
placeholder = "search_placeholder"   # 搜索框提示文案的翻译 key
pagefind_path = "pagefind/"         # Pagefind bundle 输出目录（站内相对路径）

[extra.search.algolia]
app_id = "YOUR_APP_ID"
api_key = "YOUR_SEARCH_ONLY_KEY"
index_name = "YOUR_INDEX"
show_powered_by = true
```

- `pagefind`：无需申请 key；每次构建后运行 `pagefind_extended --site public` 生成索引（`pagefind_extended` 需到 [Pagefind Releases](https://github.com/Pagefind/pagefind/releases) 下载对应平台的包，CI 会自动下载执行）。`pagefind_path` 为索引输出目录。搜索页使用 Pagefind 官方 UI；页头与侧栏的搜索按钮、`/` 或 `Ctrl/⌘ K` 都会打开全站搜索浮层。
> [!warning]
> 中文站必须使用 `pagefind_extended`（而非普通版 `pagefind`）：普通版不含中文分词，中文基本搜不出来。[Pagefind Releases](https://github.com/Pagefind/pagefind/releases) 下载对应平台的 `pagefind_extended` 包。
- `algolia`：使用 `[extra.search.algolia]`（需 `app_id + api_key + index_name`，search-only key，勿提交 admin key），并将文章数据推送至对应 index（手动或爬虫抓取 `sitemap.xml`）。
- `placeholder` 为 `[translations]` 中的 key（如默认的 `search_placeholder`），按当前语言显示；自定义 key 必须在各语言 translations 中定义（与菜单 `name_key` 规则一致），否则构建报错。
- `search/_index.md` 为独立搜索页；`/` 或 `Ctrl/⌘ K` 打开搜索浮层，搜索页支持 `?q=` 直达。
- 索引是白名单制：仅博客正文与 Wiki 页面（`blog/page.html`、`wiki/page.html`、`wiki/doc.html`）进索引，各类列表页（首页/目录/分类/标签/归档/友链/简历/搜索页/404）与加密正文自动排除；新增模板时，被搜页面须加 `data-pagefind-body` 标记，否则整页不会被收录。
- 搜索结果支持标题级跳转：主结果直达最匹配的小节 `#` 锚点（附该小节摘要）。

## API 服务

外部接口按服务独立成子表，后续加新服务只需追加 `[extra.api.xxx]`：

```toml
[extra.api.sitemap]
enable = false
api = "https://melodious-lily-64ecd1.netlify.app/.netlify/functions/index?url={href}"
```

- `sitemap`：`link` 卡片元数据增强。访客打开页面时用卡片 `href` 请求接口（`{href}` 占位符替换为 `encodeURIComponent(href)`，10s 超时），成功则用返回的 `title` / `desc` / `icon` 覆盖卡片（接口优先），失败/超时则保留用户手写信息（纯 CSR，构建期不请求，无 SEO）。
- `enable = false` 或整表缺失时不输出请求、不加载 `static/js/sitemap.js`。

## 评论

评论区由 `[extra.comments]` 配置，`enable` 为总开关，`provider` 选择服务：

```toml
[extra.comments]
enable = true
provider = "giscus"  # giscus | artalk | waline | none
comment_title = "欢迎评论 — 留下你的想法"
```

- `enable = false` 全站关闭；单篇覆盖（优先于全站）：`extra.comment_enable = false` 关闭 / `true` 强制开启。
- `provider` 选择评论服务（`giscus` / `artalk` / `waline` / `none`），不根据服务地址自动推断；设为 `none` 时不渲染评论区。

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

均为 Giscus 官方字段，按其文档填入。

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

评论行为脚本已拆为 `static/js/comment.js`，仅在有评论的文章页按需加载（主题切换经 `elysia:theme-change` 事件同步评论区暗色）。

## 文章过期提示

```toml
[extra.features]
expiry_enable = true
expiry_days = 90

[translations]
article_expiry = "本文最后更新于 {date}，距今已有 {diff} 天（超过 {days} 天未更新），内容可能已过时，请注意甄别。"

[languages.en.translations]
article_expiry = "This article was last updated on {date} ({diff} days ago, over the {days}-day threshold). The content may be outdated, please verify the information."
```

- `expiry_days`：阈值天数，超过即显示。
- 文案通过 `translations` 的 `article_expiry` 管理，支持占位符 `{date}`（最后更新日期） `{diff}`（距今实际天数） `{days}`（阈值天数）。
- 单篇覆盖（单篇配置优先于全局）：`extra.expiry_enable = false` 关闭 / `true` 强制开启；`extra.expiry_days` 覆写天数；`extra.expiry_text` 覆写文案。

## KaTeX

```toml
[extra.features]
katex_enable = true
# katex_css_url = "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css"
# katex_js_url = "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"
# katex_auto_render_url = "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"
```

启用后正文可写 `$E=mc^2$` 与 `$$...$$`，可选字段用于自托管 CDN。

## 多语言

```toml
default_language = "zh"

[translations]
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

[languages.en]
title = "Elysia EN"
description = "A modern minimalist Zola theme — Reading is enjoyment."
generate_feeds = true
taxonomies = [{name = "categories", feed = true}, {name = "tags", feed = true}]

[languages.en.translations]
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
```

- URL 按 `cur_lang != default_language` 自动加前缀（如 `/en/docs/`）。
- 自定义 Section（`archive` / `heatmap` / `friends` / `links` / `search` / `resume`）需为每种语言创建对应的 `content/<section>/_index.<lang>.md` 或 `resume.<lang>.md`，否则对应语言下 404。
- 不想要多语言：设 `[extra.features].i18n = false`，菜单全用 `name` 直写，删除 `[languages.en]` 与 `*.en.md` 即可；`[translations]`（默认语言文案）仍需保留供搜索框/目录/过期提示/许可声明使用。

## 正文首行缩进

首行缩进只支持**单篇文章**配置，不提供全局默认开关。在文章 front matter 的 `[extra]` 中开启：

```toml
+++
title = "滕王阁序"
[extra]
indent_enable = true
indent_size = 2      # 单位 em，只写数字；省略时默认 2
+++
```

如果文章使用 YAML front matter，则对应写成：

```yaml
extra:
  indent_enable: true
  indent_size: 2
```

- `indent_enable`：本篇正文首行缩进开关，默认关闭。
- `indent_size`：缩进量，单位固定为 `em`，只写数字（`2` 表示约两个汉字宽）；不写时默认 `2`。
- 博客文章页与 Wiki 文章页均生效；栏目 `_index.md` 的介绍正文不生效。
- 仅作用于正文顶层段落；引用、列表、代码块、表格、提示块、脚注不缩进；纯图片段落也不缩进。
- 这是纯 CSS 效果，不影响列表页摘要与 RSS。

## Front Matter 速查

```toml
+++
title = "示例"
date = 2026-03-03
updated = 2026-03-10
weight = 1
description = "摘要"
[taxonomies]
categories = ["技术"]
tags = ["zola"]
[extra]
sticky = true          # 置顶
encrypted = true
password = "blog"      # 密码别名，对应 encrypt.toml [passwords] 的 key，真密码只写在那里
password_hint = "提示"
expiry_enable = false   # 本篇过期提示开关（优先于全局）
expiry_days = 60
expiry_text = "自定义 {date} {diff} {days}"
comment_enable = false   # 本篇评论开关（优先于全站）
license_enable = false   # 本篇许可声明开关（优先于全站）
indent_enable = true     # 本篇首行缩进
indent_size = 2          # 缩进量，单位 em，只写数字；省略时默认 2
+++
```

- `categories` / `tags` 必须在 `[taxonomies]` 下且加引号。
- 版式由文件位置、`_index.md` 的 `template` / `page_template` 与导航标记决定（`content/blog/` 为博客；Wiki 根目录是带 `is_wiki = true` 的导航目标，项目 `_index.md` 使用 `wiki/doc.html`），不要写 `extra.style`。
- `weight` 用于 Wiki 项目文章排序（项目目录设置 `sort_by = "weight"` 时）；博客排序只看 `date`。
- `password` 是别名而非真密码，加密流程见第 04 章。
