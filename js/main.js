/* =========================================================
   点灯之地 LAMPLIGHTER — 交互脚本
   原生 JavaScript，无任何依赖
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Toast ---------------- */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 2600);
  }

  /* ---------------- 当前年份 ---------------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- 视差滚动 ---------------- */
  var parImgs = [];
  var parTex = [];
  var parFloat = [];
  var parOn = !reduceMotion;

  function docTop(el) {
    var top = 0;
    var node = el;
    while (node) {
      top += node.offsetTop;
      node = node.offsetParent;
    }
    return top;
  }

  function measureParallax() {
    parOn = !reduceMotion && window.innerWidth > 900;
    parImgs = [];
    parTex = [];
    parFloat = [];
    if (!parOn) return;

    $$('.par-bg').forEach(function (el) {
      var sec = el.parentElement;
      var h = sec.offsetHeight;
      parImgs.push({ el: el, top: docTop(sec), h: h, speed: 0.3, max: h * 0.18 });
    });

    $$('.about, .services, .live, .visit').forEach(function (sec) {
      var h = sec.offsetHeight;
      parTex.push({ el: sec, top: docTop(sec), h: h, speed: 0.16, max: h * 0.14 });
    });

    /* 酒单右侧卡片：比左列慢半拍落位，形成相对屏幕的悬浮感 */
    var asideEl = $('.menu-book__aside');
    if (asideEl) {
      var menuSec = asideEl.closest('.menu') || asideEl.parentElement;
      parFloat.push({ el: asideEl, top: docTop(menuSec), h: menuSec.offsetHeight });
    }
  }

  function renderParallax() {
    if (!parOn) return;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var vh = window.innerHeight;

    parImgs.forEach(function (layer) {
      if (layer.top + layer.h < y - 320 || layer.top > y + vh + 320) return;
      var off = (y - layer.top) * layer.speed;
      if (off > layer.max) off = layer.max;
      if (off < -layer.max) off = -layer.max;
      layer.el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
    });

    parTex.forEach(function (layer) {
      if (layer.top + layer.h < y - 320 || layer.top > y + vh + 320) return;
      var off = (y - layer.top) * layer.speed;
      if (off > layer.max) off = layer.max;
      if (off < -layer.max) off = -layer.max;
      layer.el.style.setProperty('--par-y', off.toFixed(1) + 'px');
    });

    parFloat.forEach(function (layer) {
      if (layer.top + layer.h < y - 320 || layer.top > y + vh + 320) return;
      /* p：-1 屏还在下方 → 0 屏已到视口中线 */
      var p = (y + vh * 0.5 - (layer.top + layer.h * 0.5)) / layer.h;
      var off = Math.max(-1, Math.min(0, p)) * 42;
      layer.el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
    });
  }

  /* ---------------- 页头滚动状态 ---------------- */
  var header = $('#siteHeader');
  var toTop = $('#toTop');

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 12);
    if (toTop) toTop.classList.toggle('is-visible', y > 520);
    renderParallax();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    measureParallax();
    onScroll();
  });
  measureParallax();
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- 移动端导航 ---------------- */
  var nav = $('#primaryNav');
  var navToggle = $('#navToggle');

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '展开导航菜单');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
    });

    $$('a', nav).forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || navToggle.contains(e.target)) return;
      closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------------- 营业时间与状态 ---------------- */
  // 点灯之地只在每周五、周六 19:00 - 23:00 营业，其余时间店休
  var SCHEDULE = {
    0: null,          // 周日店休
    1: null,          // 周一店休
    2: null,          // 周二店休
    3: null,          // 周三店休
    4: null,          // 周四店休
    5: [1140, 1380],  // 周五 19:00 - 23:00
    6: [1140, 1380]   // 周六 19:00 - 23:00
  };

  var DAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function fmtMinutes(m) {
    var mm = m % 1440;
    return pad(Math.floor(mm / 60)) + ':' + pad(mm % 60);
  }

  // 下一次营业是哪个星期几
  function nextOpenDay(from) {
    for (var i = 1; i <= 7; i++) {
      var d = (from + i) % 7;
      if (SCHEDULE[d]) return d;
    }
    return 5;
  }

  // 首屏卡片文案：营业前 / 营业中 / 营业后，非营业日提示下一次
  function getCardCopy(now) {
    var day = now.getDay();
    var minutes = now.getHours() * 60 + now.getMinutes();
    var today = SCHEDULE[day];

    if (today) {
      if (minutes < today[0]) {
        return { title: fmtMinutes(today[0]), sub: '开始营业，不见不散' };
      }
      if (minutes < today[1]) {
        return { title: '营业中', sub: '欢迎来访' };
      }
      return { title: '今日份营业已结束', sub: '欢迎下次再来' };
    }

    var nd = nextOpenDay(day);
    return {
      title: DAY_NAMES[nd] + ' ' + fmtMinutes(SCHEDULE[nd][0]),
      sub: '开始营业，不见不散'
    };
  }

  function getOpenState(now) {
    var day = now.getDay();
    var minutes = now.getHours() * 60 + now.getMinutes();
    var today = SCHEDULE[day];

    if (!today) {
      return { open: false, text: '今晚店休，周五 19:00 营业。' };
    }
    if (minutes < today[0]) {
      return { open: false, text: '还没到营业时间，今晚 19:00 见。' };
    }
    if (minutes < today[1]) {
      return { open: true, text: '灯已经亮了，欢迎进来坐。', until: fmtMinutes(today[1]) };
    }
    var next = day === 5 ? '周六 19:00' : '下周五 19:00';
    return { open: false, text: '今晚已经打烊，' + next + ' 再见。' };
  }

  function renderStatus() {
    var now = new Date();
    var state = getOpenState(now);

    var pill = $('#statusPill');
    var heroStatus = $('#heroStatus');
    var statusText = $('#statusText');

    var nowDay = now.getDay();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var todaySpan = SCHEDULE[nowDay];
    var label = state.open
      ? '营业中'
      : (!todaySpan ? '店休' : (nowMin < todaySpan[0] ? '即将营业' : '已打烊'));

    [pill, heroStatus].forEach(function (el) {
      if (!el) return;
      el.textContent = label;
      el.classList.toggle('is-closed', !state.open);
    });

    if (statusText) {
      statusText.textContent = state.open && state.until
        ? state.text + '（今晚营业至 ' + state.until + '）'
        : state.text;
    }

    var heroDay = $('#heroDay');
    if (heroDay) {
      heroDay.textContent = DAY_NAMES[now.getDay()] + ' · ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日';
    }

    var heroAct = $('.hero__card-act');
    if (heroAct) {
      var copy = getCardCopy(now);
      heroAct.innerHTML = copy.title + '<br /><em>' + copy.sub + '</em>';
    }

    var list = $$('#hoursList li');
    list.forEach(function (li) {
      li.classList.toggle('is-today', Number(li.getAttribute('data-day')) === now.getDay());
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------------- 滚动入场动画（每次进入重播） ---------------- */
  var revealEls = $$('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio > 0.1) {
          /* 进入：按同级顺序错开，重新播一遍 */
          var siblings = el.parentElement ? $$('.reveal', el.parentElement) : [];
          var idx = siblings.indexOf(el);
          el.style.transitionDelay = (idx > 0 ? Math.min(idx, 5) * 80 : 0) + 'ms';
          el.classList.add('is-visible');
        } else if (!entry.isIntersecting) {
          /* 完全离开视口：复位，下次进来再播 */
          el.classList.remove('is-visible');
          el.style.transitionDelay = '0ms';
        }
      });
    }, { threshold: [0, 0.12], rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------- 数字滚动（每次进入重播） ---------------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target + suffix; return; }

    var token = (el._countToken = (el._countToken || 0) + 1);
    var duration = 1200;
    var start = null;

    el.textContent = '0' + suffix;

    function step(ts) {
      if (el._countToken !== token) return;
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function resetCount(el) {
    el._countToken = (el._countToken || 0) + 1;
    el.textContent = '0' + (el.getAttribute('data-suffix') || '');
  }

  var counters = $$('[data-count]');
  if (counters.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) animateCount(entry.target);
          else if (!entry.isIntersecting) resetCount(entry.target);
        });
      }, { threshold: [0, 0.5] });
      counters.forEach(function (el) { countObserver.observe(el); });
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ---------------- 关于：照片墙 ---------------- */
  var WALL = [
    { src: 'assets/img/photo-01.jpg', alt: '夜里的木屋门口，雨棚下亮着暖光的窗，地上是砖铺的小路', cap: 'No.01 — 门口那盏灯，2021 年亮到现在' },
    { src: 'assets/img/photo-02.jpg', alt: '大厅里的木梁、红砖墙、长桌与烛台', cap: 'No.02 — 推门进来，先撞见一整屋子的木色' },
    { src: 'assets/img/photo-03.jpg', alt: '拱窗前的长桌，桌上一排燃着的烛台，左侧是酒架', cap: 'No.03 — 拱窗边那张长桌，最靠里的一端最好' },
    { src: 'assets/img/photo-04.jpg', alt: '红砖墙的壁炉，炉火上方挂着一只木质船舵，右侧是摆满酒瓶的货架', cap: 'No.04 — 壁炉上挂着船舵，海雾村的老习惯' },
    { src: 'assets/img/photo-05.jpg', alt: '墙角立着乐谱架与低音提琴，砖墙上挂着一幅烛台画', cap: 'No.05 — 角落的低音提琴，来的人自己会拉' },
    { src: 'assets/img/photo-06.jpg', alt: '砖墙与拱窗前，桌上点着蜡烛，一把蕾丝灯罩的台灯，靠窗坐着一位客人', cap: 'No.06 — 靠窗的位子，留给来得最早的人' },
    { src: 'assets/img/photo-07.jpg', alt: '吧台后面的酒架，两侧摆满酒瓶，中间是拱形酒柜与成排的酒杯，吧台上一杯蓝色的酒', cap: 'No.07 — 吧台后面那面墙，酒是一瓶一瓶攒起来的' }
  ];

  var wallImg = $('#wallImg');
  var wallCap = $('#wallCap');
  var wallIdx = $('#wallIdx');

  if (wallImg && WALL.length) {
    var wallPos = 0;
    var wallBusy = false;

    function pad2(n) { return (n < 10 ? '0' : '') + n; }

    WALL.forEach(function (p) { var im = new Image(); im.src = p.src; });

    function paintWall() {
      var cur = WALL[wallPos];
      wallImg.src = cur.src;
      wallImg.alt = cur.alt;
      if (wallCap) wallCap.textContent = cur.cap;
      if (wallIdx) wallIdx.textContent = pad2(wallPos + 1) + ' / ' + pad2(WALL.length);
    }

    function stepWall(dir) {
      if (wallBusy) return;
      wallBusy = true;
      wallPos = (wallPos + dir + WALL.length) % WALL.length;
      wallImg.classList.add('is-fading');
      setTimeout(function () {
        paintWall();
        wallImg.classList.remove('is-fading');
        setTimeout(function () { wallBusy = false; }, 120);
      }, 200);
    }

    var wallPrev = $('#wallPrev');
    var wallNext = $('#wallNext');
    if (wallPrev) wallPrev.addEventListener('click', function () { stepWall(-1); });
    if (wallNext) wallNext.addEventListener('click', function () { stepWall(1); });
    wallImg.addEventListener('click', function () { stepWall(1); });
  }

  /* 酒单的渲染与分类切换在 js/menu-view.js（内容数据在 js/menu.js） */

  /* ---------------- 复制地址 ---------------- */
  var ADDRESS = '拂晓之间 海雾村 6区 6号房';
  var copyBtns = $$('.js-copy-address');

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  copyBtns.forEach(function (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var done = function () { toast('地址已复制：' + ADDRESS); };
      var fail = function () { toast('复制失败，地址是：' + ADDRESS); };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(ADDRESS).then(done, function () {
          fallbackCopy(ADDRESS) ? done() : fail();
        });
      } else {
        fallbackCopy(ADDRESS) ? done() : fail();
      }
    });
  });

  /* ---------------- 地图定位针 ---------------- */
  var mapPin = $('.map-pin');
  if (mapPin) {
    mapPin.addEventListener('click', function (e) {
      e.stopPropagation();
      mapPin.classList.toggle('is-open');
    });

    document.addEventListener('click', function (e) {
      if (!mapPin.classList.contains('is-open')) return;
      if (mapPin.contains(e.target)) return;
      mapPin.classList.remove('is-open');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') mapPin.classList.remove('is-open');
    });
  }

  /* ---------------- 导航高亮（滚动侦测） ---------------- */
  var sections = $$('main section[id]');
  var navLinks = $$('#primaryNav a');

  if ('IntersectionObserver' in window && navLinks.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute('id');
        navLinks.forEach(function (link) {
          var match = link.getAttribute('href') === '#' + id;
          if (match) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
          link.style.color = match ? 'var(--ink)' : '';
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- 滚轮整屏切换 ---------------- */
  (function wheelSnap() {
    var stops = $$('#top > section');
    var footEl = $('.footer');
    if (footEl) stops.push(footEl);
    if (stops.length < 2) return;

    var headerH = header ? header.offsetHeight : 0;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    var GESTURE_GAP = 260;   /* 间隔短于此时长的连续 wheel 视为同一次滑动 */
    var ARRIVE_PX = 6;       /* 判定“已到位”的像素容差 */
    var snapIndex = null;    /* 记住上一屏的位置，动画途中不靠 y 反推 */

    var locked = false;
    var lockTarget = 0;
    var lockTimer = null;
    var lastWheelAt = 0;
    var gestureUsed = false;

    function enabled() {
      return !reduceMotion && window.innerWidth > 900 && finePointer.matches;
    }

    function scrollYNow() {
      return window.pageYOffset || document.documentElement.scrollTop;
    }

    function maxScroll() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function stopTop(el) {
      return el.getBoundingClientRect().top + scrollYNow() - headerH;
    }

    function indexAt(y) {
      var best = 0;
      var bestDist = Infinity;
      stops.forEach(function (el, i) {
        var d = Math.abs(stopTop(el) - y);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }

    function currentIndex() {
      var y = scrollYNow();
      if (snapIndex !== null && Math.abs(stopTop(stops[snapIndex]) - y) < window.innerHeight * 0.7) {
        return snapIndex;
      }
      snapIndex = indexAt(y);
      return snapIndex;
    }

    function scrollBoxOf(node) {
      while (node && node !== document.body && node !== document.documentElement) {
        var st = window.getComputedStyle(node);
        if (/(auto|scroll)/.test(st.overflowY) && node.scrollHeight - node.clientHeight > 4) return node;
        node = node.parentElement;
      }
      return null;
    }

    function goTo(index) {
      var target = Math.min(Math.max(stopTop(stops[index]), 0), maxScroll());
      snapIndex = index;
      lockTarget = target;
      locked = true;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(function () { locked = false; }, 1400);
      window.scrollTo({ top: target, behavior: 'smooth' });
    }

    /* 真正滚到目标就解锁，避免长动画被误判成“已结束” */
    window.addEventListener('scroll', function () {
      if (locked && Math.abs(scrollYNow() - lockTarget) <= ARRIVE_PX) locked = false;
    }, { passive: true });

    function onWheel(e) {
      if (!enabled() || e.ctrlKey || e.metaKey) return;
      var delta = e.deltaY;
      if (!delta) return;

      /* 屏内有独立滚动区（酒单列表 / 侧栏）时先让它滚，到边界再切屏 */
      var box = scrollBoxOf(e.target);
      if (box) {
        var atTop = box.scrollTop <= 0;
        var atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
        if (delta > 0 && !atEnd) return;
        if (delta < 0 && !atTop) return;
      }

      e.preventDefault();

      var now = Date.now();
      if (now - lastWheelAt > GESTURE_GAP) gestureUsed = false;
      lastWheelAt = now;
      if (locked || gestureUsed) return;

      var idx = currentIndex();
      var next = delta > 0 ? idx + 1 : idx - 1;
      if (next < 0 || next >= stops.length) return;

      gestureUsed = true;
      goTo(next);
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', function () {
      headerH = header ? header.offsetHeight : 0;
    });
  })();
})();
