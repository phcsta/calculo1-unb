#!/usr/bin/env python3
r"""Monta, em Modulo-0/diagnostico.html, a pergunta de certeza e a segunda etapa do diagnóstico.

Regras (aplicadas pelo script da página):
- acerto marcado com certeza na 1ª etapa: habilidade "ok";
- erro, branco ou acerto sem certeza: a habilidade recebe uma questão paralela (2ª etapa);
- acerto sem certeza + acerto na 2ª: "ok"; erro ou branco + acerto com certeza na 2ª: "ok"; senão "revisar".
Antes da 2ª etapa, as habilidades pendentes ficam salvas como "revisar".

Uso: python3 -I ferramentas/diagnostico-etapa2/montar.py   (idempotente; requer pandoc)
"""
import html, pathlib, re, runpy, subprocess

AQUI = pathlib.Path(__file__).resolve().parent
PAG = AQUI.parent.parent / 'Modulo-0' / 'diagnostico.html'
Q = runpy.run_path(str(AQUI / 'questoes.py'))['Q']


def pandoc(md):
    md = re.sub(r'(\d)\{,\}(\d)', r'\1\\text{VIRGDEC}\2', md)
    r = subprocess.run(['pandoc', '-f', 'markdown+tex_math_dollars+fenced_divs', '-t', 'html5', '--wrap=none', '--math-method=mathml'],
                       input=md, text=True, capture_output=True, check=True)
    if r.stderr.strip():
        raise SystemExit(r.stderr)
    h = re.sub(r'<mn>([\d.]+)</mn><mtext[^>]*>VIRGDEC</mtext><mn>(\d+)</mn>', r'<mn>\1,\2</mn>', r.stdout)
    h = h.replace('\\text{VIRGDEC}', '{,}')
    if 'VIRGDEC' in h:
        raise SystemExit('vírgula decimal não convertida')
    return h


INCERTO = '<label class="incerto"><input type="checkbox" name="inc-{n}"> Marquei sem certeza</label>'

CSS = '''.questao label.incerto{display:inline-flex;font:500 13.5px -apple-system,Arial,sans-serif;color:var(--muted);padding:4px 8px;margin:4px 0 2px}
.questao label.incerto:hover{background:none}.questao label.incerto input{margin:0 6px 0 0}
#etapa2{border-top:3px solid var(--green);padding-top:10px;margin-top:24px}#etapa2 h2{margin-top:.4em}
#etapa2 .questao{border-color:var(--green)}
'''

