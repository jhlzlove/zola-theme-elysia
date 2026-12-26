+++
title = "05 · Markdown 与组件"
date = 2026-09-02
weight = 5
description = "掌握文章 Front Matter、Markdown 写法和 Elysia 内置组件（附写法与效果）。"
+++

本章示例可直接复制到文章中。组件使用 Zola 0.23+ 的 component 语法；每节先给写法，再给效果。


> [!important]
> {% raw %}
> 使用 zola 时，如果想在 md 源文件中使用 `{{ ... }}` 或 `{% ... %}` 时，必须使用 `\{% raw %\}`、  `\{% endraw %\}` 进行包裹，以避免被当前页执行，导致 zola 解析导致报错。{% endraw %}

## 文章 Front Matter

最简文章：

```toml
+++
title = "我的第一篇文章"
date = 2026-03-10
description = "这是一段摘要"
+++
```

博客常用字段：

```toml
+++
title = "一篇文章"
date = 2026-03-10
description = "列表页显示的摘要"
weight = 1

[taxonomies]
categories = ["技术"]
tags = ["zola", "博客"]

[extra]
sticky = true
indent_enable = true    # 本篇正文首行缩进
indent_size = 2         # 缩进量，单位 em，只写数字；省略时默认 2
+++
```

- `date`：排序与显示日期；`updated`：更新时间（用于过期提示）。
- `description`：列表摘要与页面描述；普通文章也可用正文 `<!-- more -->` 分隔生成 `page.summary`。
- `weight`：Wiki 章节排序；`sticky = true` 置顶。
- `indent_enable` / `indent_size`：仅单篇生效的首行缩进开关与缩进量（单位 `em`，只写数字）。
- 分类与标签必须写在 `[taxonomies]` 下。

加密文章（`password` 为别名，对应 `encrypt.toml` `[passwords]` 的 key，真密码只写在那里并通过构建后加密生效，详见第 04 章）：

```toml
+++
title = "私密文章"
[extra]
encrypted = true
password = "blog"
password_hint = "请输入密码"
+++
```

## 基础 Markdown

**写法：**

```md
# 一级标题
## 二级标题

这是一段包含 **粗体**、*斜体*、~~删除线~~、`代码` 和 [链接](https://example.com) 的文字。

- 无序列表
- 另一项

1. 有序列表
2. 另一项

> 这是一段引用。

---

| 姓名 | 年龄 | 城市 |
| --- | --- | --- |
| Alice | 24 | 北京 |
| Bob | 30 | 上海 |
```

**效果：**

# 一级标题
## 二级标题

