#!/usr/bin/env python3
r"""Indicações da apostila do Projeto Elos no Módulo 0.

Lê o sumário de Modulo-0/apostila-elos.pdf (requer pymupdf) e reescreve, em
Modulo-0/index.html e Modulo-0/diagnostico.html, a lista "Na apostila" de cada
habilidade a partir do mapa MAPA abaixo. Os links apontam para a página física
do PDF (#page=N); o texto mostra a página impressa no rodapé da apostila.

Para apontar para a versão oficial quando ela for atualizada, troque PDF_URL.

Uso:  python3 -I ferramentas/apostila-elos.py
"""
import html, json, pathlib, re, sys

import pymupdf

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PDF = RAIZ / "Modulo-0" / "apostila-elos.pdf"
PDF_URL = "apostila-elos.pdf"          # relativo a Modulo-0/
DESLOC = 4                              # página física − página impressa

# Seções pelo número do sumário; ("T", página física, título) para blocos de treino.
MAPA = {
 "aritmetica-fracoes-porcentagem-notacao": ["2", "3.1", "3.2", ("T", 11, "Treino: Porcentagens, Potências de 10 e Comparações")],
 "potencias-expoentes-racionais-radicais": ["3", "31", "9.2", "14"],
 "produtos-notaveis-expansao-sinais": ["6", "7", "7.1", ("T", 22, "Treino: Expansão, Fatoração e Frações Algébricas")],
 "fatoracao-polinomios-divisao": ["6.2", "6.3", "7", "7.2", "7.3", ("T", 22, "Treino: Expansão, Fatoração e Frações Algébricas")],
 "fracoes-algebricas-simplificacao": ["7.4", "7.5", ("T", 22, "Treino: Expansão, Fatoração e Frações Algébricas")],
 "racionalizacao-conjugado-radicais": ["14.1", ("T", 47, "Treino: Conjugados e Equações Irracionais"), ("T", 48, "Exercícios de Fixação (Preparação para Limites)")],
 "equacoes-lineares-sistemas-parametros": ["5.1", "5.2", ("T", 15, "Treino: Equações e Sistemas")],
 "equacoes-polinomiais-irracionais": ["5", "7", "14.2", ("T", 47, "Treino: Conjugados e Equações Irracionais")],
 "intervalos-desigualdades-propriedades": ["1.6", "1.7", ("T", 8, "Treino: Desigualdades")],
 "estudo-sinal-inequacoes-racionais": ["41", "42", "43", ("T", 117, "Treino: Inequações"), ("T", 118, "Prática: Dominando o Estudo de Sinal")],
 "modulo-definicao-equacoes-inequacoes": ["13", "13.2", "13.3", "14", ("T", 45, "Treino: Módulos")],
 "coeficiente-angular-taxa-variacao": ["11", "22", "24", "25"],
 "equacao-reta-formas-ponto-inclinacao": ["11.1", "22", "23"],
 "paralelismo-perpendicularismo-intersecoes": ["23.1", "23.2", "8.3", ("T", 72, "Treino: Posições Relativas e Interseções")],
 "funcoes-afins-quadraticas-graficos": ["11.2", "12", ("T", 36, "Treino: Modelagem Afim"), ("T", 39, "Treino: Hipérboles")],
 "avaliacao-notacao-funcional-raizes": ["9.4", "5", ("T", 29, "Treino: Imagem, Avaliação e Função Auxiliar")],
 "dominio-imagem-restricoes": ["9.2", "9.3", "34.2", ("T", 97, "Treino: Domínios")],
 "funcoes-definidas-por-partes": ["13.1", "13.4", ("T", 45, "Treino: Funções por Partes")],
 "algebra-composicao-funcoes": ["29", "29.1", "29.5", ("T", 84, "Treino: Operações e Domínios")],
 "propriedades-graficas-monotonia-paridade-inversa": ["10.2", "10.3", "10.4", ("T", 31, "Treino: Gráficos, Monotonia e Paridade"), "30"],
 "triangulos-pitagoras-semelhanca": ["8.4", "8.1", "20", ("T", 27, "Treino: Triângulos e Ponto Médio")],
 "areas-perimetros-circunferencia": ["8.2", "8.4", "15.1", ("T", 50, "Treino: Setores e Antípodas")],
 "volumes-areas-solidos-geometricos": ["40.1", ("T", 110, "Treino: Sólidos, Proporções e Unidades")],
 "modelagem-restricoes-unidades-proporcionalidade": ["40", "40.2", ("T", 110, "Treino: Sólidos, Proporções e Unidades"), ("T", 111, "Tarefas Guiadas: Modelagem e Otimização")],
 "radianos-arcos-triangulo-retangulo": ["15", "16", "19", "20"],
 "ciclo-trigonometrico-valores-sinais": ["16.1", "16.2", "16.3", "17.1", ("T", 52, "Treino: Valores Notáveis e Sinais")],
 "funcoes-trig-secundarias-dominios": ["21", "21.1", ("T", 64, "Treino: Tangente, Secante e Companhia")],
 "identidades-trigonometricas-adicao": ["19", "18", "21.2", ("T", 56, "Treino: Arco Duplo")],
 "equacoes-funcoes-trig-inversas": ["60", "61", "61.2", ("T", 152, "Treino: Inversas e Equações Trigonométricas")],
 "propriedades-exponencial-graficos": ["31", "32", "32.3", ("T", 94, "Exercícios Propostos")],
 "logaritmos-dominio-propriedades": ["33.1", "34", "34.1", "36", ("T", 97, "Treino: Domínios")],
 "inversao-mudanca-base-potencias-variaveis": ["32.3", "35", "35.1", ("T", 98, "Treino: Conversão para a Base e")],
 "equacoes-inequacoes-exponenciais-logaritmicas": ["36.1", ("T", 100, "Treino: Equações e Inequações"), ("T", 100, "Exercícios: Logaritmos e Modelagem")],
 "graficos-funcoes-elementares": ["12", ("T", 39, "Treino: Hipérboles"), "14", "17", "32.1", "34"],
 "transformacoes-graficos": ["44", "45", "46", "47"],
}

