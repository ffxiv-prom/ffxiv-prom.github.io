# -*- coding: utf-8 -*-
"""一次性脚本：清空 index.html 里手写的酒单条目，改为由 js/menu.js 渲染。"""
import io
import re

P = r'F:\AiDir\retro-bar-site\index.html'

s = io.open(P, encoding='utf-8').read()

# 1) 清空 <ul class="menu-list" id="menuList"> 里的 15 条硬编码 <li>
ul_re = re.compile(r'(<ul class="menu-list" id="menuList">)[\s\S]*?(</ul>)')
s, n1 = ul_re.subn(r'\1\n          \2', s, count=1)
print('menuList cleared:', n1)

io.open(P, 'w', encoding='utf-8', newline='').write(s)
print('done, len =', len(s))
