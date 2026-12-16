/* ==========================================================================
   留言簿：视图层
   --------------------------------------------------------------------------
   只负责把 js/messages.js 里的数据排好、切页、画出来，不含任何业务内容。
   要改每页条数，改下面的 PAGE_SIZE。
   ========================================================================== */

(function () {
  'use strict';

  var PAGE_SIZE = 10; // 每页条数

  var listEl = document.getElementById('gbList');
  var pagerEl = document.getElementById('gbPager');
  if (!listEl || !pagerEl) return;

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function parseTime(str) {
    var t = new Date(String(str || '').trim().replace(/-/g, '/')).getTime();
    return isNaN(t) ? 0 : t;
  }

  function formatTime(str) {
    var m = String(str || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/);
    if (!m) return String(str || '');
    return m[1] + '.' + pad(+m[2]) + '.' + pad(+m[3]) + ' · ' + pad(+m[4]) + ':' + m[5];
  }

  /* ---------- 归一化并按时间从新到旧排序 ---------- */
  var items = (window.GUESTBOOK_MESSAGES || [])
    .map(function (m) {
      m = m || {};
      return {
        text: String(m.text || '').trim(),
        name: String(m.name || '匿名客人').trim(),
        server: String(m.server || '').trim(),
        time: String(m.time || '').trim()
      };
    })
    .filter(function (m) {
      return m.text;
    })
    .map(function (m) {
      m.ts = parseTime(m.time);
      return m;
    })
    .sort(function (a, b) {
      return b.ts - a.ts;
    });

  var total = items.length;
  var pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  var page = 1;
  var busy = false;

  var summary = document.getElementById('gbSummary');
  if (summary && total) {
    summary.textContent =
      '门口那本旧簿子，这里抄了一份。共 ' + total + ' 条，按时间从新到旧排。';
  }

  /* ---------- 画一条 ---------- */
  function buildItem(m, index) {
    var el = document.createElement('article');
    el.className = 'gb-item';

    var no = document.createElement('span');
    no.className = 'gb-item__no';
    no.textContent = '#' + pad(total - index);

    var text = document.createElement('p');
    text.className = 'gb-item__text';
    text.textContent = m.text;

    var meta = document.createElement('div');
    meta.className = 'gb-item__meta';

    var who = document.createElement('span');
    who.className = 'gb-item__who';

    var nameEl = document.createElement('b');
    nameEl.textContent = m.name;
    who.appendChild(nameEl);

    if (m.server) {
      var serverEl = document.createElement('i');
      serverEl.textContent = m.server;
      who.appendChild(serverEl);
    }

    var timeEl = document.createElement('time');
    timeEl.className = 'gb-item__time';
    timeEl.textContent = formatTime(m.time);

    meta.appendChild(who);
    meta.appendChild(timeEl);
    el.appendChild(no);
    el.appendChild(text);
    el.appendChild(meta);
    return el;
  }

  function renderList() {
    var start = (page - 1) * PAGE_SIZE;
    var slice = items.slice(start, start + PAGE_SIZE);

    listEl.innerHTML = '';
    if (!slice.length) {
      var empty = document.createElement('p');
      empty.className = 'gb-empty';
      empty.textContent = '留言簿还是空的。';
      listEl.appendChild(empty);
      return;
    }

    var frag = document.createDocumentFragment();
    slice.forEach(function (m, i) {
      frag.appendChild(buildItem(m, start + i));
    });
    listEl.appendChild(frag);
  }

  /* ---------- 分页 ---------- */
  function pageNumbers(cur, count) {
    var out = [];
    var i;
    if (count <= 7) {
      for (i = 1; i <= count; i++) out.push(i);
      return out;
    }
    out.push(1);
    var from = Math.max(2, cur - 1);
    var to = Math.min(count - 1, cur + 1);
    if (from > 2) out.push('…');
    for (i = from; i <= to; i++) out.push(i);
    if (to < count - 1) out.push('…');
    out.push(count);
    return out;
  }

  function makeBtn(label, opts) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'gb-pager__btn' + (opts.mod ? ' ' + opts.mod : '');
    b.textContent = label;
    if (opts.aria) b.setAttribute('aria-label', opts.aria);
    if (opts.disabled) b.disabled = true;
    if (opts.current) b.setAttribute('aria-current', 'page');
    if (opts.onClick) b.addEventListener('click', opts.onClick);
    return b;
  }

  function renderPager() {
    pagerEl.innerHTML = '';

    var nav = document.createElement('div');
    nav.className = 'gb-pager__nav';

    nav.appendChild(
      makeBtn('‹ 上一页', {
        mod: 'gb-pager__btn--step',
        disabled: page === 1,
        aria: '上一页',
        onClick: function () {
          go(page - 1);
        }
      })
    );

    var pages = document.createElement('div');
    pages.className = 'gb-pager__pages';
    pageNumbers(page, pageCount).forEach(function (n) {
      if (n === '…') {
        var gap = document.createElement('span');
        gap.className = 'gb-pager__gap';
        gap.textContent = '· ·';
        pages.appendChild(gap);
        return;
      }
      pages.appendChild(
        makeBtn(pad(n), {
          mod: n === page ? 'is-current' : '',
          current: n === page,
          aria: '第 ' + n + ' 页',
          onClick: function () {
            go(n);
          }
        })
      );
    });
    nav.appendChild(pages);

    nav.appendChild(
      makeBtn('下一页 ›', {
        mod: 'gb-pager__btn--step',
        disabled: page === pageCount,
        aria: '下一页',
        onClick: function () {
          go(page + 1);
        }
      })
    );

    var meta = document.createElement('p');
    meta.className = 'gb-pager__meta';
    meta.textContent =
      '第 ' + pad(page) + ' / ' + pad(pageCount) + ' 页 · 共 ' + total + ' 条';

    pagerEl.appendChild(nav);
    pagerEl.appendChild(meta);
  }

  function go(n) {
    n = Math.min(pageCount, Math.max(1, n));
    if (busy || n === page) return;
    busy = true;
    page = n;
    listEl.classList.add('is-switching');
    setTimeout(function () {
      renderList();
      renderPager();
      listEl.classList.remove('is-switching');
      setTimeout(function () {
        busy = false;
      }, 150);
    }, 170);
  }

  renderList();
  renderPager();
})();