JS = r'''<script id="diag-js">(()=>{
const D=JSON.parse(document.getElementById('dados-diag').textContent),F=document.getElementById('diag'),F2=document.getElementById('diag2'),
 E2=document.getElementById('etapa2'),R=document.getElementById('resultado'),CH='calculo1:m0:diagnostico';
const alts=q=>[...q.querySelectorAll('label:not(.incerto)')];
const limpa=q=>{q.classList.remove('corrigida');for(const l of alts(q))l.classList.remove('certa','errada');};
function corrige(q){const marc=q.querySelector('input[type=radio]:checked'),c=q.dataset.certa,inc=q.querySelector('.incerto input');
 q.classList.add('corrigida');for(const l of alts(q)){const v=l.querySelector('input').value;
  l.classList.toggle('certa',v===c);l.classList.toggle('errada',!!marc&&marc.value===v&&v!==c);}
 for(const e of q.querySelectorAll('.erro'))e.hidden=!(marc&&e.dataset.i===marc.value);
 return {resp:!!marc,ok:!!marc&&marc.value===c,certo:!(inc&&inc.checked)};}
const grava=res=>{try{localStorage.setItem(CH,JSON.stringify(res))}catch(e){}};
let r1={};
function final(res){const hs=Object.keys(res),ok=hs.filter(h=>res[h]).length;
 const rev=hs.filter(h=>!res[h]).sort((a,b)=>D[a].semana.localeCompare(D[b].semana));
 let t=`<h2>Resultado: ${ok} de ${hs.length} habilidades confirmadas</h2>`;
 t+=rev.length?`<p>Revise, nesta ordem (pela primeira semana do Cálculo 1 em que cada habilidade é usada):</p><ol>`+rev.map(h=>{const d=D[h];
   return `<li><b>${d.nome}</b> <small>· antes da Semana ${d.semana}</small><br>`+d.apostila.map(a=>`<a href="${a[0]}" target="_blank" rel="noopener">Apostila, ${a[1]}</a>`).join(' · ')+`</li>`}).join('')+'</ol>'
  :'<p>Você confirmou todas. Pode seguir para o Módulo 1; volte à apostila se travar em alguma conta.</p>';
 t+='<p><small>Uma habilidade conta como confirmada quando você acerta com certeza (na primeira ou na segunda questão) ou acerta as duas questões dela. O resultado fica salvo só neste navegador.</small></p>';
 R.innerHTML=t;R.classList.add('visivel');R.scrollIntoView({behavior:'smooth'});}
F.addEventListener('submit',ev=>{ev.preventDefault();r1={};let certas=0,seguras=0,brancas=0;
 for(const q of F.querySelectorAll('.questao')){const r=corrige(q);r1[q.dataset.hab]=r;if(!r.resp)brancas++;if(r.ok)certas++;if(r.ok&&r.certo)seguras++;}
 const res={},pend=[];for(const h in r1){res[h]=r1[h].ok&&r1[h].certo;if(!res[h])pend.push(h);}
 grava(res);R.classList.remove('visivel');
 if(!pend.length){E2.hidden=true;final(res);return;}
 let n=0;for(const q of F2.querySelectorAll('.questao')){const v=pend.includes(q.dataset.hab);q.hidden=!v;limpa(q);
  for(const i of q.querySelectorAll('input'))i.checked=false;for(const e of q.querySelectorAll('.erro'))e.hidden=true;
  if(v)q.querySelector('.num b').textContent=`Confirmação ${++n} de ${pend.length}`;}
 E2.querySelector('.resumo').textContent=`Na primeira etapa você acertou ${certas} de ${Object.keys(r1).length} questões, ${seguras} delas com certeza`
  +(brancas?` (e deixou ${brancas} em branco)`:'')+`. Para confirmar as outras ${pend.length} habilidades, responda uma questão parecida de cada uma. As resoluções da primeira etapa estão acima, mas tente sem consultá-las.`;
 E2.hidden=false;E2.scrollIntoView({behavior:'smooth'});});
F2.addEventListener('submit',ev=>{ev.preventDefault();const res={};for(const h in r1)res[h]=r1[h].ok&&r1[h].certo;
 for(const q of F2.querySelectorAll('.questao:not([hidden])')){const r=corrige(q),a=r1[q.dataset.hab];res[q.dataset.hab]=r.ok&&(a.ok||r.certo);}
 grava(res);final(res);});
document.getElementById('refazer').onclick=()=>{F.reset();F2.reset();R.classList.remove('visivel');E2.hidden=true;
 for(const q of document.querySelectorAll('.questao')){limpa(q);for(const e of q.querySelectorAll('.erro'))e.hidden=true;}
 window.scrollTo({top:0,behavior:'smooth'});};
})();</script>'''

INTRO = '''<p>São 33 questões, uma para cada habilidade que o Cálculo 1 usa. Responda sem calculadora e sem pressa; se marcar uma alternativa
sem ter certeza, assinale <em>Marquei sem certeza</em>. Ao final, clique em <em>Corrigir</em>. As habilidades em que você errou ou ficou
em dúvida recebem, em seguida, uma segunda questão parecida, para confirmar o que revisar.
O resultado fica salvo só neste navegador e aparece também na <a href="index.html">visão geral</a>.</p>'''


