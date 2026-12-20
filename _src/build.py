"""Run python3 _src/build.py in the repository root before committing."""
from pathlib import Path
import json
import re
from hashlib import sha256
from html import escape

base='https://www.fotoboxverleih-rosskopf.de/'
brand='Fotoboxverleih Roßkopf'
pages={
'index':('Startseite', 'Fotobox & Fotospiegel mieten in Titting und Umgebung', 'Fotobox ab 179 € oder Magic Mirror ab 229 € für deine Feier in Eichstätt, Beilngries, Greding und Ingolstadt. Auf- und Abbau inklusive. Termin anfragen.'),
'leistungen':('Fotobox', 'Fotobox mit Sofortdruck mieten | Titting & Umgebung', 'Fotobox mit Sofortdruck ab 299 € inklusive 350 Ausdrucken und eigenem Layout. Vergleiche Digital, Klassik und Druckflatrate für deine Feier.'),
'fotospiegel-mieten':('Fotospiegel', 'Fotospiegel mieten in Eichstätt & Umgebung | Magic Mirror', 'Magic Mirror ab 229 € für deine Feier in Eichstätt, Beilngries, Greding und Ingolstadt. Mit Sofortdruck ab 349 €. Vergleiche die Pakete und frag deinen Termin an.'),
'audio-gaestebuch-mieten':('Gästebücher', 'Audio-Gästebuch & Video-Gästebuch mieten | Titting', 'Gästetelefon für Hochzeit oder Geburtstag in Titting, Eichstätt und Umgebung mieten. Einzeln anfragen oder zur Fotobox für 40 € (Audio) oder 60 € (Video) buchen.'),
'fotobox-extras':('Zubehör', 'Candy-Bar, Traubogen & Fotohintergründe mieten | Titting', 'Zubehör für deine Hochzeit rund um Titting. Traubogen aus Holz für 50 €, Fotohintergründe für 30 € und Candy-Bar zur Fotobox für 45 €.'),
'persoenliches':('Persönliches','Tobias Roßkopf aus Titting','Wer bringt die Fotobox zu deiner Feier? Ich bin Tobias und kümmere mich von der Planung bis zum Abbau persönlich um deine Fotobox.'),
'kontakt':('Kontakt','Wunschtermin anfragen','Frag Tobias nach einem freien Termin für Fotobox, Fotospiegel, Gästebuch oder Zubehör. Per Formular, Telefon oder E-Mail.'),
'fotobox-ingolstadt':('Fotobox','Fotobox mieten in Ingolstadt ab 179 €','Fotobox oder Magic Mirror für Hochzeit, Geburtstag und Firmenfeier in Ingolstadt. Vergleiche Preise, plane die Anlieferung und frag deinen Termin an.'),
'fotobox-eichstaett':('Fotobox','Fotobox mieten in Eichstätt ab 179 €','Plane deine Feier in Eichstätt mit Tipps zu Platzbedarf, Druckformaten und Aufbau für private Feiern und Firmenveranstaltungen.'),
'rechtliches':('Rechtliches','Impressum, Datenschutz und AGB','Anbieterinformationen, Datenschutzerklärung und Mietbedingungen für den Fotoboxverleih von Tobias Roßkopf in Titting.'),
'404':('','Seite nicht gefunden','Zurück zum Fotoboxverleih Roßkopf.')}
contact='<a href="mailto:info@fotoboxverleih-rosskopf.de">info@fotoboxverleih-rosskopf.de</a><a href="tel:+4915228494252">+49 1522 8494252</a>'
business={'@type':'LocalBusiness','@id':base+'#verleih','name':brand,'url':base,'telephone':'+4915228494252','email':'info@fotoboxverleih-rosskopf.de','image':base+'startseite-fotobox.webp','alternateName':'Paparossi Fotobox','address':{'@type':'PostalAddress','streetAddress':'Dr.-Kurz-Platz 5','postalCode':'85135','addressLocality':'Titting','addressCountry':'DE'},'areaServed':['Titting','Eichstätt','Beilngries','Greding','Ingolstadt','Kinding','Kipfenberg','Denkendorf','Thalmässing','Hilpoltstein','Weißenburg in Bayern','Berching']}
offers = {
    'leistungen': [
        ('Fotobox Digital', 179, 'digital'),
        ('Fotobox Klassik mit Sofortdruck', 299, 'klassik'),
        ('Fotobox Komplettpaket', 449, 'premium'),
    ],
    'fotospiegel-mieten': [
        ('Fotospiegel Digital', 229, 'digital'),
        ('Fotospiegel Klassik mit Sofortdruck', 349, 'klassik'),
        ('Fotospiegel Komplettpaket', 499, 'premium'),
    ],
    'audio-gaestebuch-mieten': [
        ('Audio-Gästebuch mit Fotobox', 40, 'audio'),
        ('Video-Gästebuch mit Audiofunktion zur Fotobox', 60, 'audio-video'),
    ],
    'fotobox-extras': [
        ('Traubogen aus Holz', 50, 'holz'),
        ('Sofortbildkamera Instax Square SQ1', 25, 'instax'),
        ('Fotohintergrund mit weißem Vorhang', 30, 'hintergruende'),
        ('Pailletten-Hintergrund', 30, 'pailletten'),
        ('Candy-Bar mit Fotobox', 45, 'candybar'),
    ],
}
offers['leistungen'] += offers['fotospiegel-mieten']
offers['index'] = offers['leistungen']
business.update(logo=base+'kamera.svg',sameAs=['https://www.instagram.com/paparossi_photobooth/'])
towns='Titting · Eichstätt · Beilngries · Greding · Ingolstadt und Umgebung'
def package_offer(match, home):
    choice, label, name, price = match.group(1).split('|')
    inquiry = f'<a href="kontakt.html?p={choice}#contactForm" aria-label="{label}">'
    button = '<span class="ask">Anfragen <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg></span>'
    if not home:
        return f'{inquiry}<span>{name}<strong>{price}</strong></span>{button}</a>'
    page = 'leistungen.html' if name == 'Fotobox' else 'fotospiegel-mieten.html'
    return (f'<div class="offer"><a class="product" href="{page}">{name}</a>'
            f'{inquiry}<strong>{price}</strong>{button}</a></div>')

