r"""Marca as listas de itens (a), (b), ... para o estilo de exercícios do site.

- <ul> em que todo <li> começa com <strong>(x)</strong> recebe class="itens" (rótulo destacado, sem marcador);
- se cada item é só uma fórmula, recebe também "grade" (colunas) e o lim passa a ter a variável embaixo,
  como numa fórmula destacada (msub -> munder);
- fórmulas "altas" no meio do texto (fração, limite, integral, somatório) em itens de lista de todo o site
  e nos parágrafos de exercícios, aplicações e gabaritos recebem class="dm": ficam no estilo destacado
  (frações em tamanho normal, lim com a variável embaixo), como \displaystyle no LaTeX.

Uso: python3 ferramentas/estilo-itens.py [pasta-do-site]   (idempotente: listas já marcadas são ignoradas)
"""
import glob, os, re, sys

RAIZ = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAG = re.compile(r'<(/?)([a-zA-Z][\w-]*)[^>]*?(/?)>')
ROT = re.compile(r'<strong>\([a-z0-9]{1,3}\)</strong>')
SO_FORMULA = re.compile(r'(?s)<strong>\([a-z0-9]{1,3}\)</strong>\s*(<span class="nb">)?<math[^>]*>.*?</math>[.,;]?(</span>)?[.,;]?\s*')
LIM = '<msub><mrow><mi mathvariant="normal">lim</mi><mo>&#8289;</mo></mrow>'


def fim_do_elemento(s, i):
    """i aponta para '<' de uma tag de abertura; devolve o índice logo após a tag de fechamento correspondente."""
    prof = 0
    for m in TAG.finditer(s, i):
        fecha, auto = m.group(1), m.group(3)
        if auto:
            if prof == 0:
                return m.end()
            continue
        prof += -1 if fecha else 1
        if prof == 0:
            return m.end()
    raise ValueError('tag sem fechamento')


def lim_embaixo(s):
    out, i = [], 0
    while True:
        j = s.find(LIM, i)
        if j < 0:
            out.append(s[i:]); return ''.join(out)
        k = j + len(LIM)
        e = fim_do_elemento(s, k)            # o índice (x → a)
        assert s.startswith('</msub>', e)
        out.append(s[i:j]); out.append('<munder><mi mathvariant="normal">lim</mi>' + s[k:e] + '</munder>')
        i = e + len('</msub>')


def processa(s):
    n = [0, 0]
    def troca(m):
        corpo = m.group(1)
        lis = re.findall(r'(?s)<li>(.*?)</li>', corpo)
        if not lis or len(lis) != corpo.count('<li') or not all(ROT.match(l) for l in lis):
            return m.group(0)
        if all(SO_FORMULA.fullmatch(l) for l in lis):
            n[1] += 1
            return '<ul class="itens grade">' + lim_embaixo(corpo) + '</ul>'
        n[0] += 1
        return '<ul class="itens">' + corpo + '</ul>'
    return re.sub(r'(?s)<ul>((?:(?!<ul).)*?)</ul>', troca, s), n


ALTA = re.compile(r'<mfrac|<mi mathvariant="normal">lim</mi>|<mo>∫</mo>|<mo>∑</mo>|<mo>∮</mo>')
EXERC = re.compile(r'semana_\d+(ex|ap)')


def destaca(m):
    t = m.group(0)
    if 'class="dm"' in t or not ALTA.search(t):
        return t
    return lim_embaixo(t.replace('<math', '<math class="dm"', 1))


def contexto_exercicio(p, s):
    """Trechos de s que são exercícios: a página toda (…ex, …ap, gabaritos) ou, na semana completa, as partes vindas delas."""
    nome = os.path.basename(p)
    if EXERC.match(nome):
        return [(0, len(s))]
    if nome != 'index.html':
        return []
    cortes = [m.start() for m in re.finditer(r'<h2[ >]', s)] + [len(s)]
    trechos = []
    for a, b in zip(cortes, cortes[1:]):
        m = re.search(r'id="([a-z0-9_]+)-', s[a:b])
        if m and EXERC.match(m.group(1)):
            trechos.append((a, b))
    return trechos


def inline_alto(p, s):
    INL = re.compile(r'(?s)<math(?=[^>]*display="inline")[^>]*>.*?</math>')
    # 1) itens de lista do site todo
    def em_li(m):
        corpo = m.group(0)
        return INL.sub(destaca, corpo)
    s = re.sub(r'(?s)<li[ >](?:(?!<li[ >]).)*?</li>', em_li, s)
    # 2) parágrafos dos exercícios
    out, i = [], 0
    for a, b in contexto_exercicio(p, s):
        out.append(s[i:a]); out.append(re.sub(r'(?s)<p[ >].*?</p>', lambda m: INL.sub(destaca, m.group(0)), s[a:b])); i = b
    out.append(s[i:])
    # 3) parágrafos que são itens: <p><strong>(a)</strong> ... recebem o mesmo rótulo à esquerda das listas
    return re.sub(r'<p>(?=<strong>\([a-z0-9]{1,3}\)</strong>\s*(?!</p>|\s))', '<p class="item">', ''.join(out))


if __name__ == '__main__':
    tot = [0, 0]
    for p in sorted(glob.glob(os.path.join(RAIZ, 'Modulo-*', '**', '*.html'), recursive=True)):
        s = open(p, encoding='utf-8').read()
        t, n = processa(s)
        t = inline_alto(p, t)
        if t != s:
            open(p, 'w', encoding='utf-8').write(t)
        tot[0] += n[0]; tot[1] += n[1]
    print('fórmulas no estilo destacado (class="dm"):', sum(open(p, encoding='utf-8').read().count('class="dm"') for p in glob.glob(os.path.join(RAIZ, 'Modulo-*', '**', '*.html'), recursive=True)))
    print(f'{tot[0]} listas de itens com texto, {tot[1]} listas só de fórmulas (em grade)')
