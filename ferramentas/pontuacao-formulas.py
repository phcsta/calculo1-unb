#!/usr/bin/env python3
"""Pontuação logo após uma fórmula em linha não vai sozinha para a linha seguinte.

Mesma regra de producao/gerar.py: <math>…</math>, (vírgula, ponto, ;, :, !, ?, ")")
fica dentro de <span class="nb"> (white-space: nowrap). Serve para trechos escritos
ou montados fora do gerador. Idempotente; não mexe em <script>, <style> nem em
fórmulas já protegidas.

Também junta a vírgula decimal: o pandoc 3 escreve 0{,}5 como <mn>0</mn><mo>,</mo><mn>5</mn>,
o que aparece como "0, 5"; nas fórmulas com {,} no LaTeX, isso vira <mn>0,5</mn>.

Uso: python3 -I ferramentas/pontuacao-formulas.py [--so-contar]
"""
import re, glob, os, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORMULA = re.compile(r'(?<!<span class="nb">)(<math(?![^>]*display="block")[^>]*>(?:(?!<math\b).)*?</math>)([.,;:!?)]+)', re.S)
MATH = re.compile(r'<math\b[^>]*>(?:(?!</math>).)*?<annotation encoding="application/x-tex">((?:(?!</annotation>).)*?)</annotation></semantics></math>', re.S)
VIRGULA = re.compile(r'<mn>(\d+)</mn><mo>,</mo><mn>(\d+)</mn>')
PROTEGIDO = re.compile(r'<script\b.*?</script>|<style\b.*?</style>', re.S)


def virgula_decimal(s):
    n = 0
    def f(m):
        nonlocal n
        if '{,}' not in m.group(1):
            return m.group(0)
        t, k = VIRGULA.subn(r'<mn>\1,\2</mn>', m.group(0)); n += k
        return t
    return MATH.sub(f, s), n


def corrige(s):
    s, nv = virgula_decimal(s)
    partes, ult, n = [], 0, nv
    for m in PROTEGIDO.finditer(s):
        trecho, k = FORMULA.subn(r'<span class="nb">\1\2</span>', s[ult:m.start()])
        partes += [trecho, m.group(0)]; n += k; ult = m.end()
    trecho, k = FORMULA.subn(r'<span class="nb">\1\2</span>', s[ult:])
    partes.append(trecho)
    return ''.join(partes), n + k


if __name__ == '__main__':
    so_contar = '--so-contar' in sys.argv
    total = 0
    for arq in sorted(glob.glob(os.path.join(RAIZ, '**/*.html'), recursive=True)):
        s = open(arq, encoding='utf-8').read()
        novo, n = corrige(s)
        if n:
            total += n
            print(f'{n:4d}  {os.path.relpath(arq, RAIZ)}')
            if not so_contar:
                open(arq, 'w', encoding='utf-8').write(novo)
    print(f'{"encontrados" if so_contar else "corrigidos"}: {total}')
