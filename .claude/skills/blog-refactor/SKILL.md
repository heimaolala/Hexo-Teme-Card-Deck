---
name: blog-refactor
description: |
  Use this skill whenever the user talks about their blog - redesigning, refactoring, beautifying, 
  changing the theme, modifying layout/styles, adding features, building, deploying, or discussing 
  the blog in any way. This blog is a Hexo-based personal tech blog at D:\myBlog\cc_Blog.
  
  TRIGGER: blog redesign, blog美化, 博客重构, 博客样式, hexo theme, blog deploy, 博客部署,
  博客配色, 博客布局, blog layout, 博客动画, blog animation. Even if the user just mentions 
  "blog" in passing, invoke this skill to check if it applies.
---

# Blog Refactor & Deploy Skill

This skill guides the complete redesign and deployment of the user's Hexo blog. The blog is at `D:\myBlog\cc_Blog`.

## CRITICAL RULES

1. **NEVER modify any file under `source/_posts/`** — these are the blog articles. They are sacred. Do not touch them.
2. **NEVER modify `source/about/` or `source/links/` content** — only their rendering/layout may change.
3. **Do NOT modify the Icarus theme** at `themes/icarus/`. We're building fresh, not patching the old theme.
4. **Hexo CLI must keep working.** After refactoring, `hexo g` (generate), `hexo s` (server), and `hexo d` (deploy) must all function exactly as before. Do not change `_config.yml`'s core structure or `package.json` scripts. Only change `theme:` in `_config.yml` and add a `_config.<new-theme>.yml`.
5. After every change that affects visual output, **run `hexo server` and preview in browser** before claiming success.

## Project Context

| Item | Detail |
|------|--------|
| Blog path | `D:\myBlog\cc_Blog` |
| Framework | Hexo 7.3.0 |
| Current theme | Icarus (to be replaced) |
| Theme directory | `themes/icarus/` |
| Theme layout engine | Inferno JSX (the old theme) |
| CSS preprocessor | Stylus |
| Content | 28 posts about data science/ML in `source/_posts/` |
| Pages | `about/`, `links/` |
| URL | http://www.heimaolala.top |
| Author | heimaolala |
| Language | zh-CN |
| Deploy type | FTP (`hexo-deployer-ftpsync`) |
| Deploy host | hk2.panel.net.cn (see `_config.yml` for full FTP config) |

## Hexo Theme Architecture (for building from scratch)

When creating a new theme, Hexo expects this structure inside `themes/<name>/`:

```
themes/<name>/
├── _config.yml          # Theme default config (optional)
├── layout/              # Template files (EJS or JSX)
│   ├── layout.ejs       # Base layout wrapper (or layout.jsx)
│   ├── index.ejs        # Homepage
│   ├── post.ejs         # Article page
│   ├── page.ejs         # Static pages (about, links)
│   ├── archive.ejs      # Archive page
│   ├── category.ejs     # Category listing
│   ├── tag.ejs          # Tag listing
│   └── _partial/        # Reusable partials
│       ├── head.ejs     # <head> section
│       ├── header.ejs   # Navbar/site header
│       ├── footer.ejs   # Site footer
│       ├── sidebar.ejs  # Sidebar
│       ├── pagination.ejs
│       └── ...
├── source/              # Static assets
│   ├── css/             # Stylesheets (CSS or Stylus .styl)
│   │   └── style.styl
│   ├── js/              # JavaScript
│   │   └── main.js
│   └── img/             # Images
└── languages/           # i18n files (optional)
    └── zh-CN.yml
```

**Hexo template variables** available in EJS:
- `config` — Hexo `_config.yml` values
- `theme` — Theme `_config.yml` values
- `page` — Current page data (title, content, date, tags, categories, etc.)
- `site` — Global site data (`site.posts`, `site.categories`, `site.tags`, `site.pages`)
- `url_for(path)` — URL helper
- `__('key')` — i18n helper

**Key EJS patterns:**
```ejs
<!-- Iterate posts -->
<% site.posts.each(function(post) { %>
  <a href="<%= url_for(post.path) %>"><%= post.title %></a>
<% }) %>

<!-- Page content -->
<%- page.content %>

<!-- Include partial -->
<%- partial('_partial/head') %>
```