LIMPA = {"Sistemas Lineares 2 2": "Sistemas Lineares 2×2", "O Logaritmo Natural ()": "O Logaritmo Natural (ln)",
         "Como Encontrar Raízes (P(x)=0)": "Como Encontrar Raízes (P(x) = 0)",
         "Paridade da Funções Seno e Cosseno": "Paridade das Funções Seno e Cosseno"}


def sumario():
    doc = pymupdf.open(PDF)
    cont, secoes = [], []
    for nivel, titulo, pag in doc.get_toc():
        cont = cont[:nivel] + [0] * (nivel - len(cont))
        cont[-1] += 1
        num = ".".join(map(str, cont))
        titulo = LIMPA.get(titulo, titulo).replace("``", "“").replace("''", "”")
        secoes.append([num, nivel, titulo, pag])
    ult = doc.page_count
    # páginas onde começa um bloco de exercícios: uma seção não se estende além dele
    blocos = [i + 1 for i, pg in enumerate(doc)
              if re.search(r"^\s*(Treino|Exerc[íi]cios|Lista de Treinamento|Prática|Tarefas? )", pg.get_text(), re.M)]
    aulas = [i + 1 for i, pg in enumerate(doc) if re.search(r"SEMANA \d+ - AULA", pg.get_text())]
    tab = {}
    for i, (num, nivel, titulo, pag) in enumerate(secoes):
        fim = next((s[3] for s in secoes[i + 1:] if s[1] <= nivel), ult)
        fim = min([fim] + [b for b in blocos if b > pag] + [a - 1 for a in aulas if a > pag])
        tab[num] = (titulo, pag, max(pag, fim))
    return tab, doc


def itens(hab, tab, doc):
    out = []
    for e in MAPA[hab]:
        if isinstance(e, tuple):
            _, pag, titulo = e
            if titulo.split(":")[0].split(" (")[0] not in doc[pag - 1].get_text():
                sys.exit(f"{hab}: '{titulo}' não está na página física {pag}")
            out.append((pag, f"p. {pag - DESLOC}: {titulo}"))
        else:
            titulo, ini, fim = tab[e]
            p = f"{ini - DESLOC}" if fim == ini else f"{ini - DESLOC}–{fim - DESLOC}"
            out.append((ini, f"p. {p}: {e} {titulo}"))
    return sorted(out, key=lambda x: x[0])


def main():
    tab, doc = sumario()
    assert tab["61"][0].startswith("A Solução") and tab["7.4"][0].startswith("Operações com Frações Alg"), "sumário mudou"
    idx = RAIZ / "Modulo-0" / "index.html"
    s = idx.read_text()
    for hab in MAPA:
        lis = "".join(f'<li><a href="{PDF_URL}#page={p}" target="_blank" rel="noopener">{html.escape(t, quote=False)}</a></li>'
                      for p, t in itens(hab, tab, doc))
        pad = re.compile(r'(<section class="habilidade" id="%s">(?:(?!</section>).)*?<div class="rot">Na apostila</div>)<ul>.*?</ul>' % re.escape(hab), re.S)
        s, n = pad.subn(lambda m: m.group(1) + f"<ul>{lis}</ul>", s)
        if n != 1:
            # habilidade que não tinha o bloco "Na apostila"
            pad = re.compile(r'(<section class="habilidade" id="%s">(?:(?!</section>).)*?</small></p>)' % re.escape(hab), re.S)
            s, n = pad.subn(lambda m: m.group(1) + f'<div class="rot">Na apostila</div><ul>{lis}</ul>', s)
        assert n == 1, hab
    idx.write_text(s)

    dg = RAIZ / "Modulo-0" / "diagnostico.html"
    d = dg.read_text()
    m = re.search(r'(<script type="application/json" id="dados-diag">)(.*?)(</script>)', d, re.S)
    dados = json.loads(m.group(2))
    for hab, v in dados.items():
        v["apostila"] = [[f"{PDF_URL}#page={p}", t] for p, t in itens(hab, tab, doc)]
        v.pop("ficha", None)
    d = d[:m.start(2)] + json.dumps(dados, ensure_ascii=False) + d[m.end(2):]
    dg.write_text(d)
    print("ok:", len(MAPA), "habilidades")


if __name__ == "__main__":
    main()