这是一段包含 **粗体**、*斜体*、~~删除线~~、`代码` 和 [链接](https://example.com) 的文字。

- 无序列表
- 另一项

1. 有序列表
2. 另一项

> 这是一段引用。

---

| 姓名 | 年龄 | 城市 |
| --- | --- | --- |
| Alice | 24 | 北京 |
| Bob | 30 | 上海 |

正文中的 Markdown 链接会自动显示链接图标，图片链接除外。

## 提示块、脚注和公式

**写法（GitHub Alerts）：**

```md
> [!NOTE]
> 这是普通提示。

> [!TIP]
> 这是一个技巧。

> [!WARNING]
> 这是警告。

> [!IMPORTANT]
> 这是重要。

> [!CAUTION]
> 这是危险。
```

**效果：**

> [!NOTE]
> 这是普通提示。

> [!TIP]
> 这是一个技巧。

> [!WARNING]
> 这是警告。

> [!IMPORTANT]
> 这是重要。

> [!CAUTION]
> 这是危险。

Alert 为无底色线框样式（边框与 `note` 同款，标题固定为类型名）；需要带底色、自定义标题或颜色时用下面的 `note` 组件。

**写法（脚注）：**

```md
这句话有一个脚注[^source]。

[^source]: 脚注内容。
```

**效果：**

这句话有一个脚注[^source]。

[^source]: 脚注内容。

**写法（KaTeX，需 `[extra.features].katex_enable = true`）：**

```md
行内公式：$E=mc^2$

$$
\int_0^\infty e^{-x}dx = 1
$$
```

**效果：**

行内公式：$E=mc^2$

$$
\int_0^\infty e^{-x}dx = 1
$$

配置：

```toml
[extra.features]
katex_enable = true
```

## 代码块

**写法：** 支持 `name` / `hl_lines`：

````md
```ts,name=example.ts,hl_lines=2 3
interface User {
  name: string;
  age: number;
}
```
````

**效果：**

```ts,name=example.ts,hl_lines=2 3
interface User {
  name: string;
  age: number;
}
```

行号由 `extra.features.code_line_numbers` 控制，复制按钮由脚本自动提供。

## 组件语法

行组件：

```jinja
{% raw %}{{ <component-name parameter="value" /> }}{% endraw %}
```

块组件：

```jinja
{% raw %}{% <component-name parameter="value"> %}{% endraw %}
内容
{% raw %}{% </component-name> %}{% endraw %}
```

参数均使用双引号。块组件内容支持完整 Markdown。

### note 提示块

**写法：**

{% raw %}
```jinja
{% <note title="提示" color="note"> %}
这是一段提示内容。
{% </note> %}
{% <note title="成功" color="tip"> %}...{% </note> %}
{% <note title="自定义" color="#F35E1C"> %}...{% </note> %}
```
{% endraw %}

`color` 可选 `note`（默认）/ `tip` / `important` / `warning` / `caution`（与 GitHub Alerts 同色系），或任意十六进制颜色如 `#e8590c` / `#f00`，非法值回落 `note`。

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `title` | 选填 | 标题栏文字，不写则不显示标题栏 |
| `color` | 选填 | `note`（默认）/ `tip` / `important` / `warning` / `caution` / 十六进制色，非法值回落 `note` |
| 块内容 | 必填 | 提示正文，支持完整 Markdown |

**效果：**

{% <note title="提示" color="note"> %}
这是一段提示内容，`color="note"` 为默认。
{% </note> %}

{% <note title="技巧" color="tip"> %}tip{% </note> %}
{% <note title="重要" color="important"> %}important{% </note> %}
{% <note title="警告" color="warning"> %}warning{% </note> %}
{% <note title="危险" color="caution"> %}caution{% </note> %}
{% <note title="自定义" color="#e8590c"> %}任意十六进制颜色，如 `#e8590c`。{% </note> %}

### video 视频

**写法：**

```jinja
{% raw %}{{ <video bilibili="BV1n8Q7B7Ekz" caption="B 站示例" /> }}{% endraw %}
{% raw %}{{ <video youtube="GoxJ4H8Chz8" width="80%" /> }}{% endraw %}
{% raw %}{{ <video src="/video/demo.mp4" caption="本地视频" /> }}{% endraw %}
```

参数：`bilibili` / `youtube` / `src` 三选一；`width` 宽度；`caption` 说明；`autoplay` 为 true 时自动播放。

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `bilibili` | 三选一必填 | B 站 BV 号，如 `BV1n8Q7B7Ekz` |
| `youtube` | 三选一必填 | YouTube 视频 ID |
| `src` | 三选一必填 | 直链视频地址（本地视频放在 `static/` 下） |
| `width` | 选填 | 宽度，默认 `100%` |
| `caption` | 选填 | 说明文字 |
| `autoplay` | 选填 | `true` 自动播放，默认不播放 |

**效果：**

{{ <video bilibili="BV1n8Q7B7Ekz" caption="B 站示例" autoplay="false" /> }}

### audio 音频

**写法：**

本地音频：

```jinja
{% raw %}{{ <audio src="/audio/demo.mp3" caption="远程音频" autoplay="true" /> }}{% endraw %}
```

网易云（`type` 支持 `single` / `album` / `playlist`）：

{% raw %}
```jinja
{{ <audio netease="1852892593" type="single" /> }}
{{ <audio netease="128938811" type="album" /> }}
{{ <audio netease="2246151876" type="playlist" /> }}
```
{% endraw %}

Spotify（`type` 支持 `single` / `album` / `playlist`，`single` 对应 `track`）：

{% raw %}
```jinja
{{ <audio spotify="3QQcmb87X6e10gdEXDx1ep" type="single" /> }}
{{ <audio spotify="3mlG9PR20AaeQQGA18PJ18" type="album" /> }}
{{ <audio spotify="6UEIDpoU9CJD0b0jg04kgP" type="playlist" /> }}
```
{% endraw %}

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `src` | 三选一必填 | 本地/远程音频直链 |
| `netease` | 三选一必填 | 网易云音乐 ID |
| `spotify` | 三选一必填 | Spotify ID |
| `type` | 选填 | `single`（默认）/ `album` / `playlist`，仅网易云/Spotify 有效；Spotify 的 `single` 对应 `track` |
| `caption` | 选填 | 说明文字（本地播放器显示为标题） |
| `autoplay` | 选填 | `true` 自动播放，默认不播放 |

**效果（本地播放器）：**

{{ <audio src="https://www.kumeiwp.com/wj/531/2021/02/24/514624f352b5b765149dd19a279af7c6.mp3" caption="远程音频示例" autoplay="false" /> }}

**效果（网易云 single / album / playlist）：**

{{ <audio netease="1852892593" type="single" /> }}

{{ <audio netease="288635756" type="album" /> }}

{{ <audio netease="2246151876" type="playlist" /> }}

**效果（Spotify single / album / playlist）：**

{{ <audio spotify="3QQcmb87X6e10gdEXDx1ep" type="single" /> }}

{{ <audio spotify="3mlG9PR20AaeQQGA18PJ18" type="album" /> }}

{{ <audio spotify="6UEIDpoU9CJD0b0jg04kgP" type="playlist" /> }}

### image 图片

**写法：**

{% raw %}
```jinja
{{ <image src="https://picsum.photos/seed/elysia/800/300" alt="示例图片" width="100%" caption="图片说明" /> }}
{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="示例图片" position="left" caption="左浮动，文字环绕" /> }}
{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="示例图片" position="right" caption="右浮动，文字环绕" /> }}
```
{% endraw %}

图片文件建议放在站点的 `static/` 目录。

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `src` | 必填 | 图片地址，`static/` 下的本地图片用 `/` 开头路径 |
| `alt` | 选填 | 无障碍文本，缺省依次回落 `caption`、`src` |
| `width` | 选填 | `center` 时作用于图片；`left`/`right` 时作用于整个图片块（含说明） |
| `caption` | 选填 | 图片说明 |
| `position` | 选填 | `center`（默认，独占一行居中）/ `left` / `right`，非法值回落 `center` |

`position` 可选 `center`（默认，独占一行居中）/`left`（左浮动，文字在右侧环绕）/`right`（右浮动，文字在左侧环绕），非法值回落 `center`。`left`/`right` 未传 `width` 时自动限宽（`min(42%, 320px)`），传了 `width` 则按该宽度显示（建议 `30%~50%` 或 `200px~400px`，不要用 `100%`）；窄屏（≤640px）自动取消浮动、居中堆叠。浮动图片请独占一行使用，且只适合衔接正文段落，不适合紧贴标题、代码块、表格使用。

**效果：**

{{ <image src="https://picsum.photos/seed/elysia/800/300" alt="示例图片" width="100%" caption="图片说明" /> }}

**效果（左浮动，文字环绕）：**

{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="示例图片" position="left" caption="左浮动示例" /> }}

