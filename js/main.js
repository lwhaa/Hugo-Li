/* ============================================================
   Hugo Li 的技术笔记 — 应用主控
   侧边栏渲染、搜索筛选、路由导航、移动端适配
   ============================================================ */
(function () {
  'use strict';

  /* ---- DOM 引用 ---- */
  var sidebarEl  = document.getElementById('sidebar');
  var overlayEl  = document.getElementById('sidebarOverlay');
  var searchEl   = document.getElementById('searchInput');
  var contentEl  = document.getElementById('articleContent');
  var menuBtn    = document.getElementById('menuToggle');

  var tocData = null;      // 目录 JSON
  var allLinks = [];       // 扁平化链接 {el, title, slug}

  /* ================================================================
     工具函数
     ================================================================ */
  function escapeHtml(str) {
    var d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
  }

  function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  }

  /* ================================================================
     侧边栏渲染
     ================================================================ */
  function buildSidebar(data) {
    tocData = data;
    var html = '';
    allLinks = [];

    data.forEach(function (item) {
      if (item.type === 'group') {
        html += '<div class="sidebar-group">';
        html += '<div class="sidebar-group-title" data-toggle="' + escapeHtml(item.title) + '">';
        html += '<span class="arrow">▼</span>';
        html += '<span>' + (item.icon || '📁') + ' ' + escapeHtml(item.title) + '</span>';
        html += '</div>';
        html += '<ul class="sidebar-items">';
        (item.children || []).forEach(function (child) {
          html += '<li><a href="?doc=' + encodeURIComponent(child.slug) + '" data-slug="' + escapeHtml(child.slug) + '">' + escapeHtml(child.title) + '</a></li>';
        });
        html += '</ul>';
        html += '</div>';
      } else {
        // single
        html += '<a href="?doc=' + encodeURIComponent(item.slug) + '" class="sidebar-link" data-slug="' + escapeHtml(item.slug) + '">';
        html += '<span class="doc-icon">' + (item.icon || '📄') + '</span>';
        html += '<span>' + escapeHtml(item.title) + '</span>';
        html += '</a>';
      }
    });

    sidebarEl.innerHTML = html;

    // 收集所有可导航链接
    var anchors = sidebarEl.querySelectorAll('[data-slug]');
    anchors.forEach(function (a) {
      allLinks.push({
        el: a,
        title: a.textContent.trim(),
        slug: a.getAttribute('data-slug')
      });
    });

    // 分组折叠事件
    sidebarEl.querySelectorAll('.sidebar-group-title').forEach(function (title) {
      title.addEventListener('click', function () {
        this.parentElement.classList.toggle('collapsed');
      });
    });
  }

  /* ================================================================
     激活当前链接
     ================================================================ */
  function activateLink(slug) {
    allLinks.forEach(function (link) {
      link.el.classList.remove('active');
      if (link.slug === slug) link.el.classList.add('active');
    });
  }

  /* ================================================================
     搜索筛选
     ================================================================ */
  searchEl.addEventListener('input', function () {
    var q = this.value.toLowerCase().trim();
    // 筛选侧边栏条目
    var groups = sidebarEl.querySelectorAll('.sidebar-group');
    groups.forEach(function (group) {
      var items  = group.querySelectorAll('li');
      var visible = false;
      items.forEach(function (li) {
        var text = li.textContent.toLowerCase();
        var match = !q || text.indexOf(q) !== -1;
        li.style.display = match ? '' : 'none';
        if (match) visible = true;
      });
      // 有可见子项则展开分组
      if (q && visible) {
        group.classList.remove('collapsed');
      }
      group.style.display = (q && !visible && !group.querySelector('.sidebar-group-title').textContent.toLowerCase().includes(q)) ? 'none' : '';
    });

    // 筛选单页链接
    var singles = sidebarEl.querySelectorAll('.sidebar-link');
    singles.forEach(function (link) {
      var text = link.textContent.toLowerCase();
      link.style.display = (!q || text.indexOf(q) !== -1) ? '' : 'none';
    });
  });

  /* ================================================================
     移动端侧边栏开关
     ================================================================ */
  menuBtn.addEventListener('click', function () {
    sidebarEl.classList.toggle('open');
    overlayEl.classList.toggle('show');
  });
  overlayEl.addEventListener('click', function () {
    sidebarEl.classList.remove('open');
    overlayEl.classList.remove('show');
  });
  // 点击侧边栏链接后自动关闭（移动端）
  sidebarEl.addEventListener('click', function (e) {
    if (e.target.closest('[data-slug]')) {
      sidebarEl.classList.remove('open');
      overlayEl.classList.remove('show');
    }
  });

  /* ================================================================
     加载文档元信息并查找 slug→{title,tags}
     ================================================================ */
  function findMeta(slug) {
    if (!tocData) return { title: slug, tags: [] };
    for (var i = 0; i < tocData.length; i++) {
      var item = tocData[i];
      if (item.type === 'single' && item.slug === slug) {
        return { title: item.title, tags: item.tags || [] };
      }
      if (item.type === 'group' && item.children) {
        for (var j = 0; j < item.children.length; j++) {
          if (item.children[j].slug === slug) {
            return { title: item.children[j].title, tags: item.children[j].tags || [] };
          }
        }
      }
    }
    return { title: slug, tags: [] };
  }

  /* ================================================================
     路由：加载 Markdown 文档
     ================================================================ */
  function loadDoc(slug) {
    if (!slug) {
      contentEl.innerHTML =
        '<div class="empty-state">' +
          '<div class="icon">📖</div>' +
          '<h2>Hugo Li 的技术笔记</h2>' +
          '<p style="margin-top:0.5rem;">嵌入式硬件开发 | STM32 | PCB设计 | C语言编程</p>' +
          '<p style="margin-top:1.5rem;font-size:0.9rem;">从左侧目录选择一篇文章开始阅读</p>' +
        '</div>';
      document.title = 'Hugo Li 的技术笔记';
      return;
    }

    var meta = findMeta(slug);
    activateLink(slug);
    document.title = meta.title + ' — Hugo Li 的技术笔记';

    // 显示加载中
    contentEl.innerHTML = '<div class="empty-state"><p>加载中...</p></div>';

    // 请求 markdown 文件
    fetch('docs/' + encodeURIComponent(slug) + '.md')
      .then(function (res) {
        if (!res.ok) throw new Error('文档未找到 (HTTP ' + res.status + ')');
        return res.text();
      })
      .then(function (md) {
        renderArticle(md, meta);
      })
      .catch(function (err) {
        contentEl.innerHTML =
          '<div class="empty-state">' +
            '<div class="icon">⚠️</div>' +
            '<h2>文档加载失败</h2>' +
            '<p style="margin-top:0.5rem;font-size:0.85rem;">' + escapeHtml(err.message) + '</p>' +
            '<p style="margin-top:0.75rem;"><a href="?">← 返回首页</a></p>' +
          '</div>';
      });
  }

  /* ================================================================
     渲染 Markdown → HTML + 页内目录
     ================================================================ */
  function renderArticle(markdown, meta) {
    // marked 渲染
    if (typeof marked !== 'undefined') {
      marked.setOptions({ breaks: true, gfm: true });
    }
    var htmlBody = typeof marked !== 'undefined'
      ? marked.parse(markdown)
      : '<pre>' + escapeHtml(markdown) + '</pre>';

    // 从渲染后的 HTML 中提取标题生成页内 TOC
    var tmp = document.createElement('div');
    tmp.innerHTML = htmlBody;
    var headings = tmp.querySelectorAll('h2, h3');
    var tocHtml = '';

    if (headings.length > 0) {
      tocHtml = '<div class="page-toc-title">本页目录</div>';
      headings.forEach(function (h, i) {
        var id = 'heading-' + i;
        h.id = id;
        var cls = h.tagName === 'H3' ? 'toc-h3' : '';
        tocHtml += '<a href="#' + id + '" class="' + cls + '">' + escapeHtml(h.textContent) + '</a>';
      });
      // 重新序列化（因为给标题加了 id）
      htmlBody = tmp.innerHTML;
    }

    // 标签
    var tagsHtml = '';
    if (meta.tags && meta.tags.length) {
      tagsHtml = '<div class="article-tags">' +
        meta.tags.map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; }).join('') +
        '</div>';
    }

    // 组装页面
    contentEl.innerHTML =
      '<div class="content-wrapper">' +
        '<div class="article">' +
          htmlBody +
          tagsHtml +
        '</div>' +
        (tocHtml ? '<nav class="page-toc" id="pageToc">' + tocHtml + '</nav>' : '') +
      '</div>';

    // 代码高亮
    if (typeof hljs !== 'undefined') {
      contentEl.querySelectorAll('.article pre code').forEach(function (block) {
        hljs.highlightElement(block);
      });
    }

    // 外部链接新窗口
    contentEl.querySelectorAll('.article a[href^="http"]').forEach(function (a) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });

    // 页内目录点击平滑滚动 + active 高亮
    var tocLinks = contentEl.querySelectorAll('.page-toc a');
    tocLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = contentEl.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // 更新 active
          tocLinks.forEach(function (l) { l.classList.remove('active'); });
          this.classList.add('active');
        }
      });
    });
  }

  /* ================================================================
     启动
     ================================================================ */
  function init() {
    // 加载目录
    fetch('content/toc.json')
      .then(function (res) { return res.json(); })
      .then(function (data) {
        buildSidebar(data);
        // 检查 URL 参数
        var doc = getQueryParam('doc');
        if (doc) loadDoc(doc);
        else loadDoc(null);
      })
      .catch(function (err) {
        console.error('加载目录失败:', err);
        sidebarEl.innerHTML = '<div style="padding:1rem;color:#f38ba8;">目录加载失败</div>';
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
