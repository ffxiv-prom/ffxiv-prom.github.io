import os
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw

SRC = r'F:\AiDir\retro-bar-site\ff14screenshot'
OUT = r'F:\AiDir\retro-bar-site\assets\img'

# (源文件, 输出, 横向裁剪锚点 0=最左 0.5=居中 1=最右, 亮度)
JOBS = [
    ('shot-01.png', 'photo-01.jpg', 0.50, 1.45),
    ('shot-02.png', 'photo-02.jpg', 0.50, 1.56),
    ('shot-03.png', 'photo-03.jpg', 0.50, 1.54),
    ('shot-04.png', 'photo-04.jpg', 0.50, 1.46),
    ('shot-05.png', 'photo-05.jpg', 0.50, 1.62),
    ('shot-06.png', 'photo-06.jpg', 0.28, 1.44),
    ('shot-07.png', 'photo-07.jpg', 0.50, 1.58),
]

UI_H = 80  # 顶部 UI 条


def warm(im, strength=0.06):
    r, g, b = im.split()
    r = r.point(lambda v: min(255, int(v * (1 + strength))))
    b = b.point(lambda v: int(v * (1 - strength * 0.8)))
    return Image.merge('RGB', (r, g, b))


def grain(im, amount=7):
    w, h = im.size
    noise = Image.effect_noise((w, h), amount).convert('L')
    noise = noise.filter(ImageFilter.GaussianBlur(0.4))
    return Image.blend(im, Image.merge('RGB', (noise, noise, noise)), 0.05)


def vignette(im, strength=0.22):
    w, h = im.size
    mask = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((-w * 0.22, -h * 0.22, w * 1.22, h * 1.22), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(min(w, h) * 0.18))
    dark = ImageEnhance.Brightness(im).enhance(1 - strength)
    return Image.composite(im, dark, mask)


for src, out, fx, bright in JOBS:
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    w, h = im.size
    im = im.crop((0, UI_H, w, h))

    w, h = im.size
    tw = int(round(h * 4 / 3))
    if tw > w:
        tw = w
        th = int(round(w * 3 / 4))
    else:
        th = h
    x0 = int(round((w - tw) * fx))
    y0 = int(round((h - th) * 0.5))
    im = im.crop((x0, y0, x0 + tw, y0 + th))

    im = im.resize((1200, 900), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(bright)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(0.95)
    im = im.point(lambda v: int(255 * ((v / 255) ** 0.90)))
    im = warm(im, 0.06)
    im = grain(im, 7)
    im = vignette(im, 0.22)

    im.save(os.path.join(OUT, out), quality=86, optimize=True)
    print(out, im.size, os.path.getsize(os.path.join(OUT, out)) // 1024, 'KB')
