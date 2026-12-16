/* ==========================================================================
   服务项目：视图层
   --------------------------------------------------------------------------
   只负责把 js/services.js 里的数据画成卡片，不含任何文案。
   入口容器：#serviceGrid（卡片）、#servicesSub（那句副标题）
   ========================================================================== */

(function () {
  'use strict';

  var grid = document.getElementById('serviceGrid');
  if (!grid) return;

  var data = window.SERVICES || {};
  var items = data.items || [];

  var sub = document.getElementById('servicesSub');
  if (sub) sub.textContent = data.subtitle || '';

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function buildCard(item, index) {
    var card = el('article', 'service-card reveal');

    card.appendChild(el('span', 'service-card__no', pad(index + 1)));

    var iconWrap = el('span', 'service-card__icon');
    iconWrap.setAttribute('aria-hidden', 'true');
    if (item.icon) {
      iconWrap.innerHTML = '<svg viewBox="0 0 32 32">' + item.icon + '</svg>';
    }
    card.appendChild(iconWrap);

    card.appendChild(el('h3', null, item.title || ''));

    if (item.en) card.appendChild(el('p', 'service-card__en', item.en));

    if (item.desc) card.appendChild(el('p', 'service-card__desc', item.desc));

    if (item.price) card.appendChild(el('p', 'service-card__price', item.price));

    return card;
  }

  var frag = document.createDocumentFragment();
  items.forEach(function (item, i) {
    frag.appendChild(buildCard(item, i));
  });
  grid.appendChild(frag);
})();
