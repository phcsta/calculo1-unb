#!/usr/bin/env python3
r"""Monta, em Modulo-0/diagnostico.html, a pergunta de certeza e a segunda etapa do diagnóstico.

Regras (aplicadas pelo script da página):
- acerto marcado com certeza na 1ª etapa: habilidade "ok";
- erro, branco ou acerto sem certeza: a habilidade recebe uma questão paralela (2ª etapa);
- acerto sem certeza + acerto na 2ª: "ok"; erro ou branco + acerto com certeza na 2ª: "ok"; senão "revisar".
Questões em branco não entram no resultado ("ainda não respondida"); as respostas marcadas ficam salvas no
navegador (calculo1:m0:diagnostico-respostas), para o aluno continuar depois. Antes da 2ª etapa, as habilidades
pendentes ficam salvas como "revisar".

Uso: python3 -I ferramentas/diagnostico-etapa2/montar.py   (idempotente; requer pandoc)
"""
import html, json, pathlib, re, runpy, subprocess

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent
PAG = RAIZ / 'Modulo-0' / 'diagnostico.html'
IDX = RAIZ / 'Modulo-0' / 'index.html'
_d = runpy.run_path(str(AQUI / 'questoes.py'))
Q, EXTRA1, GRAF = _d['Q'], _d['EXTRA1'], _d['GRAF']
grafico, CSS_GRAF = (lambda g: (g['grafico'], g['CSS']))(runpy.run_path(str(AQUI / 'graficos.py')))


