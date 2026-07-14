# 静态个人博客从零搭建指南

纯前端静态博客方案，基于 HTML + CSS + JavaScript + Markdown，无需后端服务器，一键部署到 GitHub Pages，永久免费访问。

## 技术选型

| 层级 | 选择 | 说明 |
|------|------|------|
| 页面 | HTML5 | 语义化标签，SEO 友好 |
| 样式 | CSS3 | CSS 变量 + 暗色模式 + Flexbox 布局 |
| 逻辑 | Vanilla JS | 无框架依赖，fetch API 加载数据 |
| 内容 | Markdown | 用 marked.js 在浏览器端渲染 |
| 托管 | GitHub Pages | 免费 HTTPS，自动部署 |

## 项目结构

```
项目根目录/
├── index.html          # 首页 — 文章列表
├── post.html           # 文章详情页（?slug=xxx）
├── about.html          # 关于页面
├── css/style.css       # 全局样式
├── js/
│   ├── main.js         # 公共模块（Header/Footer）
│   ├── home.js         # 首页文章卡片渲染
│   └── article.js      # Markdown 加载 & 渲染
├── content/index.json  # 文章元数据索引
└── posts/*.md          # 文章 Markdown 源文件
```

## 文章发布流程

1. 在 `posts/` 目录创建 `.md` 文件，写 Markdown
2. 在 `content/index.json` 中添加文章元数据
3. `git push` → GitHub Pages 自动部署

```javascript
// content/index.json 条目示例
{
  "slug": "my-post",           // URL 标识符
  "title": "文章标题",
  "date": "2026-07-14",        // YYYY-MM-DD
  "excerpt": "文章摘要",
  "tags": ["标签1", "标签2"],
  "readingTime": 3             // 预估阅读分钟数
}
```

## 部署到 GitHub Pages

```bash
git init
git add -A
git commit -m "Init blog"
git branch -M main
git remote add origin https://github.com/username/username.github.io.git
git push -u origin main
```

进入仓库 Settings → Pages → Source 选择 `main` 分支，等待部署完成即可访问 `https://username.github.io`。

## 优势

- **零成本**：GitHub Pages 免费托管
- **极速**：纯静态，首屏秒开
- **安全**：无后端，无数据库，无攻击面
- **简单**：写 Markdown 就能更新，不依赖任何构建工具

---

搭建成本不到半小时，维护成本几乎为零。适合不想折腾的开发者。
