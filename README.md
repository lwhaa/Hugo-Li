# Hugo Li 的技术笔记

嵌入式开发文档站，记录 STM32、PCB 设计、C 语言、Git 等技术的实践笔记。

## 技术栈

- **HTML5** + **CSS3**（深色侧边栏 + 白色阅读区，极简程序员风格）
- **Vanilla JavaScript**（ES5 兼容，无构建工具）
- **[marked.js](https://marked.js.org/)** CDN 渲染 Markdown
- **[highlight.js](https://highlightjs.org/)** CDN 代码高亮（C 语言等）

## 本地预览

```bash
# Python 3
python -m http.server 8080

# Node.js
npx http-server -p 8080
```

浏览器打开 `http://localhost:8080`

## 添加新文档

1. 在 `docs/` 对应目录创建 `.md` 文件
2. 在 `content/toc.json` 中添加条目：

```json
// 子页面
{ "slug": "stm32/new-doc", "title": "新文档标题", "tags": ["标签"] }

// 或顶级单页
{ "type": "single", "slug": "new-page", "title": "标题", "icon": "📄", "tags": [] }
```

## 目录结构

```
.
├── index.html              # 单页应用入口
├── css/style.css           # 样式（CSS 变量 + 响应式）
├── js/main.js              # 侧边栏 / 搜索 / 路由 / 渲染
├── content/toc.json        # 章节目录配置
├── docs/                   # Markdown 文档
│   ├── stm32/
│   │   ├── env-setup.md
│   │   ├── basic-peripherals.md
│   │   └── project-practice.md
│   ├── pcb/
│   │   ├── schematic.md
│   │   ├── layout-rules.md
│   │   └── copper-integrity.md
│   ├── c-language.md
│   ├── git-management.md
│   └── notes-bugs.md
└── README.md
```

## 部署到 GitHub Pages

```bash
git init
git add -A
git commit -m "Init: Hugo Li 技术笔记"
git branch -M main
git remote add origin https://github.com/username/username.github.io.git
git push -u origin main
```

Settings → Pages → Source: `main` 分支 `/ (root)` → Save。

## License

MIT
