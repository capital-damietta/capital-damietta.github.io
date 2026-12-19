#!/usr/bin/env python3
import re, html, json, os, urllib.parse

SITE = 'https://capital-damietta.github.io'
h = open('index.html', encoding='utf-8').read()

cards = re.findall(r'<article class="card" id="(unit-\d+)" data-kind="([^"]*)" data-reveal>(.*?)</article>', h, re.S)
print('cards', len(cards))

def txt(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()

def build(uid, kind, body):
    pic = re.search(r'<picture>(.*?)</picture>', body, re.S)
    picture = pic.group(1) if pic else ''
    img = re.search(r'<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"', body)
    img_src = img.group(1) if img else ''
    img_alt = html.unescape(img.group(2)) if img else ''
    price_html = re.search(r'<div class="card-price">(.*?)</div>', body, re.S).group(1)
    price = re.search(r'<p class="([^"]*)">([^<]*)</p>', price_html)
    price_cls, price_txt = (price.group(1), price.group(2)) if price else ('price', '')
    size = re.search(r'<span class="size">([^<]*)</span>', price_html)
    size = size.group(1) if size else ''
    title = txt(re.search(r'<h3>(.*?)</h3>', body, re.S).group(1))
    place = re.search(r'<p class="place">(.*?)</p>', body, re.S)
    place = txt(place.group(1)) if place else ''
    terms = re.search(r'<p class="terms">(.*?)</p>', body, re.S)
    terms = txt(terms.group(1)) if terms else ''
    meta = re.findall(r'<li>(.*?)</li>', body, re.S)
    meta = [txt(m) for m in meta]
    wa = re.search(r'class="card-link" href="([^"]*)"', body)
    wa = html.unescape(wa.group(1)) if wa else 'https://wa.me/201092875781'
    fine = re.search(r'<p class="fine">(.*?)</p>', body, re.S)
    fine = txt(fine.group(1)) if fine else 'الصورة من إعلان إيهاب، والتفاصيل زي ما هي في إعلانه.'

    page_url = '%s/%s.html' % (SITE, uid)
    share_text = 'شوف الوحدة دي: %s — %s\n%s' % (title, place, page_url)
    share = 'https://wa.me/?text=' + urllib.parse.quote(share_text)
    wa_q = 'https://wa.me/201092875781?text=' + urllib.parse.quote('السلام عليكم Ehab Taha، شفت %s على الموقع وعايز أعرف تفاصيلها.' % title)

    price_class = 'price na' if 'na' in price_cls else 'price'
    meta_html = ''.join('<li>%s</li>' % m for m in meta)
    pic_html = '<picture>%s</picture>' % picture if picture else ''

    return '''<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — {place} | CAPITAL</title>
<meta name="description" content="{title} في {place}. {price_txt}، {size}. {terms} — من إعلانات Ehab Taha، والتفاصيل النهائية من المكتب.">
<meta name="theme-color" content="#0c0c0e">
<link rel="canonical" href="{page_url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="CAPITAL – Real Estate Investments">
<meta property="og:title" content="{title} — {place}">
<meta property="og:description" content="{price_txt} · {size} · {terms}">
<meta property="og:image" content="{img_abs}">
<meta property="og:url" content="{page_url}">
<meta property="og:locale" content="ar_EG">
<link rel="icon" href="./brand/favicon.png">
<link rel="apple-touch-icon" href="./brand/apple-touch-icon.png">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="stylesheet" href="./styles.css?v=18">
</head><body class="unit-page">
<header class="hdr is-scrolled"><div class="hdr-in">
  <a class="hdr-logo-link" href="./" aria-label="CAPITAL — الرئيسية"><picture><source type="image/webp" srcset="./brand/logo-capital.webp"><img class="hdr-logo" src="./brand/logo-capital.png" alt="CAPITAL — Real Estate Investments" width="112" height="49"></picture></a>
  <a class="hdr-cta" href="{wa_q}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6c-4.6 0-8.3 3.4-8.3 7.6 0 1.6.5 3 1.4 4.2L4 20.4l5.2-1.3c.9.3 1.8.4 2.8.4 4.6 0 8.3-3.4 8.3-7.6S16.6 3.6 12 3.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>واتساب</span></a>
</div></header>
<main>
<section class="unit-top"><div class="wrap">
  <p class="kicker"><b>{num}</b> وحدة</p>
  <h1>{title}</h1>
  <p class="unit-place">{place} · {kind}</p>
</div></section>
<section class="unit-detail"><div class="wrap unit-grid">
  <figure class="unit-photo">{pic_html}<figcaption>{fine}</figcaption></figure>
  <div class="unit-facts">
    <div class="card-price"><p class="{price_class}">{price_txt}</p><span class="size">{size}</span></div>
    <p class="terms">{terms}</p>
    <ul class="meta">{meta_html}</ul>
    <div class="unit-cta">
      <a class="btn btn-accent" href="{wa_q}">اسأل عن الوحدة على واتساب</a>
      <a class="btn btn-line" href="{share}" target="_blank" rel="noopener">شارك على واتساب</a>
      <button class="copy-btn copy-wide" type="button" data-copy-url="{page_url}">انسخ رابط الوحدة</button>
    </div>
    <p class="fine">الصورة والتفاصيل من إعلان إيهاب، والسعر النهائي والشروط من المكتب.</p>
  </div>
</div></section>
<section class="unit-next"><div class="wrap unit-next-in">
  <a class="btn btn-line" href="./#units">كل الوحدات</a>
  <a class="btn btn-line" href="./#calc">احسب القسط</a>
  <a class="btn btn-line" href="./#contact">كلم إيهاب</a>
</div></section>
</main>
<footer class="foot"><div class="wrap foot-in">
  <img class="foot-logo" src="./brand/logo-white.png" alt="CAPITAL" width="110" height="15" loading="lazy">
  <p>الوحدات والأسعار مكتوبة زي ما إيهاب معلنها، والصور من إعلاناته. كل رقم بيتأكد مع إيهاب قبل أي اتفاق.</p>
</div></footer>
<script src="./script.js?v=18" defer></script>
</body></html>
'''.format(title=title, place=place, price_txt=price_txt, size=size, terms=terms, page_url=page_url,
           img_abs=SITE + '/' + img_src.lstrip('./'), wa_q=wa_q, share=share, meta_html=meta_html,
           pic_html=pic_html, fine=fine, price_class=price_class, num=uid.split('-')[1], kind=kind)

data = []
for uid, kind, body in cards:
    open(uid + '.html', 'w', encoding='utf-8').write(build(uid, kind, body))
    t = txt(re.search(r'<h3>(.*?)</h3>', body, re.S).group(1))
    data.append({'id': uid, 'title': t})
print('pages written', len(data))
json.dump(data, open('/tmp/site/units.json', 'w'), ensure_ascii=False, indent=1)
