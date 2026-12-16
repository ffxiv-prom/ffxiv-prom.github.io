/* ==========================================================================
   酒单：视图层
   --------------------------------------------------------------------------
   只负责把 js/menu.js 里的数据画成分类按钮 + 酒单条目，并处理分类切换。
   不含任何酒款文案，改内容请去 js/menu.js。

   入口容器：
     #menuTabs   顶部那排分类按钮
     #menuList   酒单列表
     #menuTitle  左栏顶部的小标题（随分类变化）
     #menuEmpty  某个分类下没有条目时的提示
   ========================================================================== */

(function () {
  'use strict';

  var list = document.getElementById('menuList');
  if (!list) return;

  var data = window.MENU || {};
  var cats = data.categories || [];
  var items = data.items || [];

  var tabsBox = document.getElementById('menuTabs');
  var titleBox = document.getElementById('menuTitle');
  var emptyHint = document.getElementById('menuEmpty');

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------- 分类按钮 ---------- */
  var tabs = [];

  function buildTab(cat, index) {
    var btn = el('button', 'menu-tab' + (index === 0 ? ' is-active' : ''), cat.label);
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    btn.setAttribute('data-filter', cat.key);
    return btn;
  }

  if (tabsBox) {
    var tabFrag = document.createDocumentFragment();
    cats.forEach(function (cat, i) {
      var btn = buildTab(cat, i);
      tabs.push(btn);
      tabFrag.appendChild(btn);
    });
    tabsBox.appendChild(tabFrag);
  } else {
    tabs = Array.prototype.slice.call(document.querySelectorAll('.menu-tab'));
  }

  /* ---------- 酒单条目 ---------- */
  function buildItem(item) {
    var li = el('li', 'menu-item');
    li.setAttribute('data-cat', item.cat || '');

    var main = el('div', 'menu-item__main');

    var name = el('p', 'menu-item__name', item.name || '');
    if (item.en) name.appendChild(el('em', null, item.en));
    if (item.tag) name.appendChild(el('span', 'tag', item.tag));
    main.appendChild(name);

    if (item.desc) main.appendChild(el('p', 'menu-item__desc', item.desc));
    li.appendChild(main);

    var dots = el('span', 'menu-item__dots');
    dots.setAttribute('aria-hidden', 'true');
    li.appendChild(dots);

    li.appendChild(el('span', 'menu-item__price', item.price || ''));

    return li;
  }

  var frag = document.createDocumentFragment();
  items.forEach(function (item) {
    frag.appendChild(buildItem(item));
  });
  list.appendChild(frag);

  var nodes = Array.prototype.slice.call(list.querySelectorAll('.menu-item'));

  /* ---------- 切换分类 ---------- */
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.getAttribute('data-filter');
      var visible = 0;

      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (titleBox) {
        for (var i = 0; i < cats.length; i++) {
          if (cats[i].key === filter && cats[i].title) {
            titleBox.textContent = cats[i].title;
            break;
          }
        }
      }

      nodes.forEach(function (item) {
        var match = filter === 'all' || item.getAttribute('data-cat') === filter;
        item.classList.toggle('is-hidden', !match);
        if (match) {
          visible++;
          item.style.animation = 'none';
          void item.offsetWidth;
          item.style.animation = '';
        }
      });

      if (emptyHint) emptyHint.hidden = visible > 0;

      list.scrollTop = 0;
    });
  });
})();
