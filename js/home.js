/* ============================================================
   首页逻辑 — 加载文章索引、渲染文章卡片
   ============================================================ */
(function () {
  'use strict';

  var postListEl = document.getElementById('postList');
  var utils = window.BlogUtils;

  /**
   * 渲染文章卡片 HTML
   */
  function renderCard(post) {
    var tagsHtml = '';
    if (post.tags && post.tags.length) {
      tagsHtml = '<div class="post-card-tags">' +
        post.tags.map(function (t) { return '<span class="tag">' + utils.escapeHtml(t) + '</span>'; }).join('') +
        '</div>';
    }

    return (
      '<article class="post-card">' +
        '<h2 class="post-card-title">' +
          '<a href="post.html?slug=' + encodeURIComponent(post.slug) + '">' +
            utils.escapeHtml(post.title) +
          '</a>' +
        '</h2>' +
        '<div class="post-card-meta">' +
          '<time datetime="' + post.date + '">' + utils.formatDate(post.date) + '</time>' +
          '<span class="sep">·</span>' +
          '<span>' + post.readingTime + ' 分钟阅读</span>' +
        '</div>' +
        '<p class="post-card-excerpt">' + utils.escapeHtml(post.excerpt) + '</p>' +
        tagsHtml +
      '</article>'
    );
  }

  /**
   * 加载文章索引并渲染
   */
  function loadPosts() {
    fetch('content/index.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (posts) {
        if (!posts || posts.length === 0) {
          postListEl.innerHTML = '<div class="empty-state"><p>暂无文章</p><p>去看看 <a href="about.html">关于页面</a> 吧~</p></div>';
          return;
        }

        // 按日期降序排列
        posts.sort(function (a, b) {
          return new Date(b.date) - new Date(a.date);
        });

        postListEl.innerHTML = posts.map(renderCard).join('');
      })
      .catch(function (err) {
        console.error('加载文章列表失败:', err);
        postListEl.innerHTML =
          '<div class="error-state">' +
            '<p>⚠️ 文章加载失败，请稍后重试。</p>' +
            '<p style="font-size:0.85rem;color:var(--color-text-secondary);">' + utils.escapeHtml(err.message) + '</p>' +
            '<a href="index.html">刷新页面</a>' +
          '</div>';
      });
  }

  /* ---- 启动 ---- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadPosts);
  } else {
    loadPosts();
  }

})();