这是一段用于演示文字环绕的示例正文。当图片设置 `position="left"` 时，图片浮动在左侧，正文段落会自动环绕在图片右侧，适合在人物介绍、景点说明等场景下图文混排。图片未指定 `width` 时会自动限宽，避免占用过多版面；在窄屏下会自动恢复为居中独占一行，保证移动端阅读体验。

**效果（右浮动，文字环绕）：**

{{ <image src="https://picsum.photos/seed/elysia/400/300" alt="示例图片" position="right" caption="右浮动示例" /> }}

这是一段用于演示文字环绕的示例正文。当图片设置 `position="right"` 时，图片浮动在右侧，正文段落会自动环绕在图片左侧，用法与 `left` 对称。如需指定尺寸，可写 `width="300px"` 或 `width="40%"`，此时宽度作用于整个图片块（含说明文字）。

### gallery 照片墙

自适应照片墙，三种布局共用 `size`（目标图片宽，px）语义：容器越宽列越多，容器不足自动退化单列，不溢出。

**写法：** 块组件，正文每行一张最简 Markdown 图片：

{% raw %}
```jinja
{% <gallery style="grid" size="220"> %}
![湖](https://example.com/lake.jpg)
![峰](/photos/peak.png)
{% </gallery> %}
```
{% endraw %}

