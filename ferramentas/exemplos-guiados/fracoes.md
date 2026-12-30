# TEMA: Integração por frações parciais com fatores lineares distintos
INTRO: Use esta técnica quando o denominador fatorado possui fatores lineares distintos.

## Exemplo 1
ENUNCIADO: Calcule $\displaystyle \int \frac{3x+1}{x^2+x-2}\,dx$.
PASSO: Fatore o denominador | $x^2+x-2=(x-1)(x+2)$; portanto, $\displaystyle \frac{3x+1}{(x-1)(x+2)}=\frac{A}{x-1}+\frac{B}{x+2}$.
PASSO: Encontre A e B | $3x+1=A(x+2)+B(x-1)$. Com $x=1$, $A=\frac{4}{3}$; com $x=-2$, $B=\frac{5}{3}$.
PASSO: Integre cada fração | $\displaystyle \int\frac{3x+1}{(x-1)(x+2)}\,dx=\frac{4}{3}\ln\lvert x-1\rvert+\frac{5}{3}\ln\lvert x+2\rvert$.
PASSO: Escreva a resposta | $\displaystyle \int\frac{3x+1}{x^2+x-2}\,dx=\frac{4}{3}\ln\lvert x-1\rvert+\frac{5}{3}\ln\lvert x+2\rvert+C$.
RESPOSTA: $\displaystyle \frac{4}{3}\ln\lvert x-1\rvert+\frac{5}{3}\ln\lvert x+2\rvert+C$

## Exemplo 2
ENUNCIADO: Calcule $\displaystyle \int \frac{5x-4}{x^2-x-2}\,dx$.
PASSO: Fatore o denominador | $x^2-x-2=(x-2)(x+1)$; portanto, $\displaystyle \frac{5x-4}{(x-2)(x+1)}=\frac{A}{x-2}+\frac{B}{x+1}$.
PASSO: Encontre A e B | $5x-4=A(x+1)+B(x-2)$. Com $x=2$, $A=2$; com $x=-1$, $B=3$.
PASSO: Integre cada fração | $\displaystyle \int\frac{5x-4}{(x-2)(x+1)}\,dx=2\ln\lvert x-2\rvert+3\ln\lvert x+1\rvert$.
PASSO: Escreva a resposta | $\displaystyle \int\frac{5x-4}{x^2-x-2}\,dx=2\ln\lvert x-2\rvert+3\ln\lvert x+1\rvert+C$.
RESPOSTA: $\displaystyle 2\ln\lvert x-2\rvert+3\ln\lvert x+1\rvert+C$

## Exemplo 3
ENUNCIADO: Calcule $\displaystyle \int \frac{x+7}{x^2-x-6}\,dx$.
PASSO: Fatore o denominador | $x^2-x-6=(x-3)(x+2)$; portanto, $\displaystyle \frac{x+7}{(x-3)(x+2)}=\frac{A}{x-3}+\frac{B}{x+2}$.
PASSO: Encontre A e B | $x+7=A(x+2)+B(x-3)$. Com $x=3$, $A=2$; com $x=-2$, $B=-1$.
PASSO: Integre cada fração | $\displaystyle \int\frac{x+7}{(x-3)(x+2)}\,dx=2\ln\lvert x-3\rvert-\ln\lvert x+2\rvert$.
PASSO: Escreva a resposta | $\displaystyle \int\frac{x+7}{x^2-x-6}\,dx=2\ln\lvert x-3\rvert-\ln\lvert x+2\rvert+C$.
RESPOSTA: $\displaystyle 2\ln\lvert x-3\rvert-\ln\lvert x+2\rvert+C$

## Exemplo 4
ENUNCIADO: Calcule $\displaystyle \int \frac{3x+2}{x^2-4x-5}\,dx$.
PASSO: Fatore o denominador | $x^2-4x-5=(x-5)(x+1)$; portanto, $\displaystyle \frac{3x+2}{(x-5)(x+1)}=\frac{A}{x-5}+\frac{B}{x+1}$.
PASSO: Encontre A e B | $3x+2=A(x+1)+B(x-5)$. Com $x=5$, $A=\frac{17}{6}$; com $x=-1$, $B=\frac{1}{6}$.
PASSO: Integre cada fração | $\displaystyle \int\frac{3x+2}{(x-5)(x+1)}\,dx=\frac{17}{6}\ln\lvert x-5\rvert+\frac{1}{6}\ln\lvert x+1\rvert$.
PASSO: Escreva a resposta | $\displaystyle \int\frac{3x+2}{x^2-4x-5}\,dx=\frac{17}{6}\ln\lvert x-5\rvert+\frac{1}{6}\ln\lvert x+1\rvert+C$.
RESPOSTA: $\displaystyle \frac{17}{6}\ln\lvert x-5\rvert+\frac{1}{6}\ln\lvert x+1\rvert+C$