#!/usr/bin/env python3
"""Verifica os links externos do site de Cálculo 1.

Uso:  python3 ferramentas/verificar-links.py [saida.md]

Percorre todas as páginas .html, reúne os links http(s) (sem repetir) e testa cada um:
- vídeos do YouTube: pela interface oEmbed, que responde erro para vídeo removido ou privado
  (a página comum do YouTube responde 200 mesmo quando o vídeo não existe);
- Moodle e Aprender: só confirma que o servidor responde, pois o conteúdo exige login;
- demais: pedido HEAD e, se o servidor recusar HEAD, GET.
Não altera nenhum arquivo do site. Gera um relatório em Markdown.
"""
import os, re, sys, ssl, json, time, html
import urllib.request, urllib.error
from urllib.parse import urlparse, quote, parse_qs
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
from datetime import date

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'relatorio-links.md')
UA = 'Mozilla/5.0 (verificador de links; site Calculo 1)'
LOGIN = ('aprender.ead.unb.br', 'moodle.mat.unb.br')
IGNORAR = ('creativecommons.org', 'www.w3.org')

def contexto_ssl():
    ctx = ssl.create_default_context()
    # Pythons instalados pelo python.org não trazem certificados; usa os do sistema se houver.
    for cafile in ('/etc/ssl/cert.pem', '/etc/ssl/certs/ca-certificates.crt'):
        if os.path.exists(cafile):
            ctx.load_verify_locations(cafile)
    try:
        import certifi
        ctx.load_verify_locations(certifi.where())
    except Exception:
        pass
    return ctx
CTX = contexto_ssl()

def pedir(url, metodo='HEAD', tempo=20):
    req = urllib.request.Request(url, method=metodo, headers={'User-Agent': UA, 'Accept-Language': 'pt-BR'})
    with urllib.request.urlopen(req, timeout=tempo, context=CTX) as r:
        return r.status, r.geturl()

def id_youtube(url):
    u = urlparse(url)
    if u.netloc == 'youtu.be':
        return u.path.strip('/').split('/')[0]
    if 'youtube.com' in u.netloc:
        q = parse_qs(u.query)
        if 'v' in q: return q['v'][0]
        m = re.match(r'/(?:embed|shorts)/([^/?]+)', u.path)
        if m: return m.group(1)
    return None

def testar(url):
    host = urlparse(url).netloc
    vid = id_youtube(url)
    for tentativa in range(3):
        try:
            if vid:
                api = 'https://www.youtube.com/oembed?format=json&url=' + quote('https://www.youtube.com/watch?v=' + vid, safe='')
                st, _ = pedir(api, 'GET')
                return 'ok', f'vídeo disponível'
            if host in LOGIN:
                st, final = pedir(url, 'GET')
                return 'login', 'servidor responde; conteúdo exige login'
            try:
                st, final = pedir(url, 'HEAD')
            except urllib.error.HTTPError as e:
                if e.code in (403, 405, 501):
                    st, final = pedir(url, 'GET')
                else:
                    raise
            nota = f'HTTP {st}' + (f' → redireciona para {final}' if final.rstrip('/') != url.rstrip('/') else '')
            return 'ok', nota
        except urllib.error.HTTPError as e:
            if vid and e.code in (401, 403):
                return 'quebrado', 'vídeo privado ou com incorporação bloqueada'
            if vid and e.code in (400, 404):
                return 'quebrado', 'vídeo removido ou inexistente'
            if e.code in (429, 500, 502, 503, 504) and tentativa < 2:
                time.sleep(3 * (tentativa + 1)); continue
            return 'quebrado', f'HTTP {e.code}'
        except Exception as e:
            if tentativa < 2:
                time.sleep(2); continue
            msg = str(getattr(e, 'reason', e))
            return 'erro', msg[:120]

def coletar():
    onde = defaultdict(set)
    for raiz, _, arqs in os.walk(RAIZ):
        if '/.git' in raiz: continue
        for a in arqs:
            if not a.endswith('.html'): continue
            p = os.path.join(raiz, a)
            s = open(p, encoding='utf-8').read()
            for h in re.findall(r'href="(https?://[^"]+)"', s):
                h = html.unescape(h)
                if urlparse(h).netloc in IGNORAR: continue
                onde[h].add(os.path.relpath(p, RAIZ))
    return onde

def main():
    onde = coletar()
    urls = sorted(onde)
    print(f'{len(urls)} links externos distintos; testando...', file=sys.stderr)
    with ThreadPoolExecutor(max_workers=8) as ex:
        res = dict(zip(urls, ex.map(testar, urls)))
    grupos = defaultdict(list)
    for u in urls: grupos[res[u][0]].append(u)
    hosts = defaultdict(lambda: defaultdict(int))
    for u in urls: hosts[urlparse(u).netloc][res[u][0]] += 1
    L = [f'# Verificação de links externos', '', f'Data: {date.today().strftime("%d/%m/%Y")}. Links distintos: {len(urls)}.', '',
         '| Situação | Quantidade |', '|---|---|']
    nomes = {'ok': 'funcionando', 'login': 'exige login (servidor responde)', 'quebrado': 'quebrado', 'erro': 'sem resposta / erro de rede'}
    for k in ('ok', 'login', 'quebrado', 'erro'):
        L.append(f'| {nomes[k]} | {len(grupos[k])} |')
    L += ['', '## Por site', '', '| Site | ok | login | quebrado | erro |', '|---|---|---|---|---|']
    for h in sorted(hosts, key=lambda h: -sum(hosts[h].values())):
        d = hosts[h]; L.append(f'| {h} | {d["ok"]} | {d["login"]} | {d["quebrado"]} | {d["erro"]} |')
    for k in ('quebrado', 'erro', 'login'):
        if not grupos[k]: continue
        L += ['', f'## {nomes[k].capitalize()}', '']
        for u in grupos[k]:
            pags = sorted(onde[u])
            L.append(f'- {u}  \n  {res[u][1]}. Aparece em: ' + ', '.join(pags[:4]) + (f' e mais {len(pags)-4}' if len(pags) > 4 else ''))
    open(SAIDA, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print('\n'.join(L[:12]), file=sys.stderr)
    print(f'Relatório: {SAIDA}', file=sys.stderr)
    sys.exit(1 if grupos['quebrado'] else 0)

if __name__ == '__main__':
    main()
