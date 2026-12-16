import glob
import os
import shutil
from PIL import Image

SRC = r'F:\AiDir\retro-bar-site\ff14screenshot'
new = [f for f in glob.glob(os.path.join(SRC, '*.png')) if 'shot-' not in os.path.basename(f)]
print('new files:', new)

if new:
    src = new[0]
    dst = os.path.join(SRC, 'shot-07.png')
    if not os.path.exists(dst):
        shutil.copy2(src, dst)
        print('copied ->', dst)
    im = Image.open(dst)
    print('size', im.size)
    w, h = im.size
    pv = im.convert('RGB').resize((900, int(round(900 * h / w))), Image.LANCZOS)
    os.makedirs(os.path.join(SRC, 'preview'), exist_ok=True)
    pv.save(os.path.join(SRC, 'preview', 'p07.jpg'), quality=88)
    print('preview saved')
