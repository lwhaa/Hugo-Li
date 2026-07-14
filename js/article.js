/* ============================================================
   文章详情页逻辑 — 加载 Markdown、渲染、代码高亮
   ============================================================ */
(function () {
  'use strict';

  var articleEl = document.getElementById('articleContainer');
  var utils = window.BlogUtils;
  var slug = utils.getQueryParam('slug');

  /* ---- 暗色模式切换 highlight.js 主题 ---- */
  function setupHighlightTheme() {
    var lightTheme = document.getElementById('hljs-light');
    var darkTheme = document.getElementById('hljs-dark');
    if (!lightTheme || !darkTheme) return;

    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    function apply() {
      if (mq.matches) {
        lightTheme.disabled = true;
        darkTheme.disabled = false;
      } else {
        lightTheme.disabled = false;
        darkTheme.disabled = true;
      }
    }
    apply();
    mq.addEventListener('change', apply);
  }

  /**
   * 渲染错误页面
   */
  function showError(title, message) {
    document.title = title + ' — My Blog';
    articleEl.innerHTML =
      '<div class="error-state">' +
        '<h2>' + utils.escapeHtml(title) + '</h2>' +
        '<p>' + utils.escapeHtml(message) + '</p>' +
        '<a href="index.html">← 返回首页</a>' +
      '</div>';
  }

  /**
   * 渲染文章详情
   */
  function renderArticle(post, markdown) {
    // 更新页面标题
    document.title = post.title + ' — My Blog';

    // 配置 marked
    if (typeof marked !== 'undefined') {
      marked.setOptions({
        breaks: true,
        gfm: true,
      });
    }

    var htmlContent = typeof marked !== 'undefined'
      ? marked.parse(markdown)
      : '<pre>' + utils.escapeHtml(markdown) + '</pre>';

    // 标签
    var tagsHtml = '';
    if (post.tags && post.tags.length) {
      tagsHtml = '<div class="article-tags">' +
        post.tags.map(function (t) { return '<span class="tag">' + utils.escapeHtml(t) + '</span>'; }).join('') +
        '</div>';
    }

    articleEl.innerHTML =
      '<header class="article-header">' +
        '<h1 class="article-title">' + utils.escapeHtml(post.title) + '</h1>' +
        '<div class="article-meta">' +
          '<time datetime="' + post.date + '">' + utils.formatDate(post.date) + '</time>' +
          '<span>·</span>' +
          '<span>' + post.readingTime + ' 分钟阅读</span>' +
        '</div>' +
      '</header>' +
      '<div class="article-content">' + htmlContent + '</div>' +
      tagsHtml +
      '<a href="index.html" class="back-link">← 返回文章列表</a>';

    // 代码高亮
    if (typeof hljs !== 'undefined') {
      articleEl.querySelectorAll('pre code').forEach(function (block) {
        hljs.highlightElement(block);
      });
    }

    // 外部链接新窗口打开
    articleEl.querySelectorAll('.article-content a[href^="http"]').forEach(function (a) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });
  }

  /**
   * 主流程：加载索引 → 匹配 slug → 加载 markdown → 渲染
   */
  function loadArticle() {
    if (!slug) {
      showError('缺少文章标识', '请在 URL 中提供 ?slug=参数。');
      return;
    }

    fetch('content/index.json')
      .then(function (res) {
        if (!res.ok) throw new Error('索引加载失败 (HTTP ' + res.status + ')');
        return res.json();
      })
      .then(function (posts) {
        // 匹配 slug
        var post = null;
        for (var i = 0; i < posts.length; i++) {
          if (posts[i].slug === slug) {
            post = posts[i];
            break;
          }
        }

        if (!post) {
          showError('文章未找到', '没有找到 slug 为 "' + slug + '" 的文章。');
          return;
        }

        // 加载 Markdown 文件
        return fetch('posts/' + encodeURIComponent(slug) + '.md')
          .then(function (res) {
            if (!res.ok) throw new Error('文章文件加载失败 (HTTP ' + res.status + ')');
            return res.text();
          })
          .then(function (markdown) {
            renderArticle(post, markdown);
          });
      })
      .catch(function (err) {
        console.error('加载文章失败:', err);
        showError('加载失败', err.message);
      });
  }

  /* ---- 启动 ---- */
  setupHighlightTheme();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadArticle);
  } else {
    loadArticle();
  }

})();
