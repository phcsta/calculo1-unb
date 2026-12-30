#!/usr/bin/env python3
"""Pontuação logo após uma fórmula em linha não vai sozinha para a linha seguinte.

Mesma regra de producao/gerar.py: <math>…</math>, (vírgula, ponto, ;, :, !, ?, ")")
fica dentro de <span class="nb"> (white-space: nowrap). Serve para trechos escritos
ou montados fora do gerador. Idempotente; não mexe em <script>, <style> nem em
fórmulas já protegidas.

Uso: python3 -I ferramentas/pontuacao-formulas.py [--so-contar]
"""
import re, glob, os, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORMULA = re.compile(r'(?<!<span class="nb">)(<math(?![^>]*display="block")[^>]*>(?:(?!<math\b).)*?</math>)([.,;:!?)]+)', re.S)
PROTEGIDO = re.compile(r'<script\b.*?</script>|<style\b.*?</style>', re.S)


def corrige(s):
    partes, ult, n = [], 0, 0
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
