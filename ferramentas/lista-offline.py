#!/usr/bin/env python3
"""Gera offline.json: a lista de arquivos que o botão "Salvar o curso neste aparelho" guarda.

Uso, na raiz do site: python3 ferramentas/lista-offline.py
Rode de novo sempre que páginas forem criadas, removidas ou renomeadas.
"""
import json, os, subprocess

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arquivos = subprocess.run(['git', 'ls-files'], cwd=raiz, capture_output=True, text=True, check=True).stdout.split('\n')
incluir = ('.html', '.css', '.js', '.woff', '.jpg', '.png', '.svg', '.webmanifest')
lista = sorted(f for f in arquivos if f.endswith(incluir) and not f.startswith('ferramentas/') and f != 'sw.js')
tamanho = sum(os.path.getsize(os.path.join(raiz, f)) for f in lista)
with open(os.path.join(raiz, 'offline.json'), 'w', encoding='utf-8') as s:
    json.dump({'arquivos': lista, 'bytes': tamanho}, s, ensure_ascii=False, indent=0)
print(f'{len(lista)} arquivos, {tamanho / 1e6:.1f} MB sem compressão')