- 每行必须严格是 `![alt](src)`：`alt` 不得含 `[` 或 `]`，不支持标题（`"title"`）与引用式；首尾空格会被忽略。
- `src` 为 `http(s)` 时原样输出网络图；其余按项目相对路径在 `static/`、`content/` 等处查找，`/` 开头经 `get_url` 自动拼接 `base_url` 前缀（如上例 `/photos/peak.png` 对应 `static/photos/peak.png`）。
- 图片行按书写顺序展示；非图片行会被忽略；正文为空时显示"暂无图片"。

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| 块内容 | 必填 | 每行一张 `![alt](src)`，`alt` 即无障碍文本 |
| `style` | 选填 | `grid`（默认，统一 4:3 裁切）/ `masonry`（保留原比例）/ `justified`（等高铺满，需 JS） |
| `size` | 选填 | 目标图片宽 px，默认 `240`（钳制 80~800）；grid/masonry 据此算列数，justified 据此推导目标行高（≈ size×0.75） |
| `gap` | 选填 | 间距 px，默认 `5`（钳制 0~48），经 CSS 变量传入 |
| `radius` | 选填 | 圆角 px，默认 `10`（钳制 0~32），经 CSS 变量传入 |

本地光栅图（`jpg/jpeg/png/webp/avif/gif/bmp`，大小写不限）构建期生成 800px 内缩略图（`fit`，不放大），并写入真实宽高比，加载前后不跳动；网络图及其他格式原样输出，比例运行时测量，justified/masonry 会在加载后重排一次；路径不存在的本地图会在构建时报错。

点击放大：`[extra.features] lightbox_enable = true`（默认开启）时正文所有图片（含 gallery）点击进灯箱，同组内可左右切换；`false` 则点击走原链接。

已知限制：masonry 用 CSS Columns 实现，图片按列纵向填充，视觉顺序为列优先（非严格行序）；容器宽度 ≤560px 时 grid / masonry 自动按双列排布（容器查询不可用的旧浏览器按视口 ≤640px 回退）；justified 最后一行固定行高左对齐、不拉伸；极端宽高比钳制在 0.25~4；加载失败的图片自动隐藏并重排；禁用 JS 时 justified 退化为等高 flex 兜底。

**选型建议：**

- `grid`：图片数量多、想要整齐划一时用，如活动合影、产品图；统一裁切成 4:3，不适合必须完整呈现的图。
- `masonry`：图片高矮不一、横竖混排时用，如摄影、旅行随手拍；列数由 `size` 推导，图片越多、越高矮错落越好看，数量太少会显空。
- `justified`：经典相册效果，横图为主时最漂亮，如风光、聚会；等高、不裁切、无缝铺满，最像传统照片墙。

**选片建议：** masonry 想排得好看，尽量选同一朝向的照片（多竖图或多横图），宽高比收敛到相近的两档（如竖图统一 3:4、横图统一 4:3），避免极宽全景、极高长条与正方形混排；色系统一（同滤镜/同场景）是加分项，不是必需。

**效果（grid）：**