## Finalized Design (agreed with user)

### Core Metaphor: Card Deck (卡牌系统)

The entire blog is a card deck. Every article is a card. Every interaction maps to a card action.

### Color Palette

```
奶白底 (Background)   #FEFAF6    页面背景
卡片白 (Surface)      #FFFFFF    内容卡片
正文黑 (Text)         #2D2A26    正文，不纯黑带暖色
辅助灰 (Secondary)    #8B8680    日期、标签、次要文字
主橙色 (Primary)      #E8783B    按钮、链接、强调（仅小面积使用）
橙浅色 (Highlight)    #FDE8DA    标签背景、hover 高亮
鼠尾绿 (Contrast)     #5B8C7A    极小面积撞色点缀
```

Orange is a HIGH-CONTRAST color on cream. Use only for: buttons, link hovers, small tags, thin accents (2-3px lines, scroll progress bar). Never use orange as a large background area.

### Global Navigation Model

```
               洗牌重发 (reshuffle)
    ┌─────────── 首页 ◄────────────┐
    │                              │
    ▼                              │
┌───────┐ 打出(draw) ┌──────┐ 返回 ┌──┴───┐
│ 手牌   │ ────────► │ 页面  │ ────► │ 手牌   │
│(底部导航)│          │(展开牌)│      │(原位置)│
└───────┘           └──────┘       └──────┘
                    │               ▲
                    └──返回(return)──┘
                    牌飞回原位
```

### Three Core Interaction Rules

| Action | Animation |
|--------|-----------|
| **Draw (enter page/post)** | Card flies from hand area → to content center → flips & expands into page |
| **Return (go back)** | Current page shrinks → flips back to card face → flies back to original position |
| **Reshuffle (click "Home")** | All cards fly to center → rapid interleave shuffle → redeal to default positions |

Forward and backward are fully symmetric, reversible actions. Users return the same way they came.

### Homepage Structure

**Section 1: Personal Info Cards (top)**
4-5 cards fanning out from center on page load, showing personal info:

| Card | Content | Icon |
|------|---------|------|
| Identity | heimaolala | 👤 |
| School | 北京邮电大学 | 🏫 |
| Major | 数据科学与大数据技术 | 📊 |
| Location | 北京·海淀 | 📍 |
| Status | "休学修炼中" | 🃏 |

Card face: info. Card back (hover): unified deck pattern.

**Section 2: Article Card Grid**
After scrolling past info cards, article cards dealt into a responsive grid. Each card shows: title, date, summary snippet, tags.

### Navbar Interaction

- **At top of page**: Navbar as a horizontal deck spread at the very top (desktop deck position)
- **On scroll down**: Navbar detaches from top and slides down to bottom of viewport (like a reader picking up the deck and holding it as a hand of cards)
- **Click a nav card**: Card "draws" from hand — flies upward to center, flips, expands into the target page
- **Click different nav items**: Each has its own "throw angle" — categories fly left, tags fly right, etc.
- **Return**: Page collapses back to card, flies back to its exact original position in the hand
- **Current page indicator**: The active nav card floats slightly above others + orange accent color

### Article Interaction

- **Click article card**: Card draws from grid, expands into full article page
- **Back button / click away**: Article page shrinks back to card, returns to its grid position
- **Hover**: Card lifts slightly, subtle shadow deepens, card "back" peaks through as a color edge

### Design Principles

- **Distinctive but not flashy** — the card metaphor IS the character, no extra decoration needed
- **Animation serves the metaphor** — every animation maps to a real card action
- **Orange is a spice, not a sauce** — used sparingly for CTAs and accents
- **Typography does the heavy lifting** — Chinese-optimized, comfortable reading rhythm

## Workflow

### Phase 1: Exploration & Audit

Before touching any code:

1. **Inventory content**: Run `ls source/_posts/` and read a few posts to understand content types (tutorials, notes, projects).
2. **Check current deploy config**: Read `_config.yml` → `deploy` section. Note the FTP credentials and remote path.
3. **Check current pages**: Read `source/about/index.md` and `source/links/index.md` to understand what pages exist.
4. **Report findings** to the user: article count, categories, page types, deploy target.

### Phase 2: Design Discussion