# pontuação após fórmula em linha fica junto da fórmula (mesma regra de ferramentas/pontuacao-formulas.py)
import importlib.util as _iu
_sp = _iu.spec_from_file_location('pontuacao', __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))), 'pontuacao-formulas.py'))
_pf = _iu.module_from_spec(_sp); _sp.loader.exec_module(_pf)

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
.aviso-continuar{border-left:3px solid var(--green);padding:4px 12px;font-size:15.5px}
'''

JS = r'''<script id="diag-js">(()=>{
const D=JSON.parse(document.getElementById('dados-diag').textContent),F=document.getElementById('diag'),F2=document.getElementById('diag2'),
 E2=document.getElementById('etapa2'),R=document.getElementById('resultado'),CH='calculo1:m0:diagnostico',CR='calculo1:m0:diagnostico-respostas';
const ler=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(e){return {}}},grava=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
// respostas marcadas ficam salvas: o aluno pode parar e continuar depois
const salvaResp=()=>{const r={};for(const i of document.querySelectorAll('#diag input:checked,#diag2 input:checked'))r[i.name]=i.type==='radio'?i.value:true;grava(CR,r);};
(()=>{const r=ler(CR);for(const [n,v] of Object.entries(r)){const i=document.querySelector(v===true?`input[name="${n}"]`:`input[name="${n}"][value="${v}"]`);if(i)i.checked=true;}
 const n=Object.keys(r).filter(k=>/^q\d+$/.test(k)).length,av=document.getElementById('continuar');
 if(n&&av){av.hidden=false;av.textContent=`Suas respostas anteriores foram recuperadas (${n} de ${F.querySelectorAll('.questao').length} questões). Continue de onde parou e clique em Corrigir quando quiser.`;}})();
document.addEventListener('change',e=>{if(e.target.closest('#diag,#diag2'))salvaResp();});
const alts=q=>[...q.querySelectorAll('label:not(.incerto)')];
const limpa=q=>{q.classList.remove('corrigida');for(const l of alts(q))l.classList.remove('certa','errada');for(const e of q.querySelectorAll('.erro'))e.hidden=true;};
function corrige(q){const marc=q.querySelector('input[type=radio]:checked'),c=q.dataset.certa,inc=q.querySelector('.incerto input');
 limpa(q);if(!marc)return {resp:false,ok:false,certo:false};
 q.classList.add('corrigida');for(const l of alts(q)){const v=l.querySelector('input').value;
  l.classList.toggle('certa',v===c);l.classList.toggle('errada',marc.value===v&&v!==c);}
 for(const e of q.querySelectorAll('.erro'))e.hidden=e.dataset.i!==marc.value;
 return {resp:true,ok:marc.value===c,certo:!(inc&&inc.checked)};}
let r1={};
const total=()=>F.querySelectorAll('.questao').length;
function final(res){const hs=Object.keys(res),ok=hs.filter(h=>res[h]).length,nr=total()-hs.length;
 const rev=hs.filter(h=>!res[h]).sort((a,b)=>D[a].semana.localeCompare(D[b].semana));
 let t=`<h2>Você acertou ${ok} das ${hs.length} habilidades que respondeu</h2>`;
 if(nr)t+=`<p>${nr===1?'Uma questão ficou':nr+' questões ficaram'} sem resposta e não ${nr===1?'entra':'entram'} no resultado. Suas respostas estão salvas neste navegador: volte quando quiser, responda o que falta e corrija de novo.</p>`;
 t+=rev.length?`<p>Vale revisar, nesta ordem (pela primeira semana do Cálculo 1 em que cada habilidade é usada):</p><ol>`+rev.map(h=>{const d=D[h];
   return `<li><b>${d.nome}</b> <small>· antes da Semana ${d.semana}</small><br>`+d.apostila.map(a=>`<a href="${a[0]}" target="_blank" rel="noopener">Apostila, ${a[1]}</a>`).join(' · ')+`</li>`}).join('')+'</ol>'
  :hs.length?`<p>Você acertou todas as que respondeu.${nr?'':' Pode seguir para o Módulo 1; volte à apostila se travar em alguma conta.'}</p>`:'';
 t+='<p><small>“Acertou” quer dizer que, nesta tentativa, você acertou com certeza (na primeira ou na segunda questão) ou acertou as duas questões da habilidade. Uma ou duas questões não cobrem tudo o que a habilidade inclui: use o resultado como orientação, não como nota. Ele fica salvo só neste navegador.</small></p>';
 R.innerHTML=t;R.classList.add('visivel');R.scrollIntoView({behavior:'smooth'});}
F.addEventListener('submit',ev=>{ev.preventDefault();r1={};let certas=0,seguras=0,resp=0;
 for(const q of F.querySelectorAll('.questao')){const r=corrige(q);if(!r.resp)continue;r1[q.dataset.hab]=r;resp++;if(r.ok)certas++;if(r.ok&&r.certo)seguras++;}
 if(!resp){E2.hidden=true;R.innerHTML='<p>Responda pelo menos uma questão antes de corrigir.</p>';R.classList.add('visivel');return;}
 // habilidades em branco ficam fora do resultado ("ainda não respondida"); as pendentes valem "revisar" até a 2ª etapa
 const res={},pend=[];for(const h in r1){res[h]=r1[h].ok&&r1[h].certo;if(!res[h])pend.push(h);}
 grava(CH,res);R.classList.remove('visivel');
 if(!pend.length){E2.hidden=true;final(res);return;}
 let n=0;for(const q of F2.querySelectorAll('.questao')){const v=pend.includes(q.dataset.hab);q.hidden=!v;limpa(q);
  if(v)q.querySelector('.num b').textContent=`Confirmação ${++n} de ${pend.length}`;}
 const nr=total()-resp;
 E2.querySelector('.resumo').textContent=`Você respondeu ${resp} de ${total()} questões e acertou ${certas}, ${seguras} delas com certeza`
  +(nr?`; as ${nr} sem resposta ficam para depois e não entram no resultado`:'')+`. Para conferir as outras ${pend.length} habilidades que respondeu, faça uma questão parecida de cada uma. As resoluções da primeira etapa estão acima, mas tente sem consultá-las.`;
 E2.hidden=false;E2.scrollIntoView({behavior:'smooth'});});
F2.addEventListener('submit',ev=>{ev.preventDefault();const res={};for(const h in r1)res[h]=r1[h].ok&&r1[h].certo;
 for(const q of F2.querySelectorAll('.questao:not([hidden])')){const r=corrige(q),a=r1[q.dataset.hab];res[q.dataset.hab]=r.ok&&(a.ok||r.certo);}
 grava(CH,res);final(res);});
document.getElementById('refazer').onclick=()=>{if(!confirm('Apagar todas as respostas e o resultado deste diagnóstico neste navegador?'))return;
 F.reset();F2.reset();R.classList.remove('visivel');E2.hidden=true;
 try{localStorage.removeItem(CR);localStorage.removeItem(CH);}catch(e){}
 const av=document.getElementById('continuar');if(av)av.hidden=true;
 for(const q of document.querySelectorAll('.questao'))limpa(q);
 window.scrollTo({top:0,behavior:'smooth'});};
})();</script>'''

INTRO = '''<p>São 33 questões, uma para cada habilidade que o Cálculo 1 usa. Responda sem calculadora e sem pressa; se marcar uma alternativa
sem ter certeza, assinale <em>Marquei sem certeza</em>. Ao final, clique em <em>Corrigir</em>. As habilidades em que você errou ou ficou
em dúvida recebem, em seguida, uma segunda questão parecida, para confirmar o que revisar.
Pode parar quando quiser: as respostas ficam salvas neste navegador, e as questões em branco não entram no resultado,
que aparece também na <a href="index.html">visão geral</a>.</p>
<p id="continuar" class="aviso-continuar" hidden></p>'''


def renderiza(lista, pref, ini, cabeca, oculta):
    md = ''
    for j, q in enumerate(lista):
        k = ini + j
        md += f'\n::: {{#{pref}{k} .questao data-hab="{q["hab"]}" data-certa="{q["correta"]}"}}\n\n::: enun\n\n{q["enunciado"]}\n\n:::\n'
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
                   lambda a: f'<label><input type="radio" name="{pref}{k}" value="{a[1]}">{a[2]}</label>', b, flags=re.S)
        b = b.replace('<div class="fb">', INCERTO.format(n=f'{pref}{k}') + '\n<div class="fb">', 1)
        b = b.replace('<div class="enun">', f'<div class="num">{cabeca(k, lista[k - ini])}</div><div class="enun">', 1)
        return b.replace('class="questao"', 'class="questao" hidden', 1) if oculta else b
    h = re.sub(r'<div id="%s(\d+)" class="questao".*?(?=<div id="%s\d+" class="questao"|\Z)' % (pref, pref), questao, h, flags=re.S)
    h = re.sub(r'<div class="erro" data-i="(\d)">(.*?)</div>', r'<div class="erro" data-i="\1" hidden>\2</div>', h, flags=re.S)
    h = re.sub(r'<p>GRAFICO:([a-z-]+)</p>', lambda m: f'<figure class="graf-fig">{grafico(m[1], **GRAF[m[1]])}</figure>', h)
    assert 'GRAFICO:' not in h and h.count('type="radio"') == 4 * len(lista) and h.count('class="incerto"') == len(lista)
    return h


def titulo(href):
    t = re.search(r'<title>(.*?) · Cálculo 1', (IDX.parent / href).resolve().read_text()).group(1)
    return html.unescape(t)


def main():
    s = PAG.read_text()
    # 1ª etapa: questões novas (habilidades gráficas), depois das 33 originais
    ini = len(re.findall(r'<div id="q\d+" class="questao"', re.sub(r'<!--extra1-->.*?<!--/extra1-->', '', s, flags=re.S)))
    ex = renderiza(EXTRA1, 'q', ini, lambda k, q: f'Questão {k + 1} · {html.escape(q["unidade"])}', False)
    bloco1 = f'<!--extra1-->{ex}<!--/extra1-->\n'
    if '<!--extra1-->' in s:
        s = re.sub(r'<!--extra1-->.*?<!--/extra1-->\n', lambda _: bloco1, s, flags=re.S)
    else:
        s = s.replace('<div class="acoes"><button type="submit">Corrigir</button>', bloco1 + '<div class="acoes"><button type="submit">Corrigir</button>', 1)
    # dados do resultado (nome e semana); as páginas da apostila vêm de ferramentas/apostila-elos.py
    m = re.search(r'(<script type="application/json" id="dados-diag">)(.*?)(</script>)', s, re.S)
    dados = json.loads(m.group(2))
    for q in EXTRA1:
        dados.setdefault(q['hab'], {'nome': q['nome'], 'apostila': [], 'semana': q['semana']})
    s = s[:m.start(2)] + json.dumps(dados, ensure_ascii=False) + s[m.end(2):]
    # unidade de cada habilidade, lida da 1ª etapa
    unid = {h: u for h, u in re.findall(r'data-hab="([^"]+)" data-certa="\d">\s*<div class="num">Questão \d+ · ([^<]+)</div>', s)}
    assert len(unid) == len(Q) == 33 + len(EXTRA1), len(unid)
    assert [q['hab'] for q in Q] == re.findall(r'<div id="q\d+" class="questao" data-hab="([^"]+)"', s), 'ordem das habilidades'
    # 1ª etapa: caixa "sem certeza" depois das alternativas
    if 'class="incerto"' not in s:
        s, n = re.subn(r'(<label><input type="radio" name="q(\d+)" value="3">.*?</label>)\n', lambda m: m[1] + '\n' + INCERTO.format(n='q' + m[2]) + '\n', s, flags=re.S)
        assert n == 33, n
    # 2ª etapa
    h = renderiza(Q, 'e', 0, lambda k, q: f'<b>Confirmação</b> · {html.escape(unid[q["hab"]])}', True)
    bloco = ('<!--etapa2--><section id="etapa2" hidden><h2>Segunda etapa</h2><p class="resumo"></p>'
             f'<form id="diag2">{h}<div class="acoes"><button type="submit">Corrigir a segunda etapa</button></div></form></section><!--/etapa2-->\n')
    if '<!--etapa2-->' in s:
        s = re.sub(r'<!--etapa2-->.*?<!--/etapa2-->\n', lambda _: bloco, s, flags=re.S)
    else:
        s = s.replace('<section id="resultado"', bloco + '<section id="resultado"', 1)
    # CSS, texto de abertura e script
    if '.questao label.incerto' not in s:
        s = s.replace('</style>', CSS + '</style>', 1)
    if 'figure.graf-fig' not in s:
        s = s.replace('</style>', CSS_GRAF + '</style>', 1)
    s, n = re.subn(r'<p>São \d+ questões, uma para cada habilidade.*?</p>(?:\n<p id="continuar"[^>]*></p>)*', lambda _: INTRO.replace('São 33', f'São {len(Q)}'), s, count=1, flags=re.S)
    assert n == 1
    s, n = re.subn(r'<script(?: id="diag-js")?>\(\(\)=>\{\nconst D=JSON\.parse.*?\}\)\(\);</script>', lambda _: JS, s, count=1, flags=re.S)
    assert n == 1, 'script do diagnóstico'
    PAG.write_text(_pf.corrige(s)[0])
    # visão geral: uma seção por habilidade nova, no fim da sua unidade
    v = IDX.read_text()
    for q in EXTRA1:
        if f'id="{q["hab"]}"' in v:
            continue
        onde = ''.join(f'<li><a href="{h}">{sem} · {html.escape(titulo(h), quote=False)}</a></li>' for h, sem in q['onde'])
        sec = (f'<section class="habilidade" id="{q["hab"]}"><h3>{html.escape(q["nome"])}<span class="selo" data-diag="{q["hab"]}"></span></h3>'
               f'<p>{html.escape(q["descricao"])} <small>Usada desde a Semana {q["semana"]}.</small></p><div class="rot">Na apostila</div><ul></ul>'
               f'<div class="rot">Onde aparece no Cálculo 1</div><ul>{onde}</ul></section>')
        i = v.index(f'>{q["unidade"]}</h2>')
        j = v.find('<h2 ', i)
        j = j if j >= 0 else v.index('<p><small>Apostila: Projeto Elos')
        v = v[:j] + sec + v[j:]
    SELOS = '''<script id="selos-diag">(()=>{let r={};try{r=JSON.parse(localStorage.getItem('calculo1:m0:diagnostico')||'{}')}catch(e){}
const fez=Object.keys(r).length>0;
for(const s of document.querySelectorAll('[data-diag]')){const v=r[s.dataset.diag];
 if(v===undefined){if(fez){s.textContent='diagnóstico: não respondida';s.classList.add('nr');}continue;}
 s.textContent=v?'diagnóstico: acertou':'diagnóstico: revisar';s.classList.add(v?'ok':'rev');}})();</script>'''
    v, n = re.subn(r'<script(?: id="selos-diag")?>\(\(\)=>\{let r=\{\};try\{r=JSON\.parse\(localStorage\.getItem\(\'calculo1:m0:diagnostico\'\).*?</script>', lambda _: SELOS, v, count=1, flags=re.S)
    assert n == 1, 'selos da visão geral'
    if '.selo.nr' not in v:
        v = v.replace('.selo.rev{', '.selo.nr{background:#eef1f3;color:#506578}.selo.rev{', 1)
    v = re.sub(r'diagnóstico</a>: \d+ questões curtas', f'diagnóstico</a>: {len(Q)} questões curtas', v)
    IDX.write_text(_pf.corrige(v)[0])
    print(f'ok: {len(Q)} questões em cada etapa')


if __name__ == '__main__':
    main()
