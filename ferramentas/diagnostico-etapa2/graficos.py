"""Gráficos em SVG para o diagnóstico: eixos, grade, curvas e pontos, nas cores do tema (claro e escuro)."""
import html, math

ESC = 34  # pixels por unidade


def grafico(nome, curvas, xr, yr, pontos=(), desc=''):
    """curvas: funções f(x) (None ou não finito interrompe o traço); xr, yr: (min, max) inteiros."""
    (x0, x1), (y0, y1) = xr, yr
    W, H = (x1 - x0) * ESC, (y1 - y0) * ESC
    X = lambda x: (x - x0) * ESC
    Y = lambda y: (y1 - y) * ESC
    p = [f'<svg class="graf" viewBox="-14 -10 {W + 28} {H + 24}" width="{W + 28}" role="img" aria-label="{html.escape(desc)}" xmlns="http://www.w3.org/2000/svg">',
         f'<title>{html.escape(desc)}</title>',
         f'<defs><clipPath id="corte-{nome}"><rect x="0" y="0" width="{W}" height="{H}"/></clipPath></defs>']
    clip = 'corte-' + nome
    for x in range(x0, x1 + 1):
        p.append(f'<line x1="{X(x)}" y1="0" x2="{X(x)}" y2="{H}" class="g-grade"/>')
    for y in range(y0, y1 + 1):
        p.append(f'<line x1="0" y1="{Y(y)}" x2="{W}" y2="{Y(y)}" class="g-grade"/>')
    if y0 <= 0 <= y1:
        p.append(f'<line x1="0" y1="{Y(0)}" x2="{W}" y2="{Y(0)}" class="g-eixo"/>')
        p.append(f'<text x="{W + 4}" y="{Y(0) + 4}" class="g-rot">x</text>')
        for x in range(x0, x1 + 1):
            if x:
                p.append(f'<text x="{X(x)}" y="{Y(0) + 13}" class="g-num" text-anchor="middle">{str(x).replace("-", "−")}</text>')
    if x0 <= 0 <= x1:
        p.append(f'<line x1="{X(0)}" y1="0" x2="{X(0)}" y2="{H}" class="g-eixo"/>')
        p.append(f'<text x="{X(0) + 5}" y="-1" class="g-rot">y</text>')
        for y in range(y0, y1 + 1):
            if y:
                p.append(f'<text x="{X(0) - 5}" y="{Y(y) + 4}" class="g-num" text-anchor="end">{str(y).replace("-", "−")}</text>')
    for f in curvas:
        trechos, atual, n = [], [], 1200
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n
            try:
                y = f(x)
            except (ValueError, ZeroDivisionError):
                y = None
            if y is None or not math.isfinite(y) or abs(y) > 1e3:
                if len(atual) > 1:
                    trechos.append(atual)
                atual = []
            else:
                atual.append((X(x), Y(max(y0 - 2, min(y1 + 2, y)))))
        if len(atual) > 1:
            trechos.append(atual)
        for t in trechos:
            d = 'M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in t)
            p.append(f'<path d="{d}" class="g-curva" clip-path="url(#{clip})"/>')
    for (x, y) in pontos:
        p.append(f'<circle cx="{X(x)}" cy="{Y(y)}" r="3.6" class="g-ponto"/>')
    p.append('</svg>')
    return ''.join(p)


CSS = '''figure.graf-fig{margin:.6em 0 .4em;overflow-x:auto}svg.graf{display:block;max-width:100%;height:auto;color:var(--ink,#222)}
svg.graf .g-grade{stroke:currentColor;stroke-opacity:.12;stroke-width:1}svg.graf .g-eixo{stroke:currentColor;stroke-opacity:.75;stroke-width:1.3}
svg.graf .g-num{font:11px -apple-system,Arial,sans-serif;fill:currentColor;fill-opacity:.7}svg.graf .g-rot{font:italic 13px Georgia,serif;fill:currentColor}
svg.graf .g-curva{fill:none;stroke:var(--green,#00683d);stroke-width:2.6;stroke-linejoin:round}svg.graf .g-ponto{fill:var(--green,#00683d)}
'''
