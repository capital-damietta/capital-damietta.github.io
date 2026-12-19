#!/usr/bin/env python3
"""Drop real office/signage photos into the CAPITAL site.

usage: add-office-photos.py --caption "من المكتب" [--replace] IMG [IMG ...]
Each image is normalised (EXIF-rotated, max 1600px wide, webp+jpg) into
photos/office-N.* and the <!-- office:start/end --> region of index.html is
rebuilt. Run with --preview to write the block to a temp file instead of editing.
"""
import sys, os, json, argparse, subprocess
from PIL import Image, ImageOps

ap = argparse.ArgumentParser()
ap.add_argument('images', nargs='+')
ap.add_argument('--caption', default='من صور إيهاب')
ap.add_argument('--kicker', default='من المكتب')
ap.add_argument('--site', default='/tmp/site/capital-damietta')
ap.add_argument('--preview', action='store_true')
ap.add_argument('--max', type=int, default=1600)
a = ap.parse_args()

os.makedirs(os.path.join(a.site, 'photos'), exist_ok=True)
figs = []
for i, src in enumerate(a.images, 1):
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert('RGB')
    w, h = im.size
    if w > a.max:
        im = im.resize((a.max, round(h * a.max / w)), Image.LANCZOS)
    base = os.path.join(a.site, 'photos', 'office-%d' % i)
    im.save(base + '.jpg', 'JPEG', quality=82, optimize=True, progressive=True)
    im.save(base + '.webp', 'WEBP', quality=82, method=6)
    w, h = im.size
    figs.append(
        '<figure><picture><source type="image/webp" srcset="./photos/office-{n}.webp">'
        '<img src="./photos/office-{n}.jpg" alt="{cap}" width="{w}" height="{h}" loading="lazy" decoding="async">'
        '</picture><figcaption>{cap}</figcaption></figure>'.format(n=i, cap=a.caption, w=w, h=h))
    print('wrote', base + '.jpg', '%dx%d' % (w, h), '%d KB' % (os.path.getsize(base + '.jpg') // 1024))

block = ('<section class="office" aria-label="{k}"><p class="office-kicker">{k}</p>'
         '<div class="office-grid">{figs}</div></section>').format(k=a.kicker, figs=''.join(figs))

if a.preview:
    open('/tmp/site/office-block.html', 'w', encoding='utf-8').write(block)
    print('preview block -> /tmp/site/office-block.html')
else:
    p = os.path.join(a.site, 'index.html')
    h = open(p, encoding='utf-8').read()
    start = '<!-- office:start -->'; end = '<!-- office:end -->'
    i, j = h.index(start) + len(start), h.index(end)
    h = h[:i] + '\n  ' + block + '\n  ' + h[j:]
    open(p, 'w', encoding='utf-8').write(h)
    print('index.html updated,', len(figs), 'photos')
