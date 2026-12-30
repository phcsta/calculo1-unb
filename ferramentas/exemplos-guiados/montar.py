#!/usr/bin/env python3
"""Monta os exemplos guiados (que vão sumindo) a partir dos .md do Luna e insere nas páginas de treino."""
import re, subprocess, sys, os, html
D = os.path.dirname(os.path.abspath(__file__)); ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(D))
MOD = {'Modulo-1': [('fatoracao', 'Semana 02'), ('quociente', 'Semana 05')],
       'Modulo-2': [('cadeia', 'Semana 06'), ('implicita', 'Semana 07')],
       'Modulo-3': [('substituicao', 'Semana 12'), ('partes', 'Semana 13'), ('fracoes', 'Semana 14')]}
CORR = {}   # correções revisadas: id -> [(texto exato, novo)]
exec(open(os.path.join(D, 'correcoes.py'), encoding='utf-8').read()) if os.path.exists(os.path.join(D, 'correcoes.py')) else None

def mml(t, bloco=False):
    r = subprocess.run(['pandoc', '-f', 'markdown+tex_math_dollars-implicit_figures', '-t', 'html', '--mathml'], input=t, capture_output=True, text=True, check=True).stdout.strip()
    if not bloco: r = re.sub(r'^<p>(.*)</p>$', r'\1', r, flags=re.S)
    return r

def ler(id_):
    s = open(os.path.join(D, id_ + '.md'), encoding='utf-8').read()
    for a, b in CORR.get(id_, []):
        assert s.count(a) == 1, (id_, a); s = s.replace(a, b)
    s = re.sub(r'\\boxed\{(.*)\}\s*$', r'\1', s, flags=re.M)   # sem caixas
    tema = re.search(r'^# TEMA:\s*(.+)$', s, re.M).group(1).strip()
    intro = re.search(r'^INTRO:\s*(.+)$', s, re.M).group(1).strip()
    exs = []
    for bloco in re.split(r'^## Exemplo \d+\s*$', s, flags=re.M)[1:]:
        en = re.search(r'^ENUNCIADO:\s*(.+)$', bloco, re.M).group(1).strip()
        passos = [tuple(x.strip() for x in p.split(' | ', 1)) for p in re.findall(r'^PASSO:\s*(.+)$', bloco, re.M)]
        resp = re.search(r'^RESPOSTA:\s*(.+)$', bloco, re.M).group(1).strip()
        assert all(len(p) == 2 for p in passos), (id_, passos)
        exs.append((en, passos, resp))
    assert len(exs) == 4 and all(len(e[1]) == 4 for e in exs), (id_, [len(e[1]) for e in exs])
    assert all([p[0] for p in e[1]] == [p[0] for p in exs[0][1]] for e in exs), (id_, 'títulos diferentes')
    return tema, intro, exs

ROT = ['resolvido', 'complete o último passo', 'complete os dois últimos passos', 'agora é com você']
def secao(id_, sem):
    tema, intro, exs = ler(id_)
    out = [f'<details class="guiado" id="guiado-{id_}"><summary>{html.escape(tema)} <small>{sem}</small></summary>',
           f'<p class="tr-sobre">{mml(intro)}</p>']
    for k, (en, passos, resp) in enumerate(exs):
        ocultos = k   # exemplo k+1 esconde os k últimos passos; o 4º esconde todos
        if k == 3: ocultos = 4
        out.append(f'<div class="guiado-ex"><h3>Exemplo {k + 1} <span>· {ROT[k]}</span></h3><p>{mml(en)}</p><ol class="passos-guiados">')
        for i, (tit, cont) in enumerate(passos):
            if i >= 4 - ocultos:
                out.append(f'<li class="oculto"><details><summary><b>{mml(tit)}</b> <span>— faça no papel e depois confira</span></summary><div>{mml(cont, True)}</div></details></li>')
            else:
                out.append(f'<li><b>{mml(tit)}.</b> <div>{mml(cont, True)}</div></li>')
        out.append('</ol>')
        r = f'<p class="guiado-resp"><b>Resposta:</b> {mml(resp)}</p>'
        out.append(f'<details class="guiado-resp-oculta"><summary>Conferir a resposta</summary>{r}</details>' if ocultos else r)
        out.append('</div>')
    out.append('</details>')
    return '\n'.join(out)

# pontuação após fórmula em linha fica junto da fórmula (mesma regra de ferramentas/pontuacao-formulas.py)
import importlib.util as _iu
_sp = _iu.spec_from_file_location('pontuacao', __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))), 'pontuacao-formulas.py'))
_pf = _iu.module_from_spec(_sp); _sp.loader.exec_module(_pf)

for mod, temas in MOD.items():
    p = os.path.join(ROOT, mod, 'treino.html'); s = open(p, encoding='utf-8').read()
    s = re.sub(r'(?s)\n?<section class="treino guiados">.*?</section>', '', s)
    sec = ('\n<section class="treino guiados"><h2>Exemplos guiados <small>veja, complete, faça</small></h2>'
           '<p class="tr-sobre">Em cada assunto, o primeiro exemplo está resolvido. Nos seguintes, um passo a mais fica para você: '
           'faça no papel e só então abra para conferir. No último, você resolve tudo.</p>\n'
           + '\n'.join(secao(i, sem) for i, sem in temas) + '\n</section>')
    a = '\n<noscript>'
    assert s.count(a) == 1, p
    s = s.replace(a, sec + a)
    s = _pf.corrige(s)[0]
    open(p, 'w', encoding='utf-8').write(s); print('ok', p)
