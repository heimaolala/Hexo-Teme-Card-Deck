# Card Deck 🃏

[![Hexo](https://img.shields.io/badge/Hexo-7.x-blue?logo=hexo)](https://hexo.io)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)]()

一个以**扑克牌组**为核心隐喻的 Hexo 主题。每篇文章是一张卡牌，每个交互都映射到一个真实的卡牌动作——抽牌阅读、还牌返回、洗牌发现新内容。

## 效果预览

| 首页 | 文章卡牌 |
|------|---------|
| ![首页](./screenshots/首页.png) | ![文章卡牌](./screenshots/文章部分.png) |

| 文章内部 | 筹码游戏 |
|---------|---------|
| ![文章内部](./screenshots/文章内部.png) | ![筹码游戏](./screenshots/小游戏.png) |

---

## 目录

- [设计理念](#设计理念)
- [功能特性](#功能特性)
- [快速开始](#快速开始)
- [前置依赖](#前置依赖)
- [安装步骤](#安装步骤)
- [创建页面](#创建页面)
- [配置说明](#配置说明)
  - [个人信息](#个人信息)
  - [导航菜单](#导航菜单)
  - [社交链接](#社交链接)
  - [侧栏设置](#侧栏设置)
  - [搜索](#搜索)
  - [代码高亮](#代码高亮)
  - [评论系统](#评论系统)
  - [访问统计](#访问统计)
  - [筹码积分游戏](#筹码积分游戏)
  - [个人卡牌外观](#个人卡牌外观)
  - [导航栏花色](#导航栏花色)
  - [CDN 资源](#cdn-资源)
  - [动画开关](#动画开关)
- [颜色体系](#颜色体系)
- [文件结构](#文件结构)
- [浏览器兼容](#浏览器兼容)
- [本地开发](#本地开发)
- [常见问题](#常见问题)
- [贡献](#贡献)
- [许可证](#许可证)

---

## 设计理念

整个博客是一副牌。用户在"发牌"（浏览文章）、"抽牌"（进入阅读）和"洗牌"（返回首页）之间穿行。

| 卡牌动作 | 对应交互 | 动画效果 |
|---------|---------|---------|
| **抽牌 Draw** | 点击文章卡片进入阅读 | 卡片从网格飞出 → 翻转展开 → 变成全屏文章 |
| **还牌 Return** | 点击返回按钮 | 文章页面缩小 → 翻转回牌面 → 飞回原位置 |
| **洗牌 Reshuffle** | 点击首页 Logo | 所有卡片飞向中心 → 快速交错洗牌 → 重新发牌 |

### 三个核心交互原则

1. **前进与后退完全对称**：读者从哪来，回哪去
2. **每个动画都有意义**：不存在纯装饰动画
3. **橙色是香料，不是主菜**：仅用于 CTA 按钮和小面积强调

### 首页双阶段浏览

- **第一阶段（加载时）**：个人信息卡牌扇形展开，背景散落装饰筹码
- **第二阶段（向下滚动）**：进入文章卡片网格 + 左右侧栏

### 导航栏互动

- **页面顶部**：导航栏是横向桌面牌组
- **向下滚动**：导航栏脱离顶部，滑至视口底部（像玩家拿起牌组变为手牌）
- **当前页面指示**：当前导航牌微微上浮 + 橙色强调

---

## 功能特性

### 核心

- **双面文章卡片**：正面显示标题/日期/标签，背面显示摘要/分类（悬停翻转）
- **响应式布局**：桌面端文章网格 + 双栏侧栏；移动端单栏自适应
- **全文搜索**：导航栏搜索按钮唤出全屏搜索面板
- **深色代码块**：highlight.js 驱动，带行号和复制按钮
- **TOC 目录**：文章右侧自动生成目录，带一键返回顶部按钮
- **分页器**：首页/归档/分类/标签的智能分页

### 视觉

- **扑克牌花色装饰**：导航栏、侧栏标题、分隔线全部使用扑克花色符号
- **筹码积分游戏**：点击筹码翻牌赚积分（详见下方）
- **德州扑克牌型判定**：翻 5 张资料卡牌，判定牌型赢取奖励
- **烟花特效**：高积分/高牌型触发全屏粒子烟花 + 音效
- **滚动渐显动画**：文章卡片滚动到视口时从底部淡入

### 技术

- **MathJax 数学公式**：支持 LaTeX 公式渲染
- **不蒜子统计**：可选的独立访客数（UV）和页面浏览量（PV）统计
- **畅言评论**：可选的中文评论系统
- **无 jQuery**：纯原生 JavaScript，零框架依赖
- **CSS 自定义属性**：完整的设计变量系统，便于定制

---

## 快速开始

### 前置依赖

- **Hexo** ≥ 7.0
- **Node.js** ≥ 18
- 以下 Hexo 插件（按需安装）：
  - `hexo-generator-search` — 搜索功能（必装）
  - `hexo-generator-archive` — 归档页面
  - `hexo-generator-category` — 分类页面
  - `hexo-generator-tag` — 标签页面
  - `hexo-deployer-ftpsync` — FTP 部署（可选）
  - `hexo-deployer-git` — Git 部署（可选）

### 安装步骤

#### 方式一：Git 克隆（推荐）

```bash
cd your-hexo-blog
git clone https://github.com/yourname/hexo-theme-card-deck themes/card-deck
```

#### 方式二：下载 ZIP

从 GitHub 下载 ZIP，解压到 `themes/card-deck/` 目录。

#### 启用主题

编辑博客根目录的 `_config.yml`：

```yaml
theme: card-deck
```

#### 安装搜索插件

```bash
npm install hexo-generator-search --save
```

在博客 `_config.yml` 中添加：

```yaml
search:
  path: search.json
  field: all
  content: true
```

#### 配置主题

将 `themes/card-deck/_config.yml` 复制到博客根目录，重命名为 `_config.card-deck.yml`，然后按需修改。

> **配置优先级**：`_config.card-deck.yml` > `themes/card-deck/_config.yml`。推荐使用前者，主题更新时不会被覆盖。

---

### 创建页面

主题默认包含以下页面，需要手动创建：

```bash
# 关于页面
npx hexo new page about

# 友链页面
npx hexo new page links

# 分类页面
npx hexo new page categories

# 标签页面
npx hexo new page tags
```

编辑 `source/categories/index.md`，在 Front Matter 中添加 `type: categories`：

```yaml
---
title: 分类
date: 2025-01-01 00:00:00
type: categories
---
```

编辑 `source/tags/index.md`，添加 `type: tags`：

```yaml
---
title: 标签
date: 2025-01-01 00:00:00
type: tags
---
```

---

## 配置说明

以下是 `_config.card-deck.yml`（或 `themes/card-deck/_config.yml`）中所有配置项的详细说明。

### 个人信息

显示在首页个人资料卡牌上。5 张卡牌分别为：身份、学校、专业、位置、状态。

```yaml
author: Your Name           # 你的名字或昵称（身份卡牌）
avatar: /img/avatar.svg     # 头像路径，支持相对路径或完整 URL
status: ''                  # 个人状态文字，留空不显示
school: ''                  # 学校名称，留空不显示
major: ''                   # 专业名称，留空不显示
location: ''                # 所在地，如"北京·海淀"
```

> 头像图片可以放在 `source/img/` 目录下，也可以通过 `avatar: https://example.com/avatar.png` 使用外部图片。

### 导航菜单

```yaml
menu:
  首页: /
  分类: /categories
  标签: /tags
  存档: /archives
  友链: /links
  关于: /about
```

- key 为显示文字，value 为 URL 路径
- 可增删改任意菜单项
- 新增菜单项需先创建对应页面

### 社交链接

显示在左侧栏"联系"区块和页脚。

```yaml
social:
  Github:
    icon: github            # Font Awesome 图标名
    url: https://github.com/yourname
  Email:
    icon: mail
    url: mailto:you@example.com
```

支持的 icon 值（对应 Font Awesome 6 的 `fab fa-*` 图标类）：
| icon 值 | 图标 | 用途 |
|---------|------|------|
| `github` | GitHub | 代码仓库 |
| `mail` | 信封 | 邮箱（url 需用 `mailto:` 前缀） |
| `twitter` | Twitter/X | 社交媒体 |
| `rss` | RSS | RSS 订阅 |
| `weixin` | 微信 | 微信 |

如需其他图标，查找 [Font Awesome 图标库](https://fontawesome.com/icons)，使用图标名即可。

### 侧栏设置

```yaml
sidebar:
  news_title: 新闻              # 左侧栏新闻区块标题
  recent_title: 最新文章         # 左侧栏最新文章区块标题
  recent_posts_count: 3         # 最新文章显示数量
  contact_title: 联系            # 左侧栏联系区块标题
  categories_title: 分类         # 右侧栏分类区块标题
  tags_title: 标签               # 右侧栏标签区块标题
  more_text: 查看更多 →          # 查看更多链接文字
  categories_limit: 8           # 分类最多显示条数
  tags_limit: 30                # 标签最多显示个数
```

### 新闻/公告

```yaml
news: ''   # 留空不显示。示例："新主题上线，欢迎体验！"
```

支持 HTML 标签。留空则左侧栏不显示新闻区块。

### 页面标题文字

```yaml
page_titles:
  archive: 存档
  archive_count_suffix: 篇文章    # 如 "20篇文章"
  categories: 分类
  tags: 标签
  category_count_suffix: 篇       # 如 "5篇"
  tag_count_suffix: 篇
```

### 导航按钮文字

```yaml
nav:
  back_home: 返回首页
  back_previous: 返回上一页
  back_home_alt: 返回主页          # 分隔线下方
  scroll_down: 向下翻阅            # 个人卡牌区分隔线
  search_label: 搜索
  search_tooltip: 搜索
  article: 文章                    # 文章列表区标题
```

### 文章页面

```yaml
post:
  category_label: '分类:'          # 文章底部分类标签前文字
  toc_title: 目录                  # TOC 侧栏标题
```

### 搜索面板文字

```yaml
search:
  placeholder: 搜索文章...
  loading_text: 索引加载中...
  no_results_text: 没有找到相关文章
  category_label: '分类：'
  tag_label: '标签：'
```

### 代码高亮

代码块使用 highlight.js，CDN 主题 CSS 在 [CDN 资源](#cdn-资源) 中配置。

```yaml
code:
  copy_label: 复制                # 复制按钮文字
  copied_label: 已复制            # 复制成功后的文字
```

### 评论系统

当前支持 [畅言](http://changyan.kuaizhan.com/) 评论。

```yaml
comment:
  enable: false                   # 是否启用
  type: changyan
  app_id: ''                      # 畅言 APP ID
  conf: ''                        # 畅言 CONF 密钥
```

> 在畅言官网注册应用后，在"安装代码"中获取 APP ID 和 CONF。填入后设置 `enable: true` 即可。

### 访问统计

使用[不蒜子](https://busuanzi.ibruce.info/)统计。

```yaml
busuanzi: false   # true = 启用。启用后页脚显示 UV 和 PV
```

### 筹码积分游戏

这是主题的特色互动功能：首页散落着筹码，点击翻开随机获得积分。

#### 积分系统

```yaml
game:
  score_label: 筹码积分            # 积分显示器标签
  flip_base_cost: 50              # 翻资料卡牌的首次费用
  flip_cost_increment: 25         # 连翻同一张时的费用增幅
  fireworks_threshold: 250        # 触发烟花的积分阈值
```

连翻同一张资料卡牌的费用变化：50 → 75 → 100 → 125 ……，翻其他卡牌时费用重置为初始值。

#### 筹码面额

```yaml
chip_denominations:
  - { v: '1', w: 35 }
  - { v: '5', w: 28 }
  - { v: '10', w: 18 }
  - { v: '25', w: 10 }
  - { v: '50', w: 6 }
  - { v: '100', w: 2 }
  - { v: '500', w: 1 }
```

- `v` = 面额（积分值）
- `w` = 权重（越大越容易出现）
- 概率 = 该面额权重 / 所有权重总和（以上总权重 = 100，即百分比）

> 500 面额出现概率为 1%，翻到时会触发全网烟花特效。

#### 牌型奖励

翻完 5 张资料卡牌后，系统自动判定德州扑克牌型并给予奖励：

```yaml
hands:
  - { name: 皇家同花顺, bonus: 1000, fireworks: true }
  - { name: 同花顺,     bonus: 600,  fireworks: true }
  - { name: 四条,       bonus: 400,  fireworks: true }
  - { name: 葫芦,       bonus: 250,  fireworks: true }
  - { name: 同花,       bonus: 180,  fireworks: false }
  - { name: 顺子,       bonus: 150,  fireworks: false }
  - { name: 三条,       bonus: 100,  fireworks: false }
  - { name: 两对,       bonus: 60,   fireworks: false }
  - { name: 一对,       bonus: 25,   fireworks: false }
  - { name: 高牌,       bonus: 0,    fireworks: false }
```

- `bonus` = 额外奖励积分
- `fireworks` = 是否触发烟花 + 音效

#### 提示文字

积分不足时和连翻同一张牌时的随机俏皮提示：

```yaml
witty_messages:
  insufficient:         # 积分不足（{cost} 被替换为实际所需积分）
    - '筹码积分不足{cost}～翻翻筹码赚点积分吧！'
    - '手头有点紧？场上筹码在向你招手～'
    # ... 可添加更多

  escalation:           # 连翻递增（{count}=已翻次数，{cost}=当前费用）
    - '同一张牌越翻越贵哦，换一张翻只要50～'
    - '这张牌已经翻了{count}次，费用涨到{cost}了～'
    # ... 可添加更多
```

#### 游戏规则面板

```yaml
rules:
  title: 筹码赌桌玩法
  section1_title: 筹码翻牌
  section1_text: 点击场上的筹码翻开它们...  # 支持 HTML
  section2_title: 德州扑克
  section2_text: 点击五张资料卡牌...        # %d 会被自动替换为费用数值
  section3_title: 牌型奖励
  fireworks_note: '🎉 = 触发礼花+音效...'
```

### 个人卡牌外观

控制首页 5 张个人资料卡牌的花色符号和牌面点数。

```yaml
personal_cards:
  labels:
    state: 状态
    location: 位置
    identity: 身份
    school: 学校
    major: 专业

  suits:                  # 左上角花色
    state: '&#9824;'      # ♠ 黑桃
    location: '&#9829;'   # ♥ 红心
    identity: '&#127154;' # 🃚 特殊
    school: '&#9826;'     # ♢ 方块
    major: '&#9823;'      # ♣ 梅花

  ranks:                  # 右上角点数
    state: '&#9730;'      # ☂
    location: J           # J
    identity: A           # A (Ace)
    school: K             # K (King)
    major: Q              # Q (Queen)

  back_patterns:          # 卡牌背面花色（悬停时显示）
    state: '&#9824;'
    location: '&#9829;'
    identity: '&#127154;'
    school: '&#9826;'
    major: '&#9823;'
```

常用扑克花色符号：

| 代码 | 符号 | 名称 |
|------|------|------|
| `&#9824;` | ♠ | 黑桃 Spade |
| `&#9829;` | ♥ | 红心 Heart |
| `&#9827;` | ♣ | 梅花 Club |
| `&#9830;` | ♦ | 方块 Diamond |
| `&#9822;` | ♤ | 黑桃轮廓 |
| `&#127154;` | 🃚 | 骑士牌 |

### 导航栏花色

每个导航菜单项在导航牌组中的花色和强调色。

```yaml
nav_suits:
  首页: { sym: '&#9824;', color: '#2D2A26' }
  文章: { sym: '&#9830;', color: '#E8783B' }
  分类: { sym: '&#9827;', color: '#2D2A26' }
  标签: { sym: '&#9830;', color: '#D64045' }
  存档: { sym: '&#9829;', color: '#D64045' }
  友链: { sym: '&#9822;', color: '#5B8C7A' }
  关于: { sym: '&#9730;', color: '#E8783B' }
```

- `sym` = 导航卡牌左上角的花色符号
- `color` = 激活/悬浮时的强调色

### CDN 资源

主题使用 CDN 加载部分资源，可以替换为其他镜像或本地路径。

```yaml
cdn:
  highlight_css: https://cdn.jsdelivr.net/npm/highlight.js@11/styles/github.css
  fontawesome: https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6/css/all.min.css
  mathjax: https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js
```

- `highlight_css`：代码高亮主题 CSS。可替换为 `atom-one-dark.css`、`monokai.css` 等
  - 所有可用主题：[highlight.js/demo](https://highlightjs.org/static/demo/)
- `fontawesome`：图标库。如果不需要社交图标可删除对应 CSS 引用
- `mathjax`：数学公式渲染。不需要公式可删除

### 动画开关

```yaml
animation:
  card_fan_out: true    # 首页个人卡牌扇形展开动画
  scroll_reveal: true   # 文章卡片滚动渐显动画
  card_draw: true       # 点击文章卡片时的抽牌过渡动画
```

- 全部设为 `false` 即为极简模式，无动画
- 低性能设备建议关闭 `card_fan_out` 和 `scroll_reveal`

---

## 颜色体系

| 角色 | 色值 | 用途 |
|------|------|------|
| 奶白底 | `#FEFAF6` | 页面背景 |
| 卡片白 | `#FFFFFF` | 内容卡片表面 |
| 正文黑 | `#2D2A26` | 正文文字（暖黑不刺眼） |
| 辅助灰 | `#8B8680` | 日期、标签、次要文字 |
| 主橙色 | `#E8783B` | 按钮、链接（小面积使用） |
| 橙浅色 | `#FDE8DA` | 标签背景、hover 高亮 |
| 鼠尾绿 | `#5B8C7A` | 极小面积撞色点缀 |

### 配色原则

- **橙色是香料，不是主菜**——仅小面积用于 CTA 按钮、链接 hover、标签
- **鼠尾绿是点缀**——用于分隔线、图标等需要"破局"的地方
- **白色和奶白承载内容**——大面积阅读区保持干净
- **暖黑文字**——`#2D2A26` 而非纯黑 `#000`，长时间阅读更舒适

如需自定义颜色，修改 `themes/card-deck/source/css/style.css` 中 `:root` 块内的 CSS 变量即可。

---

## 文件结构

```
themes/card-deck/
├── _config.yml                  # 主题配置文件（所有可配置项均有注释）
├── layout/
│   ├── layout.ejs               # 基础 HTML 框架（站点壳）
│   ├── index.ejs                # 首页（个人卡牌 + 文章网格 + 规则面板）
│   ├── post.ejs                 # 文章详情页（含 TOC 侧栏）
│   ├── page.ejs                 # 静态页面（关于、友链等）
│   ├── archive.ejs              # 归档列表页
│   ├── category.ejs             # 单个分类的文章列表
│   ├── categories.ejs           # 所有分类的汇总
│   ├── tag.ejs                  # 单个标签的文章列表
│   ├── tags.ejs                 # 所有标签的汇总
│   └── _partial/
│       ├── head.ejs             # <head> 区域（meta、CSS、SEO）
│       ├── nav-deck.ejs         # 导航牌组组件
│       ├── personal-cards.ejs   # 个人资料卡牌 + 筹码
│       ├── article-card.ejs     # 单篇文章卡片（双面）
│       ├── sidebar.ejs          # 右侧栏（分类 + 标签云）
│       ├── footer.ejs           # 页脚（版权、统计）
│       └── pagination.ejs       # 分页组件
└── source/
    ├── css/
    │   └── style.css            # 完整样式表（~3000 行，CSS 变量体系）
    ├── js/
    │   └── main.js              # 交互脚本（~1700 行）
    │       · 卡牌翻转/飞入动画
    │       · 筹码翻牌 + 积分计算
    │       · 德州扑克牌型判定
    │       · 烟花粒子特效
    │       · 搜索面板
    │       · 滚动联动（导航栏切换、渐显动画）
    └── img/
        ├── avatar.svg            # 默认头像占位符
        └── favicon.svg           # 默认网站图标
```

---

## 浏览器兼容

| 浏览器 | 最低版本 | 备注 |
|--------|---------|------|
| Chrome | 88+ | 推荐 |
| Firefox | 85+ | 推荐 |
| Safari | 14+ | 部分动画效果略不同 |
| Edge | 88+ | 与 Chrome 内核相同 |

核心依赖：CSS Grid、Flexbox、CSS Custom Properties、IntersectionObserver、CSS Flip Animation。

---

## 本地开发

本仓库同时是一个可运行的 Hexo 博客，用于主题开发和预览。

```bash
# 克隆仓库
git clone https://github.com/yourname/hexo-theme-card-deck
cd hexo-theme-card-deck

# 安装依赖
npm install

# 清理并构建
npx hexo clean && npx hexo generate

# 启动开发服务器
npx hexo server
```

打开 `http://localhost:4000/` 预览效果。编辑主题文件后刷新浏览器即可看到变化（Hexo server 会自动重新生成）。

### 调试

- 搜索功能需要在浏览器中加载 `search.json`，如果 404，请确认安装了 `hexo-generator-search` 插件
- 首页筹码积分数据存储在浏览器的 `localStorage` 中，清除站点数据可重置积分
- 烟花特效依赖 `Canvas` API，确认浏览器支持

---

## 常见问题

<details>
<summary><strong>Q: 评论系统怎么换成其他的？</strong></summary>

目前主题只内置了畅言评论。如需使用 Valine、Waline、Giscus 等其他评论系统，可以：
1. 将 `comment.enable` 设为 `false` 关闭内置评论
2. 在 `layout/_partial/head.ejs` 或 `layout/post.ejs` 中自行插入第三方评论代码
</details>

<details>
<summary><strong>Q: 搜索提示"索引加载中"一直不消失？</strong></summary>

确认已安装 `hexo-generator-search`，并在博客 `_config.yml` 中添加了搜索配置。重新执行 `hexo clean && hexo generate` 后，检查 `public/search.json` 是否存在。
</details>

<details>
<summary><strong>Q: 能关闭首页的筹码积分游戏吗？</strong></summary>

可以。在 `themes/card-deck/layout/index.ejs` 中注释掉 `_partial/personal-cards` 中的筹码相关代码，或者在 `themes/card-deck/source/js/main.js` 中注释掉筹码初始化逻辑。后续版本会考虑加入游戏开关配置项。
</details>

<details>
<summary><strong>Q: 如何更换代码高亮主题？</strong></summary>

修改主题配置中的 `cdn.highlight_css` 为其他 highlight.js 主题的 CDN 链接。例如：
- `atom-one-dark.css` — 暗色背景
- `monokai.css` — Monokai 风格
- `vs.css` — Visual Studio 风格

完整的主题列表：https://highlightjs.org/static/demo/
</details>

<details>
<summary><strong>Q: 头像不显示怎么办？</strong></summary>

1. 确认图片路径正确。相对路径 `/img/xxx.svg` 对应博客 `source/img/` 目录
2. 如果用外部 URL，确保 `avatar` 填写完整地址（如 `https://example.com/avatar.png`）
3. 确认 `hexo generate` 将图片复制到了 `public/img/` 目录
</details>

<details>
<summary><strong>Q: 如何自定义配色？</strong></summary>

编辑 `themes/card-deck/source/css/style.css`，在文件开头找到 `:root` 块，修改其中的 CSS 变量值。主要变量：

```css
:root {
  --color-bg: #FEFAF6;         /* 页面背景 */
  --color-surface: #FFFFFF;    /* 卡片表面 */
  --color-text: #2D2A26;       /* 正文文字 */
  --color-secondary: #8B8680;  /* 辅助文字 */
  --color-primary: #E8783B;    /* 主强调色 */
  --color-highlight: #FDE8DA;  /* 高亮背景 */
  --color-contrast: #5B8C7A;   /* 撞色点缀 */
}
```

修改后执行 `hexo clean && hexo generate` 生效。
</details>

---

## 贡献

欢迎提交 Issue 和 Pull Request！

- 发现 Bug → 提交 [Issue](https://github.com/yourname/hexo-theme-card-deck/issues)
- 有新功能想法 → 提交 Issue 讨论
- 想贡献代码 → Fork 后提交 PR

---

## 许可证

[MIT License](./LICENSE)
