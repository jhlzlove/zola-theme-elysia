---
title: 主题组件 snippets
date: 2026-09-30
weight: 2
description: 把 Elysia 的组件语法做成编辑器代码片段，在 .md 里敲前缀就能展开成完整骨架。
---

Elysia 组件分两种：块组件 {% raw %}`{% <note> %}…{% </note> %}`{% endraw %}，行内组件 {% raw %}`{{ <image … /> }}`{% endraw %}。

下面的片段**只对 Markdown 文件生效**：在 `.md` 里输入前缀（如 `note`、`letter`、`steps`），就会展开成完整骨架，按 Tab 键跳到下一个参数。

## 片段一览

| 前缀 | 展开为 | 形态 |
| --- | --- | --- |
| `note` | 提示块，5 种颜色 | 块 |
| `poetry` | 诗词，按空行分段 | 块 |
| `letter` | 信件，含称呼和落款 | 块 |
| `steps` | 步骤列表，自动序号 | 块 |
| `tabs` | 标签页，一个面板 | 块 |
| `columns` | 两列卡片 | 块 |
| `gallery` | 照片墙，一张占位图 | 块 |
| `image` | 单张图片，可左右浮动 | 行内 |
| `video` | B 站 / YouTube / 本地视频 | 行内 |
| `friends` | 友链卡片组 | 行内 |
| `links` | 链接卡片集合 | 行内 |
| `icon` | 站内图标 | 行内 |

完整参数与更多示例见 [05 · Markdown 与组件](@/wiki/guide/05-markdown-components.md)。

## 配置 JSON

VS Code 与 Zed 使用同一套片段 schema（`prefix` + `body` + `description`），所以配置只有一份，区别只在「文件放哪儿」：

{% raw %}
```json
{
  "Elysia · note 提示块": {
    "prefix": "note",
    "body": [
      "{% <note title=\"${1:提示}\" color=\"${2|note,tip,important,warning,caution|}\"> %}",
      "${3:正文，支持完整 Markdown}",
      "{% </note> %}"
    ],
    "description": "提示块，5 种颜色"
  },
  "Elysia · poetry 诗词": {
    "prefix": "poetry",
    "body": [
      "{% <poetry title=\"${1:题目}\" author=\"${2:作者}\"> %}",
      "${3:第一句}",
      "${4:第二句}",
      "",
      "${5:下一段}",
      "{% </poetry> %}"
    ],
    "description": "诗词，空行分段"
  },
  "Elysia · letter 信件": {
    "prefix": "letter",
    "body": [
      "{% <letter author=\"${1:Elysia}\" date=\"${2:2026-11-15}\" salutation=\"${3:亲爱的朋友：}\"> %}",
      "${4:见字如面。}",
      "{% </letter> %}"
    ],
    "description": "信件，含称呼和落款"
  },
  "Elysia · steps 步骤": {
    "prefix": "steps",
    "body": [
      "{% <steps> %}",
      "{% <step title=\"${1:步骤标题}\"> %}",
      "${2:步骤内容}",
      "{% </step> %}",
      "{% </steps> %}"
    ],
    "description": "步骤列表，自动序号"
  },
  "Elysia · tabs 标签页": {
    "prefix": "tabs",
    "body": [
      "{% <tabs> %}",
      "{% <tab title=\"${1:bash}\"> %}",
      "${2:面板内容}",
      "{% </tab> %}",
      "{% </tabs> %}"
    ],
    "description": "标签页，一个面板"
  },
  "Elysia · columns 多列": {
    "prefix": "columns",
    "body": [
      "{% <columns> %}",
      "{% <column width=\"1\"> %}",
      "${1:左列}",
      "{% </column> %}",
      "",
      "{% <column width=\"1\"> %}",
      "${2:右列}",
      "{% </column> %}",
      "{% </columns> %}"
    ],
    "description": "两列卡片"
  },
  "Elysia · gallery 照片墙": {
    "prefix": "gallery",
    "body": [
      "{% <gallery style=\"${1|grid,masonry,justified|}\" size=\"${2:220}\"> %}",
      "![${3:图片说明}](${4:/images/pic.jpg})",
      "{% </gallery> %}"
    ],
    "description": "照片墙，一张占位图"
  },
  "Elysia · image 图片": {
    "prefix": "image",
    "body": [
      "{{ <image src=\"${1:/images/pic.jpg}\" alt=\"${2:说明}\" caption=\"${3:图注}\" position=\"${4|center,left,right|}\" /> }}"
    ],
    "description": "单张图片，可左右浮动"
  },
  "Elysia · video 视频": {
    "prefix": "video",
    "body": [
      "{{ <video bilibili=\"${1:BV1xx411c7mD}\" caption=\"${2:说明}\" /> }}"
    ],
    "description": "B 站 / YouTube / 本地视频"
  },
  "Elysia · friends 友链": {
    "prefix": "friends",
    "body": [
      "{{ <friends group=\"${1:default}\" /> }}"
    ],
    "description": "友链卡片组"
  },
  "Elysia · links 链接集合": {
    "prefix": "links",
    "body": [
      "{{ <links group=\"${1:github}\" /> }}"
    ],
    "description": "链接卡片集合"
  },
  "Elysia · icon 图标": {
    "prefix": "icon",
    "body": [
      "{{ <icon name=\"${1:github}\" /> }}"
    ],
    "description": "站内图标"
  }
}
```
{% endraw %}

