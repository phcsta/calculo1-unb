# Cálculo 1 · Universidade de Brasília

Material de estudo de Cálculo 1 do Departamento de Matemática da Universidade de Brasília, organizado em módulos e semanas.

- **Módulo 0:** diagnóstico de pré-cálculo em duas etapas (35 questões, duas delas com gráficos, e pergunta de certeza; quem erra ou fica em dúvida responde uma questão paralela da mesma habilidade; fontes e montagem em `ferramentas/diagnostico-etapa2/`), com indicação das páginas da apostila do Projeto Elos (`Modulo-0/apostila-elos.pdf`; páginas refeitas com `ferramentas/apostila-elos.py`).
- **Módulos 1 a 3:** 15 semanas, cada uma com roteiro de estudos, textos, listas de exercícios e de aplicações, soluções e revisão rápida.
- **Sem internet:** pode ser instalado na tela inicial (`manifest.webmanifest`); as páginas abertas ficam guardadas e o botão da página inicial salva o curso inteiro (`sw.js`, `assets/js/offline.js`). **Ao criar, remover ou renomear páginas, rode `python3 ferramentas/lista-offline.py`** para atualizar `offline.json`; ao mudar a lista de arquivos básicos em `sw.js`, troque `VERSAO`.
- **Modo escuro:** segue o sistema, com botão ☾/☀ no cabeçalho (`assets/js/tema.js`); figuras e gráficos ficam sobre fundo claro.
- **Laboratórios:** 11 manipuláveis, cada um começando com uma previsão ("antes de mexer, o que você espera?") em SVG e JavaScript puro (`assets/js/laboratorios.js`), entre eles ε-δ (semana 02), secante e tangente (05), somas de Riemann e área acumulada (11).
- **Roteiros:** o título de cada texto abre a aula em HTML e "(PDF)" abre o original; "Tarefa da página N" leva à tarefa na versão HTML (`python3 -I ferramentas/rotulos-roteiros.py`, idempotente, para roteiros novos).
- **Exemplos guiados:** nas páginas de treino, 7 assuntos com 4 exemplos cada; em cada exemplo some um passo a mais (fontes em `ferramentas/exemplos-guiados/`; remonte com `python3 ferramentas/exemplos-guiados/montar.py .`).
- **Treino:** cada módulo só treina os próprios assuntos (M1: limites e regras de derivação; M2: exponencial, logaritmo e trigonométricas, cadeia, implícita, taxas relacionadas, extremos, TVM, concavidade e L'Hôpital; M3: integrais definidas e primitivas, mais o painel "Qual técnica?", em que o aluno só escolhe o método de integração e compara pares parecidos; a faixa de semanas vem de `data-de`/`data-ate` e os níveis de `data-niveis`), exercícios sorteados na hora, com correção automática, revisão mista espaçada (caixas de Leitner, só no navegador) e explicação dos erros mais comuns, como esquecer a derivada de dentro ou o fator 1/k na substituição (`assets/js/treino.js`; testes em `ferramentas/testes/`).
- **Mapa de conhecimentos:** 76 conceitos com pré-requisitos, com zoom, busca, filtro por módulo e minimapa. A cor de cada conceito vem da evidência registrada (treino com revisão espaçada e diagnóstico do Módulo 0), além da marcação do próprio aluno. Cada conceito tem um teste rápido, quando há exercício automático, e o caminho de estudo até ele. Um painel sugere o próximo passo, monta a trilha até uma meta e lista as revisões do dia (`assets/js/mapa.js`; as correspondências conceito → assunto do treino, habilidade do diagnóstico, laboratório e exemplo guiado ficam no início do arquivo).

O site é estático: HTML, CSS e JavaScript, com a matemática em MathML, sem dependências nem etapa de compilação. Para usar, abra `index.html` no navegador ou publique a pasta em qualquer servidor de páginas estáticas, como o GitHub Pages.

## Estrutura

```
index.html            página do curso
mapa.html             mapa de conhecimentos
sobre.html            autores, licença e como citar
Modulo-0/             pré-cálculo
Modulo-1/ … Modulo-3/ semanas 01 a 15 (cada semana em semana-NN/)
assets/               fonte, CSS, JavaScript e imagens compartilhados
ferramentas/          scripts de manutenção (não fazem parte do site)
```

Os dados do aluno (placar e calendário do treino, resultado do diagnóstico, conceitos marcados e meta no mapa) ficam salvos só no navegador dele (`localStorage`). Nenhum dado é enviado a servidor.

## Manutenção

Verificar os links externos (YouTube, mat.unb.br):

```
python3 ferramentas/verificar-links.py
```

O script não altera o site. Listas de itens (a), (b), ... de páginas novas: rode `python3 ferramentas/estilo-itens.py` para aplicar o estilo de exercícios (rótulos à esquerda; listas só de fórmulas em colunas, com o lim na forma destacada; frações e limites no meio dos enunciados de exercícios e nos itens de lista também no estilo destacado). Ele gera `relatorio-links.md` e termina com código 1 se houver link quebrado.

## Autores e licença

O material resulta de anos de trabalho de professores do Departamento de Matemática da UnB; a lista completa está em [sobre.html](sobre.html). A versão em páginas foi coordenada e supervisionada pelo professor Paulo Henrique da Costa, com apoio de ferramentas de inteligência artificial (créditos detalhados nos arquivos `CREDITOS.txt`).

Conteúdo sob a licença [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br). Exceções: a marca e o logotipo da UnB, a fonte Latin Modern Math (GUST Font License) e os conteúdos hospedados em outros sites. Veja [LICENSE.md](LICENSE.md).
