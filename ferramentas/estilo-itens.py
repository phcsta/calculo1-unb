"""Marca as listas de itens (a), (b), ... para o estilo de exercícios do site.

- <ul> em que todo <li> começa com <strong>(x)</strong> recebe class="itens" (rótulo destacado, sem marcador);
- se cada item é só uma fórmula, recebe também "grade" (colunas) e o lim passa a ter a variável embaixo,
  como numa fórmula destacada (msub -> munder).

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


if __name__ == '__main__':
    tot = [0, 0]
    for p in sorted(glob.glob(os.path.join(RAIZ, 'Modulo-*', '**', '*.html'), recursive=True)):
        s = open(p, encoding='utf-8').read()
        t, n = processa(s)
        if t != s:
            open(p, 'w', encoding='utf-8').write(t)
        tot[0] += n[0]; tot[1] += n[1]
    print(f'{tot[0]} listas de itens com texto, {tot[1]} listas só de fórmulas (em grade)')