- `body` 是 JSON 数组，一行一个字符串，展开后每行一条；
- `${1:提示}` 是带默认值的制表位，`${2|note,tip|}` 是可选列表，Tab / Shift+Tab 前后跳；
- 字符串里的双引号必须转义成 `\"`，否则 JSON 无效。

## vscode

片段文件名决定了作用语言，所以命名为 `markdown.json` 就只对 `.md` 生效：

- 用户级（推荐）：命令面板 `Snippets: Configure Snippets` → 选 `markdown`，把上面的 JSON 粘进去；
  等价路径是 `%APPDATA%\Code\User\snippets\markdown.json`（macOS 为 `~/Library/Application Support/Code/User/snippets/markdown.json`）
- 工作区级：在仓库根建 `.vscode/elysia.code-snippets`，内容相同，但需要给每个条目补一行 `"scope": "markdown"`，否则所有语言都会出现这些前缀。

保存后新开一个 `.md` 文件即可生效，不需要重启。

## zed

Zed 读同一份 JSON，`prefix` / `body` / `description` 与 VS Code 完全一致，`${1:…}` 制表位同样有效：

- 按语言（推荐）：`~/.config/zed/snippets/markdown.json`（Windows 为 `%APPDATA%\Zed\snippets\markdown.json`）
- 全局：`~/.config/zed/snippets.json`，所有语言都会出现这些前缀，一般不推荐。

Zed 按文件所在目录/文件名判定语言，所以 JSON 里不需要 `scope` 字段，原样粘贴即可。

## 注意事项

- **块组件必须成对**：{% raw %}`{% <note> %}…{% </note> %}`{% endraw %} 由片段一并生成，别只删一半；`tabs` / `columns` / `steps` 内部同理。
- **两种形态别混用**：块组件用 {% raw %}`{% <tabs> %}…{% </tabs> %}`{% endraw %} 且必须闭合；行内组件用 {% raw %}`{{ <image … /> }}`{% endraw %}，双花括号 + 结尾斜杠，不要闭合标签。
- **演示语法时要包 raw**：在正文里展示组件写法本身，要用 Tera 的 raw 区块（raw / endraw 标签）包住，否则会被当成真实组件渲染；真正写内容时不要包。
- **别缩进 4 个空格以上**：块组件内容缩进过深会被 Markdown 当成代码块。
- 片段展开的是**组件本身**，不是示例，所以不要在外层再套 raw 区块。
