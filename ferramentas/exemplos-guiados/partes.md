# TEMA: Integração por partes
INTRO: Use esta técnica quando o integrando for um produto de funções cuja derivação e integração possam ser feitas diretamente.

## Exemplo 1
ENUNCIADO: Calcule $\displaystyle \int \ln x\,dx$, para $x>0$.
PASSO: Escolha $u$ e $dv$ | Observe $u=\ln x$ e $dv=dx$.
PASSO: Calcule $du$ e $v$ | $du=\dfrac{1}{x}\,dx$ e $v=x$.
PASSO: Aplique a fórmula | $\displaystyle \int u\,dv=uv-\int v\,du=x\ln x-\int x\cdot\dfrac{1}{x}\,dx=x\ln x-\int 1\,dx$.
PASSO: Calcule a integral restante | $\displaystyle \int 1\,dx=x$, portanto $\displaystyle \int\ln x\,dx=x\ln x-x+C$.
RESPOSTA: $\displaystyle \int\ln x\,dx=x\ln x-x+C$

## Exemplo 2
ENUNCIADO: Calcule $\displaystyle \int x e^{2x}\,dx$.
PASSO: Escolha $u$ e $dv$ | Observe $u=x$ e $dv=e^{2x}\,dx$.
PASSO: Calcule $du$ e $v$ | $du=dx$ e $v=\dfrac{1}{2}e^{2x}$.
PASSO: Aplique a fórmula | $\displaystyle \int u\,dv=\dfrac{x e^{2x}}{2}-\int\dfrac{1}{2}e^{2x}\,dx$.
PASSO: Calcule a integral restante | $\displaystyle \int e^{2x}\,dx=\dfrac{1}{2}e^{2x}$, portanto $\displaystyle \int x e^{2x}\,dx=\dfrac{x e^{2x}}{2}-\dfrac{e^{2x}}{4}+C$.
RESPOSTA: $\displaystyle \int x e^{2x}\,dx=\frac{x e^{2x}}{2}-\frac{e^{2x}}{4}+C$

## Exemplo 3
ENUNCIADO: Calcule $\displaystyle \int x\operatorname{cos}(x)\,dx$.
PASSO: Escolha $u$ e $dv$ | Observe $u=x$ e $dv=\operatorname{cos}(x)\,dx$.
PASSO: Calcule $du$ e $v$ | $du=dx$ e $v=\operatorname{sen}(x)$.
PASSO: Aplique a fórmula | $\displaystyle \int u\,dv=x\operatorname{sen}(x)-\int\operatorname{sen}(x)\,dx$.
PASSO: Calcule a integral restante | $\displaystyle \int\operatorname{sen}(x)\,dx=-\operatorname{cos}(x)$, portanto $\displaystyle \int x\operatorname{cos}(x)\,dx=x\operatorname{sen}(x)+\operatorname{cos}(x)+C$.
RESPOSTA: $\displaystyle \int x\operatorname{cos}(x)\,dx=x\operatorname{sen}(x)+\operatorname{cos}(x)+C$

## Exemplo 4
ENUNCIADO: Calcule $\displaystyle \int x^2\ln x\,dx$, para $x>0$.
PASSO: Escolha $u$ e $dv$ | Observe $u=\ln x$ e $dv=x^2\,dx$.
PASSO: Calcule $du$ e $v$ | $du=\dfrac{1}{x}\,dx$ e $v=\dfrac{x^3}{3}$.
PASSO: Aplique a fórmula | $\displaystyle \int u\,dv=\dfrac{x^3}{3}\ln x-\int\dfrac{x^3}{3}\cdot\dfrac{1}{x}\,dx=\dfrac{x^3}{3}\ln x-\dfrac{1}{3}\int x^2\,dx$.
PASSO: Calcule a integral restante | $\displaystyle \dfrac{1}{3}\int x^2\,dx=\dfrac{x^3}{9}$, portanto $\displaystyle \int x^2\ln x\,dx=\dfrac{x^3}{3}\ln x-\dfrac{x^3}{9}+C$.
RESPOSTA: $\displaystyle \int x^2\ln x\,dx=\frac{x^3}{3}\ln x-\frac{x^3}{9}+C$