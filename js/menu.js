/* ==========================================================================
   酒单数据
   --------------------------------------------------------------------------
   这一屏的全部内容都在这里。要增删改酒款或分类，只改这个文件，不用动 HTML / CSS。
   渲染与筛选逻辑在 js/menu-view.js。

   categories：顶部那排分类按钮
     key    给 items 里的 cat 用（'all' 固定表示全部）
     label  按钮上的字
     title  选中这个分类时，左栏顶部那行小标题

   items：酒单条目
     cat    属于哪个分类（对应 categories 里的 key）
     name   中文名
     en     英文名
     desc   一两句配料或说明
     tag    可选，名字后面那枚小标签（如「招牌」），不写就不显示
     price  价格，按游戏内金币 G 计
   ========================================================================== */

window.MENU = {
  categories: [
    { key: 'all', label: '全部', title: 'The List · 今夜全单' },
    { key: 'cocktail', label: '鸡尾酒', title: 'Cocktails · 特调' },
    { key: 'whisky', label: '威士忌', title: 'Whisky · 威士忌' },
    { key: 'food', label: '佐酒小食', title: 'Small Plates · 佐酒小食' },
    { key: 'zero', label: '无酒精', title: 'Zero Proof · 无酒精' }
  ],

  items: [
    {
      cat: 'cocktail',
      name: '点灯人',
      en: 'The Lamplighter',
      desc: '波本、蜂蜜、柠檬、安高天娜苦精，杯口一抹烟熏',
      tag: '招牌',
      price: '88 G'
    },
    {
      cat: 'cocktail',
      name: '海雾夜航',
      en: 'Mist Passage',
      desc: '金酒、海盐、青柠、苏打，像海雾散去的清晨',
      price: '82 G'
    },
    {
      cat: 'cocktail',
      name: '旧港蓝调',
      en: 'Old Harbour Blues',
      desc: '伏特加、蓝莓、紫罗兰利口酒，酸甜收尾',
      price: '86 G'
    },
    {
      cat: 'cocktail',
      name: '第一盏',
      en: 'First Light',
      desc: '黑麦威士忌、方糖、苦艾洗杯，复刻 2021 年开店那晚的配方',
      price: '92 G'
    },
    {
      cat: 'cocktail',
      name: '琴弦',
      en: 'Strings',
      desc: '朗姆、咖啡、可可苦精，杯面一片烤橙',
      price: '84 G'
    },
    {
      cat: 'whisky',
      name: '海雾 12 年',
      en: 'Haimist 12Y',
      desc: '单一麦芽 · 海风、青苹果与一点点盐',
      price: '78 G'
    },
    {
      cat: 'whisky',
      name: '灯塔雪莉桶 12 年',
      en: 'Lighthouse Sherry',
      desc: '雪莉桶 · 干果、肉桂与黑巧克力',
      price: '158 G'
    },
    {
      cat: 'whisky',
      name: '盐沼泥煤 10 年',
      en: 'Saltmarsh Peat',
      desc: '泥煤、海藻与碘酒，爱的人很爱',
      price: '98 G'
    },
    {
      cat: 'whisky',
      name: '黄金谷 12 年',
      en: 'Golden Valley',
      desc: '檀香、蜜桃与线香，收尾很长',
      price: '188 G'
    },
    {
      cat: 'food',
      name: '烟熏杏仁',
      en: 'Smoked Almonds',
      desc: '铁锅慢烘，海盐与一点点辣椒',
      price: '38 G'
    },
    {
      cat: 'food',
      name: '松露薯角',
      en: 'Truffle Potato',
      desc: '现炸厚切，帕玛森与黑松露油',
      price: '48 G'
    },
    {
      cat: 'food',
      name: '芝士拼盘',
      en: 'Cheese Board',
      desc: '三种熟成芝士、蜂蜜、核桃与无花果',
      price: '88 G'
    },
    {
      cat: 'food',
      name: '冷切牛肉拼盘',
      en: 'Cold Cut Beef',
      desc: '慢煮牛腱、酸黄瓜、芥末籽',
      price: '98 G'
    },
    {
      cat: 'zero',
      name: '旧时光气泡',
      en: 'Old Time Fizz',
      desc: '乌龙、桂花、青柠与气泡水，无酒精',
      price: '48 G'
    },
    {
      cat: 'zero',
      name: '热苹果酒',
      en: 'Hot Apple Cider',
      desc: '苹果、肉桂、丁香，海雾村的冬夜限定',
      price: '42 G'
    }
  ]
};