def main():
    s = PAG.read_text()
    # unidade de cada habilidade, lida da 1ª etapa
    unid = {h: u for h, u in re.findall(r'data-hab="([^"]+)" data-certa="\d">\s*<div class="num">Questão \d+ · ([^<]+)</div>', s)}
    assert len(unid) == len(Q) == 33, len(unid)
    assert [q['hab'] for q in Q] == re.findall(r'<div id="q\d+" class="questao" data-hab="([^"]+)"', s), 'ordem das habilidades'
    # 1ª etapa: caixa "sem certeza" depois das alternativas
    if 'class="incerto"' not in s:
        s, n = re.subn(r'(<label><input type="radio" name="q(\d+)" value="3">.*?</label>)\n', lambda m: m[1] + '\n' + INCERTO.format(n='q' + m[2]) + '\n', s, flags=re.S)
        assert n == 33, n
    # 2ª etapa
    md = ''
    for k, q in enumerate(Q):
        md += f'\n::: {{#e{k} .questao data-hab="{q["hab"]}" data-certa="{q["correta"]}"}}\n\n::: enun\n\n{q["enunciado"]}\n\n:::\n'
        for i, a in enumerate(q['alternativas']):
            md += f'\n::: {{.alt data-i="{i}"}}\n\n{a}\n\n:::\n'
        md += '\n:::: fb\n\n**Resolução.** ' + q['explicacao'] + '\n'
        for i, e in enumerate(q['erros']):
            if e:
                md += f'\n::: {{.erro data-i="{i}"}}\n\n**Sobre a alternativa que você marcou.** {e}\n\n:::\n'
        md += '\n::::\n\n:::\n'
    h = pandoc(md)

    def questao(m):
        k = int(m[1]); b = m[0]
        b = re.sub(r'<div class="alt" data-i="(\d)">\s*(.*?)\s*</div>',
                   lambda a: f'<label><input type="radio" name="e{k}" value="{a[1]}">{a[2]}</label>', b, flags=re.S)
        b = b.replace('<div class="fb">', INCERTO.format(n=f'e{k}') + '\n<div class="fb">', 1)
        b = b.replace('<div class="enun">', f'<div class="num"><b>Confirmação</b> · {html.escape(unid[Q[k]["hab"]])}</div><div class="enun">', 1)
        return b.replace('class="questao"', 'class="questao" hidden', 1)
    h = re.sub(r'<div id="e(\d+)" class="questao".*?(?=<div id="e\d+" class="questao"|\Z)', questao, h, flags=re.S)
    h = re.sub(r'<div class="erro" data-i="(\d)">(.*?)</div>', r'<div class="erro" data-i="\1" hidden>\2</div>', h, flags=re.S)
    assert h.count('type="radio"') == 4 * 33 and h.count('class="incerto"') == 33
    bloco = ('<!--etapa2--><section id="etapa2" hidden><h2>Segunda etapa</h2><p class="resumo"></p>'
             f'<form id="diag2">{h}<div class="acoes"><button type="submit">Corrigir a segunda etapa</button></div></form></section><!--/etapa2-->\n')
    if '<!--etapa2-->' in s:
        s = re.sub(r'<!--etapa2-->.*?<!--/etapa2-->\n', lambda _: bloco, s, flags=re.S)
    else:
        s = s.replace('<section id="resultado"', bloco + '<section id="resultado"', 1)
    # CSS, texto de abertura e script
    if '.questao label.incerto' not in s:
        s = s.replace('</style>', CSS + '</style>', 1)
    s, n = re.subn(r'<p>São 33 questões, uma para cada habilidade.*?</p>', lambda _: INTRO, s, count=1, flags=re.S)
    assert n == 1
    s, n = re.subn(r'<script(?: id="diag-js")?>\(\(\)=>\{\nconst D=JSON\.parse.*?\}\)\(\);</script>', lambda _: JS, s, count=1, flags=re.S)
    assert n == 1, 'script do diagnóstico'
    PAG.write_text(s)
    print('ok: 33 questões na segunda etapa')


if __name__ == '__main__':
    main()