**DO NOT start coding yet.** Discuss with the user:

1. **Visual reference**: Ask if they have blogs/sites they admire. Can show examples.
2. **Color palette**: Propose 2-3 curated color schemes. Let user pick or iterate.
3. **Layout preference**: Single-column (focused reading) vs multi-column (sidebar). Card grid vs list for homepage.
4. **Typography**: Propose font stacks (system fonts vs Google Fonts vs Chinese-optimized options like LXGW WenKai).
5. **Animation level**: Subtle vs lively vs minimal.
6. **Must-have features**: What parts must be in the first version? (e.g., comments, search, dark mode, TOC, code highlighting)

Present these as concrete choices with visual descriptions (not abstract questions). E.g., "Here are 3 color palette options: (1) Warm amber + dark navy for a cozy reading feel, (2) Cool slate + teal for a crisp modern look, (3) ..."

### Phase 3: Implementation

Once design is decided:

1. **Create the new theme**:
   - Create `themes/<new-name>/`with the full structure
   - Write `_config.yml` for theme-level config
   - Build `layout/layout.ejs` as the base wrapper
   - Build all page templates
   - Create `source/css/style.styl` (or plain CSS) with the full design system
   - Create `source/js/main.js` for interactions

2. **Switch to new theme**: Update `theme:` in `_config.yml` to point to the new theme.

3. **Mirror necessary config**: Create/update `_config.<new-name>.yml` in the project root with theme-specific settings.

4. **Test locally**: `npm run server` and verify:
   - Homepage renders with posts
   - Article pages render correctly
   - About/Links pages work
   - Archive/Category/Tag pages work
   - Search works (if implemented)
   - Comments load (if kept)
   - Mobile responsive check

### Phase 4: Deploy

1. **Clean build**: `npm run clean && npm run build`
2. **Verify build output**: Check `public/` folder has the expected HTML.
3. **Deploy**: `npm run deploy`
4. **Verify live**: Open http://www.heimaolala.top and check key pages.
5. **Report result** to user.

## Implementation Notes

### CSS Architecture

Use modern CSS: CSS custom properties for theming, CSS Grid + Flexbox for layout, `@media` queries for responsiveness. Prefer vanilla CSS or Stylus (already a dependency).

Design system structure:
```css
:root {
  /* Colors */
  --color-primary: ...;
  --color-bg: ...;
  --color-text: ...;
  /* Typography */
  --font-sans: ...;
  --font-mono: ...;
  /* Spacing */
  --space-xs: ...;
  --space-sm: ...;
  /* etc */
}
```

### JavaScript

Keep it vanilla JS. No jQuery. Lightweight. Use:
- `IntersectionObserver` for scroll animations
- CSS transitions for hover effects
- Optional: minimal smooth page transitions

### Code Highlighting

Hexo's built-in `highlight.js` is fine. Choose a modern theme that matches the design. Configure in `_config.yml` → `highlight`.

### Comment System

Currently using 畅言 (Changyan). Keep the existing config unless the user wants to change.

### Build Performance

- Compress images before adding to theme
- Use system fonts to avoid loading web fonts
- Keep JS under 50KB (uncompressed)

## Build & Deploy Commands

```bash
# Navigate to blog
cd D:\myBlog\cc_Blog

# Local dev server (with hot reload)
npm run server
# or: npx hexo server

# Clean + build
npm run clean && npm run build

# Deploy
npm run deploy
```

## Key Files Reference

| File | Purpose |
|------|---------|
| `_config.yml` | Main Hexo config (site title, URL, deploy, theme name) |
| `_config.icarus.yml` | Old Icarus theme config (keep for reference, don't modify) |
| `source/_posts/` | **Articles — NEVER modify** |
| `source/about/index.md` | About page content (preserve, rendering may change) |
| `source/links/index.md` | Links/friends page content (preserve, rendering may change) |
| `themes/<new>/layout/` | New theme templates |
| `themes/<new>/source/` | New theme static assets |
| `public/` | Build output (auto-generated, don't edit) |
| `package.json` | Node dependencies |

---

**Remember**: This skill is a guide, not a straightjacket. The most important part is Phase 2 — the design discussion. Do not skip directly to implementation. The user explicitly said they want to discuss the design first.
