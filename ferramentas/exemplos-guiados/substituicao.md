# TEMA: Integração por substituição
INTRO: Use esta técnica quando uma parte da expressão e sua derivada aparecem na integral.

## Exemplo 1
ENUNCIADO: Calcule $\displaystyle \int 2x\cos(x^2+1)\,dx$.
PASSO: Escolha $u$ e calcule $du$ | $u=x^2+1$, portanto $du=2x\,dx$.
PASSO: Reescreva a integral em $u$ | $\displaystyle \int 2x\cos(x^2+1)\,dx=\int\cos(u)\,du$.
PASSO: Integre em $u$ | $\displaystyle \int\cos(u)\,du=\operatorname{sen}(u)+C$.
PASSO: Volte para $x$ | $\operatorname{sen}(u)+C=\operatorname{sen}(x^2+1)+C$.
RESPOSTA: $\operatorname{sen}(x^2+1)+C$

## Exemplo 2
ENUNCIADO: Calcule $\displaystyle \int \frac{3x^2}{x^3+2}\,dx$.
PASSO: Escolha $u$ e calcule $du$ | $u=x^3+2$, portanto $du=3x^2\,dx$.
PASSO: Reescreva a integral em $u$ | $\displaystyle \int\frac{3x^2}{x^3+2}\,dx=\int\frac{1}{u}\,du$.
PASSO: Integre em $u$ | $\displaystyle \int\frac{1}{u}\,du=\ln\lvert u\rvert+C$.
PASSO: Volte para $x$ | $\ln\lvert u\rvert+C=\ln\lvert x^3+2\rvert+C$.
RESPOSTA: $\ln\lvert x^3+2\rvert+C$

## Exemplo 3
ENUNCIADO: Calcule $\displaystyle \int 4x^3\sqrt{2x^4+3}\,dx$.
PASSO: Escolha $u$ e calcule $du$ | $u=2x^4+3$, portanto $du=8x^3\,dx$ e $4x^3\,dx=\frac{1}{2}\,du$.
PASSO: Reescreva a integral em $u$ | $\displaystyle \int 4x^3\sqrt{2x^4+3}\,dx=\frac{1}{2}\int u^{1/2}\,du$.
PASSO: Integre em $u$ | $\displaystyle \frac{1}{2}\int u^{1/2}\,du=\frac{1}{2}\cdot\frac{u^{3/2}}{3/2}+C=\frac{1}{3}u^{3/2}+C$.
PASSO: Volte para $x$ | $\displaystyle \frac{1}{3}u^{3/2}+C=\frac{1}{3}(2x^4+3)^{3/2}+C$.
RESPOSTA: $\frac{1}{3}(2x^4+3)^{3/2}+C$

## Exemplo 4
ENUNCIADO: Calcule $\displaystyle \int\frac{6x^5}{(3x^6+1)^2}\,dx$.
PASSO: Escolha $u$ e calcule $du$ | $u=3x^6+1$, portanto $du=18x^5\,dx$ e $6x^5\,dx=\frac{1}{3}\,du$.
PASSO: Reescreva a integral em $u$ | $\displaystyle \int\frac{6x^5}{(3x^6+1)^2}\,dx=\frac{1}{3}\int u^{-2}\,du$.
PASSO: Integre em $u$ | $\displaystyle \frac{1}{3}\int u^{-2}\,du=\frac{1}{3}\cdot\frac{u^{-1}}{-1}+C=-\frac{1}{3u}+C$.
PASSO: Volte para $x$ | $\displaystyle -\frac{1}{3u}+C=-\frac{1}{3(3x^6+1)}+C$.
RESPOSTA: $-\frac{1}{3(3x^6+1)}+C$