sections={'contact':contact, 'towns':towns, 'plans':Path('_src/pakete.html').read_text(),
          'region':Path('_src/region.html').read_text()}
css_version=sha256(Path('site.css').read_bytes()).hexdigest()[:10]
share_images={'fotobox-extras':'hexagon-traubogen.webp','fotobox-ingolstadt':'fotobox-komplettsetup-sofortdruck.webp','index':'social-preview-fotoboxverleih-rosskopf.jpg','leistungen':'fotoboxen-1450.webp','audio-gaestebuch-mieten':'video-gaestebuch.webp',
              'fotospiegel-mieten':'fotospiegel-gruppenfoto.webp'}
questions=json.loads(Path('_src/fragen.json').read_text())
sections['faq']=''.join(f'<details><summary>{escape(q)}</summary><p>{escape(a)}</p></details>' for q,a in questions)
local_pages = {'Eichstätt': 'fotobox-eichstaett.html', 'Ingolstadt': 'fotobox-ingolstadt.html'}
places = []
for town in business['areaServed']:
    label = escape(town)
    if town in local_pages:
        label = f'<a href="{local_pages[town]}">{label}</a>'
    places.append(f'<li>{label}</li>')
sections['places'] = ''.join(places)
urls=[]
for slug,(label,title,desc) in pages.items():
    url=base+('' if slug=='index' else slug+'.html')
    meta='<meta name="robots" content="noindex">'
    if slug!='404':
        urls.append(url)
        meta=f'<meta name="robots" content="max-image-preview:large"><link rel="canonical" href="{url}"><meta property="og:url" content="{url}">'
    title=escape(title if slug in ('index','leistungen','fotospiegel-mieten','audio-gaestebuch-mieten','fotobox-extras') else title+' | '+brand)
    nav=''.join('<a '+('aria-current="page" ' if key==slug else 'class="active" ' if name==label else '')+f'href="{key+".html" if key!="index" else "/"}">{name}</a>' for key,(name,*_) in list(pages.items())[:7])
    schema={'@context':'https://schema.org','@graph':[business,{'@type':'WebPage','url':url,'name':pages[slug][1],'about':{'@id':business['@id']}}]}
    if slug!='404':
        website={'@type':'WebSite','@id':base+'#website','url':base,'name':brand,'publisher':{'@id':business['@id']}}
        schema['@graph'][1].update(isPartOf={'@id':website['@id']},inLanguage='de-DE',description=desc)
        schema['@graph'].append(website)
    if slug == 'audio-gaestebuch-mieten':
        for model, anchor, image in [
            ('Audio-Gästebuch', 'audio', 'audio-gaestebuch.webp'),
            ('Video-Gästebuch', 'audio-video', 'video-gaestebuch.webp'),
        ]:
            schema['@graph'].append({
                '@type': 'Service',
                '@id': f'{url}#{anchor}-einzelmiete',
                'name': f'{model} einzeln mieten',
                'serviceType': 'Gästetelefon-Verleih',
                'image': base + image,
                'url': f'{url}#{anchor}',
                'provider': {'@id': business['@id']},
                'areaServed': business['areaServed'],
            })
    for name, price, anchor in offers.get(slug, []):
        schema['@graph'].append({
            '@type': 'Service',
            'name': name,
            'provider': {'@id': business['@id']},
            'offers': {
                '@type': 'Offer',
                'price': price,
                'priceCurrency': 'EUR',
                'url': f'{url}#{anchor}',
            },
        })
    if slug not in ('404','index'):
        schema['@graph'].append({'@type':'BreadcrumbList','itemListElement':[
            {'@type':'ListItem','position':1,'name':'Startseite','item':base},
            {'@type':'ListItem','position':2,'name':pages[slug][1],'item':url}]})
    body=Path('_src/'+slug+'.html').read_text()
    for key, fragment in sections.items():
        body=body.replace('{{'+key+'}}',fragment)
    body=re.sub(r'{{offer:([^}]+)}}', lambda m: package_offer(m, slug=='index'), body)
    intro_style='<style>\n.index .intro img{object-position:center 72%;opacity:.84;mask-image:linear-gradient(90deg,transparent,#0002 25%,black 64%)}\n@media(max-width:1050px){.index .intro img{mask-image:linear-gradient(90deg,transparent,#0002 52%,black 93%)}}\n@media(max-width:800px){.index .intro img{mask-image:linear-gradient(transparent,#0002 29%,black 55%)}}\n</style>\n' if slug=='index' else ''
    if slug=='fotospiegel-mieten':
        schema['@graph'].append({'@type':'FAQPage','@id':url+'#fragen','isPartOf':{'@id':url},'mainEntity':[
            {'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in questions]})
    schema['@graph'][1]['@id']=url
    if slug in share_images:
        schema['@graph'][1]['primaryImageOfPage']={'@type':'ImageObject','url':base+('startseite-fotobox.webp' if slug=='index' else share_images[slug])}
    preview=base+share_images.get(slug,'header-produkte.webp')
    preview_meta=''
    if slug=='index':
        alt='Fotoboxverleih Roßkopf – Fotobox, Sofortdruck und Event-Extras'
        preview_meta=f"""<meta property="og:image:secure_url" content="{preview}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{preview}">
<meta name="twitter:image:alt" content="{alt}">"""
    root='<base href="/">' if slug=='404' else ''
    Path(slug+'.html').write_text(f'''<!doctype html>
<html lang="de"><head>
<meta charset="utf-8">{root}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
{meta}<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:image" content="{preview}">{preview_meta}<meta property="og:type" content="website">
<link rel="icon" href="kamera.svg" type="image/svg+xml">
<link rel="preload" href="plus-jakarta-sans-v12-latin-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css?v={css_version}"><script defer src="site.js?v={sha256(Path('site.js').read_bytes()).hexdigest()[:10]}"></script>
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script>
{intro_style}</head><body>
<a class="skip" href="#inhalt">Zum Inhalt</a>
<header><div class="wrap bar">
<a class="brand" href="/" aria-label="{brand} – Startseite"><img src="kamera.svg" width="72" height="57" alt=""><span>Fotoboxverleih<strong>Rosskopf</strong></span></a>
<button id="menu" aria-expanded="false" aria-controls="links">Menü</button>
<nav id="links" aria-label="Hauptnavigation">{nav}</nav>
<a class="btn appointment" href="kontakt.html#contactForm"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="17" rx="2"/><path d="M7 2v6m10-6v6M2 11h20"/></svg>Wunschtermin anfragen</a>
</div></header>
<main id="inhalt" class="{slug}">
{body}
</main>
<footer><div class="wrap"><div><strong>{brand}</strong>{contact}
<div class="chat"><a href="https://wa.me/{business['telephone'].lstrip('+')}" rel="noreferrer"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3.5 17A10 10 0 1 1 7 20.6L2 22z"/><path fill="currentColor" stroke="none" d="M8 6.5q1-.3 1.4.5l1 2.4q.2.5-.9 1.6 1.2 2.5 3.8 3.4l1.2-1.4q.3-.3.8 0l2.4 1.2q.4 2.4-2.5 3-3.1 0-6.3-3.3T7 7.3z"/></svg>Schreib mir auf WhatsApp</a></div>
<a class="instagram" href="https://www.instagram.com/paparossi_photobooth/" aria-label="Auf Instagram folgen – @paparossi_photobooth">
  <span class="ig-icon"><svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.6"/><circle cx="18" cy="6.3" r="1.25" fill="currentColor" stroke="none"/>
  </svg></span>
  <span><b>Auf Instagram folgen</b><span>@paparossi_photobooth</span></span>
  <svg class="ig-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
</a></div>
<div>{nav}</div><div><a href="rechtliches.html#impressum">Impressum</a><a href="rechtliches.html#datenschutz">Datenschutz</a><a href="rechtliches.html#agb">Mietbedingungen</a></div>
</div></footer>
</body></html>''')
Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls)+'</urlset>\n')
