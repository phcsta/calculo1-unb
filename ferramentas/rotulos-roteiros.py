#!/usr/bin/env python3
"""Roteiros: o título do texto abre a aula em HTML e "(PDF)" abre o original.

Antes:  <a href="…/texto.pdf">Título</a> (<a href="texto.html">versão local</a>)
Depois: <a href="texto.html">Título</a> (<a href="…/texto.pdf">PDF</a>)

Também liga "Tarefa da página N do texto" à seção da tarefa na versão HTML, quando
ela existe, mantendo o número da página para quem estuda pelo PDF. Vale para
roteiro.html e para a cópia do roteiro em index.html (Semana completa).
Idempotente. Uso: python3 -I ferramentas/rotulos-roteiros.py
"""
import re, glob, os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TROCA = re.compile(r'<a href="(https?://[^"]+\.pdf)">((?:(?!</a>).)+?)</a> \(<a href="([^"]+)">versão (?:local|web|HTML)</a>\)', re.S)
# link para a aula em HTML: seguido de "(PDF)" ou, no formato da Semana 03, de "você encontra"
AULA = re.compile(r'<a href="([^"]+)">(?:(?!</a>).)+?</a>(?: \(<a href="[^"]+\.pdf">PDF</a>\)| você encontra)'
                  r'|No [Tt]exto:</strong> (?:em )?<a href="([^"]+)">', re.S)


def aulas_em(txt):
    return [a or b for a, b in AULA.findall(txt) if not (a or b).lstrip('#').startswith('semana_')]
TAREFA = re.compile(r'\b([Tt])arefa da página (\d+)(?: do\s+texto)?')
INDICADA = re.compile(r'\b([Tt])arefa indicada nesse texto')
BLOCO = re.compile(r'<(p|li)>(.*?)</\1>', re.S)


def ancora_tarefa(pasta, alvo):
    """id da primeira seção de tarefa da aula apontada por alvo (x.html ou #x)."""
    nome = alvo.lstrip('#').split('#')[0]
    nome = nome[:-5] if nome.endswith('.html') else nome
    arq = os.path.join(pasta, nome + '.html')
    if nome.startswith('semana_') or not os.path.exists(arq):
        return None
    m = re.search(r'<h[23] id="([^"]*tarefa[^"]*)"', open(arq, encoding='utf-8').read())
    return m.group(1) if m else None


def processa(arq):
    pasta = os.path.dirname(arq)
    s = open(arq, encoding='utf-8').read()
    novo = TROCA.sub(lambda m: f'<a href="{m.group(3)}">{m.group(2)}</a> (<a href="{m.group(1)}">PDF</a>)', s)

    def bloco(m):
        corpo = m.group(2)
        if 'data-tarefa' in corpo or not (TAREFA.search(corpo) or INDICADA.search(corpo)):
            return m.group(0)
        # a aula: a do próprio bloco ou, se ele não tiver, a última citada antes dele
        aulas = aulas_em(corpo)
        if not aulas:
            antes = aulas_em(novo[:m.start()])
            aulas = antes[-1:]
        if len(set(aulas)) != 1:
            return m.group(0)
        aula = aulas[0]; idt = ancora_tarefa(pasta, aula)
        if not idt:
            print('  sem âncora de tarefa:', os.path.relpath(arq, RAIZ), aula)
            return m.group(0)
        href = '#' + idt if aula.startswith('#') else aula.split('#')[0] + '#' + idt
        # "Tarefa da página 6 do <a>Texto: …</a>" já nomeia o texto: o link fica só em "Tarefa"
        corpo = TAREFA.sub(lambda t: f'<a href="{href}" data-tarefa>{t.group(1)}arefa'
                           + ('' if corpo[t.end():t.end() + 4] == ' do ' else ' do texto')
                           + f'</a> (página {t.group(2)} do PDF)', corpo)
        corpo = INDICADA.sub(lambda t: f'<a href="{href}" data-tarefa>{t.group(1)}arefa indicada nesse texto</a>', corpo)
        return f'<{m.group(1)}>{corpo}</{m.group(1)}>'

    novo = BLOCO.sub(bloco, novo)
    if novo != s:
        open(arq, 'w', encoding='utf-8').write(novo)
    return len(TROCA.findall(s)), novo.count('data-tarefa') - s.count('data-tarefa')


if __name__ == '__main__':
    tot = [0, 0]
    for arq in sorted(glob.glob(os.path.join(RAIZ, 'Modulo-[123]/semana-*/roteiro.html')) +
                      glob.glob(os.path.join(RAIZ, 'Modulo-[123]/semana-*/index.html'))):
        a, b = processa(arq); tot[0] += a; tot[1] += b
    print(f'ok: {tot[0]} rótulos trocados, {tot[1]} tarefas ligadas')
