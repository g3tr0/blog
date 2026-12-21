from icons import icon
from pathlib import Path
import subprocess,json,html,re,struct
root=Path('dist')
def tr(pt,en):
    return f'<span lang="pt-BR">{pt}</span><span lang="en">{en}</span>'
preferences=Path('preferences.html').read_text()
def route(href,key,label,current):
    mark=f' aria-current="{current}"' if current else ''
    return f'<a class="press" href="{href}"{mark}>{icon(key)}{label}</a>'
def reserve_image(match):
    asset=root/match.group(1)
    with asset.open('rb') as f:
        header=f.read(24)
    width,height=struct.unpack('>II',header[16:24])
    return f'{match.group(0)} width="{width}" height="{height}"'

def write(name,title,content):
    reader=name.endswith('/index.html')
    at_home=name=='index.html'
    routes=route('/','home',tr('Início','Home'),'page' if at_home else '')+route('/articles.html','articles',tr('Artigos','Articles'),'' if at_home else 'true' if reader else 'page')
    # nav.js runs right after the bar so it is drawn in its final shape on first paint.
    navigation=f'<header class="navigation"><nav class="routes" aria-label="Principal">{routes}</nav><div class="preferences">{preferences}</div></header><script src="/nav.js?v=27"></script>'
    footer='' if reader else '<footer>© 2026 <a href="/">g3tr0</a></footer>'
    fragment='\n'.join([navigation,content,footer])
    s=Path('template.html').read_text().replace('TITLE',title).replace('PAGE_BODY',fragment)
    (root/name).write_text(s)
items=sorted(json.loads(Path('articles/index.json').read_text())['articles'],key=lambda a:a.get('date',''),reverse=True)
rows=[]
latest=next((item for item in items if not item.get('draft')),None)
card=''
for a in items:
    slug=a['slug']
    plain=html.escape(a.get('shortTitle',a['title']['pt']))
    title=plain if a.get('shortTitle') else tr(plain,html.escape(a['title']['en']))
    url='/'+slug+'/'
    if a.get('draft'):
        stamp='<span>'+tr('Rascunho','Draft')+'</span>'
    else:
        date=a['date']
        y,m,d=date.split('-')
        months=['jan fev mar abr mai jun jul ago set out nov dez','jan feb mar apr may jun jul aug sep oct nov dec']
        when=tr(*(f'{d} {names.split()[int(m)-1]} {y}' for names in months))
        stamp=f'<time datetime="{date}">{when}</time>'
    palette=html.escape(a.get('palette','gold'))
    meta=f'<span class="meta">{stamp}<span>{a["readTime"]["pt"]}</span></span>'
    cover=html.escape(a['cover'])
    kicker=f'<span class="kicker">{html.escape(a["tag"])}</span>' if a.get('tag') else ''
    if a is latest:
        card=f'<a class="card" href="{url}"><img width="1536" height="1024" src="/{cover}" alt=""><div class="details">{meta}<h2>{title}</h2></div></a>'
    picture=f'<img width="1536" height="1024" src="/{cover}" alt="">' if a is latest else ''
    rows.append(f'<a class="note{" lead" if a is latest else ""}" href="{url}">{picture}<span class="body"><span class="when">{stamp}</span><h2>{title}</h2><span class="foot"><span>{a["readTime"]["pt"]}</span><span class="go">{tr("Ler","Read")}{icon("arrow")}</span></span></span></a>')
    body=''
    for lang in ['pt','en']:
        src=Path(f'articles/{lang}/{slug}.md').read_text().split('---',2)[-1]
        out=subprocess.run(['pandoc','-f','gfm-raw_html','-t','html5','--no-highlight','--wrap=none','--id-prefix',lang+'-'],input=src,text=True,capture_output=True,check=True).stdout
        out=out.replace('src="articles/', 'src="/articles/').replace('<h1 ','<h2 ').replace('</h1>','</h2>')
        out=re.sub(r'<img src="/(articles/images/[a-zA-Z0-9_/-]+[.]png)"',reserve_image,out)
        body+=f'<div class="prose" lang="{("pt-BR" if lang=="pt" else "en")}">{out}</div>'
    (root/slug).mkdir(exist_ok=True)
    write(slug+'/index.html',plain,f'''
    <main class="reader">
      <nav class="toc" aria-labelledby="toc-label" hidden>
        <div id="toc-label">{tr("Índice","Contents")}</div>
        <ul id="toc-links"></ul>
      </nav>
      <article class="{palette}">
        <header class="lead"><img class="cover" width="1536" height="1024" src="/{cover}" alt=""><div class="lead-copy">{kicker}<h1>{title}</h1>{meta}</div></header>
        {body}
      </article>
      <div class="article-actions"><a class="press back-top" href="#top">{tr("Voltar ao topo","Back to top")}</a></div>
    <dialog><button class="press" id="close" aria-label="Fechar / Close">×</button><img alt=""></dialog>
    </main>''')
write('articles.html','Artigos · g3tr0',f'<main class="archive"><h1>{tr("Artigos","Articles")}</h1><div class="notes">{"".join(rows)}</div></main>')
write('index.html','Gustavo Ribeiro · g3tr0',f'''
<main class="home">
<div class="hero{"" if card else " solo"}">
<section>
<p class="role">Research · Offensive Security</p>
<h1>g3tr0</h1>
<p class="bio">{tr("Meu nome é Gustavo Ribeiro e atualmente atuo com Offensive Security. Também sou pesquisador independente de AI Security e, nas horas livres, participo de programas de Bug Bounty.","My name is Gustavo Ribeiro and I currently work in Offensive Security. I'm also an independent AI Security researcher and, in my spare time, I take part in Bug Bounty programs.")}</p>
</section>
<div class="links"><a class="press" href="https://www.linkedin.com/in/gustavo-ribeiro-9b2899267/" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">{icon("linkedin")}</a><a class="press" href="https://x.com/uhGusta" target="_blank" rel="noopener" aria-label="X" title="X">{icon("x")}</a></div>
{card}
<a class="press cta" href="/articles.html">{icon("articles")}{tr("Artigos","Articles")}{icon("arrow")}</a>
</div>
</main>''')