{% <gallery style="grid" size="220"> %}
![eg-grid-1](https://picsum.photos/seed/eg-grid-1/600/400)
![eg-grid-2](https://picsum.photos/seed/eg-grid-2/500/700)
![eg-grid-3](https://picsum.photos/seed/eg-grid-3/700/500)
![eg-grid-4](https://picsum.photos/seed/eg-grid-4/400/400)
![eg-grid-5](https://picsum.photos/seed/eg-grid-5/800/600)
![eg-grid-6](https://picsum.photos/seed/eg-grid-6/450/650)
![eg-grid-6](/avatar.jpg)
{% </gallery> %}

**效果（masonry）：**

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

**效果（justified）：**

{% <gallery style="justified" size="240"> %}
![eg-jus-1](https://picsum.photos/seed/eg-jus-1/600/400)
![eg-jus-2](https://picsum.photos/seed/eg-jus-2/500/700)
![eg-jus-3](https://picsum.photos/seed/eg-jus-3/700/500)
![eg-jus-4](https://picsum.photos/seed/eg-jus-4/400/400)
![eg-jus-5](https://picsum.photos/seed/eg-jus-5/800/600)
![eg-jus-6](https://picsum.photos/seed/eg-jus-6/450/650)
![eg-jus-7](https://picsum.photos/seed/eg-jus-7/650/450)
{% </gallery> %}

### link 单个链接卡片

**写法：**

{% raw %}
```jinja
{{ <link href="https://www.getzola.org/" title="Zola" icon="https://www.getzola.org/icons/apple-touch-icon.png" desc="Zola 官方网站" /> }}
```
{% endraw %}

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `href` | 必填 | 链接地址；`/` 开头的站内地址自动拼接 `base_url`，`http` 开头的新窗口打开 |
| `title` | 选填 | 卡片标题，缺省显示 `href` |
| `icon` | 选填 | 图标：远程/本地图片地址，或 emoji/文字（图片地址按 `href` 同规则处理） |
| `desc` | 选填 | 描述文字 |

启用 `[extra.api.sitemap]` 后，访客打开页面时会自动用卡片 `href` 请求元数据接口，成功则用返回的标题/描述/图标覆盖卡片（接口优先），失败则保留此处手写信息。

**效果：**

{{ <link href="https://www.getzola.org/" title="Zola" icon="https://www.getzola.org/icons/apple-touch-icon.png" desc="Zola 官方网站" /> }}

### links 链接集合

在 `data/links.yaml` 中准备数据：

```yaml
github:
  - title: Zola
    url: https://github.com/getzola/zola
    cover: https://picsum.photos/seed/zola/600/300
    desc: Zola 官方仓库
```

卡片只显示封面、标题与摘要，不显示链接地址与图标；`cover` 支持远程地址与本地图片（放在 `static/` 下，如 `/images/tool.jpg`，会自动拼接 `base_url`）；标题前方的 ★ 为个人精选标识；摘要超出两行被截断时，鼠标悬浮显示全文。

组件参数：

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `group` | 必填 | `data/links.yaml` 中的顶层分组名 |

数据字段（`data/links.yaml` 每项）：

| 字段 | 必填/选填 | 说明 |
| --- | --- | --- |
| `title` | 选填 | 标题，缺省依次回落 `name`、`url` |
| `url` | 选填 | 链接，缺省依次回落 `href`、`#` |
| `cover` | 选填 | 封面图；`/` 开头自动拼接 `base_url`，缺省显示渐变占位 |
| `desc` | 选填 | 摘要，缺省回落 `description`；超两行截断，悬浮显示全文 |

**写法：**

{% raw %}
```jinja
{{ <links group="github" /> }}
```
{% endraw %}

**效果：**

{{ <links group="github" /> }}

### friends 友链

`friends` 默认读取 `data/friends.yaml`，数据格式（仅以下字段）：

```yaml
developer:
  - title: 对方名称
    url: https://example.com
    icon: https://example.com/avatar.jpg
    description: 一句话自我描述
    feed: https://example.com/atom.xml
```

- `title` / `url` / `icon`：必填（字符串）。`title` 为显示名称，`url` 为主页链接（点击卡片跳转），`icon` 为网站图标（可空字符串，为空时显示标题首字母）。
- `description`：可空，一句话简介，显示在名称下方；缺失/非字符串按空处理。
- `feed`：可空，订阅地址；构建期不抓取，访客进页面后由 `friends.js` 自动抓取最近 3 篇文章展示在卡片右侧。
  缺失、为空或非字符串显示"暂未配置 feed 订阅"且排序靠后；地址无效、抓取失败或对方不允许跨域时显示"订阅暂不可用"，不影响构建。
- 抓取到的文章标题过长时以省略号截断，鼠标悬浮条目显示完整标题。
- 卡片显示标题、描述与图标，不显示原始网站链接地址；顶层键为分组名，可用 `group` 参数只渲染某一组。

组件参数：

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `group` | 选填 | 只渲染该分组；缺省渲染全部分组；与 `api` 混用时被忽略 |
| `api` | 选填 | 远程接口地址，纯前端实时渲染（无 SEO，需接口允许跨域）；失败或无数据时整个网格隐藏 |

数据字段（`data/friends.yaml` 每项，仅以下字段）：

| 字段 | 必填/选填 | 说明 |
| --- | --- | --- |
| `title` | 必填（字符串） | 显示名称 |
| `url` | 必填（字符串） | 主页链接，缺省 `#` |
| `icon` | 必填（字符串，可空） | 网站图标，为空时显示标题首字母 |
| `description` | 选填 | 一句话简介；缺失/非字符串按空处理 |
| `feed` | 选填 | 订阅地址；无 feed 显示"暂未配置 feed 订阅"且排序靠后 |

支持 `api` 参数调用远程接口获取数据。`api` 为纯前端实时渲染：构建时不请求，
访客每次进入页面由 `friends.js` 拉取并渲染（查看源代码为空、无 SEO；需要接口允许跨域，
即返回 `Access-Control-Allow-Origin`）。获取失败或没有数据时整个远端网格不显示，不影响构建。
远程返回 `{"version": "v2", "content": [...]}`，仅取与静态相同的字段（`title/url/icon/description/feed`）和 `posts` 列表
（`posts[].title / posts[].link / posts[].published`，最多取前 3 篇），其余字段忽略；
有 `feed` 的靠前、无 `feed` 的靠后。`group` 与 `api` 混用时 `group` 被忽略，
要同时展示静态与远端请写两个块（如友链页现状）：

**写法：**

{% raw %}
```jinja
{{ <friends group="developer" /> }}
{{ <friends /> }}
{{ <friends api="https://example.com/api/friends" /> }}
```
{% endraw %}

**效果（developer 分组）：**

{{ <friends group="developer" /> }}

### poetry 诗词

**写法：**

{% raw %}
```jinja
{% <poetry title="春晓" author="孟浩然"> %}
春眠不觉晓，处处闻啼鸟。
夜来风雨声，花落知多少。
{% </poetry> %}
```
{% endraw %}

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `title` | 选填 | 诗题 |
| `author` | 选填 | 作者，显示为 `— 作者` |
| 块内容 | 必填 | 诗句正文，支持 Markdown |

**效果：**

{% <poetry title="春晓" author="孟浩然"> %}
春眠不觉晓，处处闻啼鸟。
夜来风雨声，花落知多少。
{% </poetry> %}

### letter 信件

**写法：**

{% raw %}
```jinja
{% <letter author="Elysia" date="2026-11-15" salutation="亲爱的朋友："> %}
见字如面。

这是一封简单的信，正文支持完整 Markdown。
{% </letter> %}
```
{% endraw %}

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `salutation` | 选填 | 称呼，顶格显示在信件开头；留空则不显示 |
| `author` | 选填 | 署名，右对齐显示在信末 |
| `date` | 选填 | 日期，右对齐显示在署名下方，原样输出 |
| 块内容 | 必填 | 信件正文，支持完整 Markdown |

`author` 与 `date` 可以只写其一；两者都留空时不显示落款。

**效果：**

{% <letter author="Elysia" date="2026-11-15" salutation="亲爱的朋友："> %}
见字如面。近来天气转凉，窗外的梧桐叶落了一地。每次走过那条街，我都会想起我们从前并肩散步的傍晚。风把影子拉得很长，我们却一点也不急着回家。

我这边一切都好，只是日子比从前忙了一些。偶尔也会在夜里停下来，泡一壶热茶，读几页搁置许久的书。生活没有发生什么惊天动地的变化，但心里慢慢踏实了下来。

你那里应该也入秋了。记得添衣，少熬夜，别总把想说的话留到以后。等哪天得空，我们再约一次见面，把这封信里没写完的话，慢慢说给你听。

祝好。
{% </letter> %}

### tabs 多标签页

**写法：**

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

`tabs` 无参数，块内容为一组 `tab`（必填，可嵌套其它块组件）。

`tab` 参数：

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `title` | 选填 | 标签名，缺省 `Tab`，空白值回落 `Tab` |


**效果：**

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

**效果（嵌套）：**

{% <tabs> %}
{% <tab title="outer"> %}

外层文字。

{% <tabs> %}
{% <tab title="inner-a"> %}
内层 A。
{% </tab> %}

{% <tab title="inner-b"> %}
内层 B。
{% </tab> %}
{% </tabs> %}

{% </tab> %}

{% <tab title="note"> %}
{% <note title="提示" color="note"> %}
面板里套 `note`。
{% </note> %}
{% </tab> %}
{% </tabs> %}

### columns 多列卡片

**写法：**

{% raw %}
````jinja
{% <columns layout="h"> %}
{% <column color="green" width="1"> %}
左列内容，支持完整 Markdown，可嵌套其它块组件。
{% </column> %}

{% <column color="red" width="2"> %}
右列内容，`width="2"` 表示占两份宽。
{% </column> %}
{% </columns> %}
````
{% endraw %}

- 外层 `columns`：`layout="h"` 横排（默认），`layout="v"` 竖排。
- 内层 `column`：`color` 为整卡背景色，可选 `blue` / `green` / `yellow` / `orange` / `red` / `black`（缺省为无色中性卡）；`width` 为 flex 比例数字 `1`–`6`（缺省 `1`，非法值回落 `1`）。
- 支持嵌套其它块组件（如 `note`）与行组件（如 `link`）；内外层之间留空行；窄屏（≤640px）自动竖排堆叠，此时 `width` 失效。

`columns` 参数：

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `layout` | 选填 | `h` 横排（默认）/ `v` 竖排，非法值回落 `h`；窄屏自动竖排 |
| 块内容 | 必填 | 一组 `column`，之间留空行 |

`column` 参数：

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `color` | 选填 | 整卡背景色，`blue` / `green` / `yellow` / `orange` / `red` / `black`（缺省无色中性卡） |
| `width` | 选填 | flex 比例 `1`–`6`（缺省 `1`，非法值回落 `1`）；窄屏失效 |
| 块内容 | 必填 | 列正文，支持完整 Markdown，可嵌套其它块/行组件 |

**效果：**

{% <columns layout="h"> %}
{% <column color="green"> %}
func test() {
}

```go
func test() {
    // ...
}
```

左列，`width="1"`。

{% <poetry title="春晓" author="孟浩然"> %}
春眠不觉晓，处处闻啼鸟。

夜来风雨声，花落知多少。
{% </poetry> %}

{% <note title="提示" color="tip"> %}
`note` 嵌套在 `column` 里。
{% </note> %}
{% </column> %}

{% <column color="red" width="2"> %}
右列，`width="2"`，占两份宽。

{{ <link href="https://www.getzola.org/" title="Zola" desc="行组件也能嵌套" /> }}
{% </column> %}
{% </columns> %}

竖列展示：

{% <columns layout="v"> %}
  {% <column color="red"> %}
  1111
{% </column> %}

{% <column> %}
  222
{% </column> %}
{% </columns> %}

### steps 步骤 / 时间线

**写法（默认序号）：**

{% raw %}
```jinja
{% <steps> %}
{% <step title="安装依赖"> %}
执行安装命令，支持完整 Markdown。
{% </step> %}

{% <step title="修改配置"> %}
编辑配置文件。
{% </step> %}
{% </steps> %}
```
{% endraw %}

- 外层 `steps`：`type` 选填，缺省时在 `title` 前显示自动序号；`type="timeline"` 时整组改用空心圆点时间线样式，适合写日期。块内容为一组 `step`（只放节点，之间留空行）。
- 内层 `step`：只有 `title` 一个参数，为节点标题，选填；缺省只渲染正文。
- 序号由 CSS 自动生成，不需要手写；时间线模式下整组不显示序号。
- 节点正文支持完整 Markdown，可嵌套其它块/行组件；`steps` 整体也可放进 `tab` / `column` 等组件，嵌套时各自的线、序号互不影响。
- 块组件不要缩进 4 个空格以上、节点之间保持空行，否则可能被 Markdown 当作代码块或并入段落。

`steps` 参数：

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `type` | 选填 | `timeline` 时整组显示时间线圆点样式；不传或为其他值时显示自动序号 |
| 块内容 | 必填 | 一组 `step`，之间留空行 |

`step` 参数：

| 参数 | 必填/选填 | 说明 |
| --- | --- | --- |
| `title` | 选填 | 节点标题，原样显示；缺省只显示正文 |
| 块内容 | 必填 | 节点正文，支持完整 Markdown，可嵌套其它块/行组件 |

**效果（默认序号）：**

{% <steps> %}
{% <step title="安装依赖"> %}
执行安装命令。
{% </step> %}

{% <step title="修改配置"> %}
编辑配置文件。

{% <note title="提示" color="tip"> %}
节点里可以嵌套 `note`。
{% </note> %}
{% </step> %}

{% <step title="重启服务"> %}
让配置生效。
{% </step> %}
{% </steps> %}

**效果（时间线，`steps type="timeline"`）：**

{% <steps type="timeline"> %}
{% <step title="2026-10-16，简单的记录"> %}
some text，支持完整 Markdown。
{% </step> %}

{% <step title="2026-10-17，简单的记录 2"> %}
some text
{% </step> %}
{% </steps> %}

## Wiki 章节

Wiki 根目录与项目由内容目录和导航标记共同决定：在指向 Wiki 根目录的 `[[extra.nav]]` 项上设置 `is_wiki = true`，根目录下的直接子目录自动成为项目。根目录路径可任意，下例使用 `content/docs/`（导航 `/docs/`）：

```text
content/docs/
├── _index.md          # Wiki 首页：template = "wiki/grid.html"，page_template = "wiki/page.html"
└── my-guide/
    ├── _index.md      # 项目首页：template = "wiki/doc.html"，page_template = "wiki/page.html"
    ├── 01-start.md
    └── 02-config.md
```

`content/docs/_index.md`：

```toml
+++
title = "Wiki"
description = "知识库 · 文档式布局"
sort_by = "date"
template = "wiki/grid.html"
page_template = "wiki/page.html"
transparent = false
+++
```

`content/docs/my-guide/_index.md`：

```toml
+++
title = "我的指南"
description = "一句话介绍这个项目，显示在 Wiki 列表的卡片摘要中。"
sort_by = "weight"
weight = 2
template = "wiki/doc.html"
page_template = "wiki/page.html"
+++
```

- 根目录的 `_index.md` 使用 `wiki/grid.html`，以双列卡片网格展示直接子目录（项目）与直接页面；卡片显示标题与摘要（最多 80 字符）。项目卡片优先使用目录的 `description`，没有时截断正文；直接页面卡片优先使用文章摘要或 `description`，加密文章不显示摘要。
- 项目首页 `_index.md` 使用 `wiki/doc.html`，其下文章自动使用 `wiki/page.html`。进入项目及其下级页面后，侧栏切换为专属 Wiki 导航：顶部是返回根目录按钮与项目切换器（点击项目标题或箭头都会展开，列出所有项目与「全部知识库」），下方是由内容目录自动生成的项目文章树；Wiki 根目录本身保留普通站点侧栏。
- 项目文章树中，带标题的子目录显示为可折叠分组（仅当前所在分支展开），无标题的中间目录平铺到上一级；条目序号由样式按顺序自动生成，标题开头的 `01 · ` 等手写序号会被隐藏，树不显示文章数量。
- 项目首页与文章页标题上方显示面包屑（Wiki 根目录 › 项目 › 分组 › 当前页面或栏目），由内容路径自动推导。
- Wiki 页面的右侧目录：文章页默认显示，单篇可用 `[extra] toc = false` 关闭；项目首页（`wiki/doc.html`）默认显示，可用 `[extra] toc = false` 关闭；全局由 `[extra.features].toc` 控制。
- 章节文章使用 `weight` 排序（`sort_by = "weight"`）；博客文章只看 `date`。
- 版式由文件位置、`_index.md` 的 `template` / `page_template` 与导航项的 `is_wiki = true` 决定，不要写 `extra.style`。
- **Wiki 章节不要设 `transparent = true`**：它会把子目录文章复制进祖先的 `.pages`，导致卡片或列表重复。
- Wiki 组件类名固定：`.wiki-grid` / `.wiki-card`（卡片网格）、`.wiki-switcher`（项目切换器）、`.wiki-tree`（项目文章树）、`.breadcrumbs`（面包屑），可在 `static/css/custom.css` 中覆盖。

> [!NOTE]
> Wiki 项目首页即 `_index.md` 是一个 Section，没有 `page.summary`，`<!-- more -->` 对它无效。
> 如需在 Wiki 列表中正常显示摘要，必须在 Front Matter 写 `description`；不写则回退为正文截断（最多 80 字符，会把正文一起显示）。

## 自定义样式

在站点根目录创建 `static/css/custom.css`，然后注入：

```toml
[extra.inject]
head = [
  { rel = "stylesheet", href = "/css/custom.css" },
]
```

示例：

```css
:root {
  --accent: #0ea5e9;
}
```
