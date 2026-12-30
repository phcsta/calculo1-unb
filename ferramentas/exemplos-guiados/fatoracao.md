# TEMA: Limites com indeterminação $0/0$ por fatoração
INTRO: Use a fatoração quando a substituição direta em um limite de quociente de polinômios produzir a indeterminação $0/0$.

## Exemplo 1
ENUNCIADO: Calcule $\displaystyle \lim_{x\to 2}\frac{x^2-4}{x-2}$.
PASSO: Verifique a indeterminação | Substitua $x=2$: $\displaystyle \frac{2^2-4}{2-2}=\frac{0}{0}$.
PASSO: Fatore o numerador e o denominador | $\displaystyle x^2-4=(x-2)(x+2)$ e $x-2=x-2$.
PASSO: Cancele o fator comum | Para $x\ne 2$, $\displaystyle \frac{(x-2)(x+2)}{x-2}=x+2$.
PASSO: Calcule o limite simplificado | $\displaystyle \lim_{x\to 2}(x+2)=2+2=4$.
RESPOSTA: $\displaystyle \lim_{x\to 2}\frac{x^2-4}{x-2}=4$.

## Exemplo 2
ENUNCIADO: Calcule $\displaystyle \lim_{x\to 3}\frac{x^2-9}{x^2-5x+6}$.
PASSO: Verifique a indeterminação | Substitua $x=3$: $\displaystyle \frac{3^2-9}{3^2-5\cdot 3+6}=\frac{0}{0}$.
PASSO: Fatore o numerador e o denominador | $\displaystyle x^2-9=(x-3)(x+3)$ e $\displaystyle x^2-5x+6=(x-3)(x-2)$.
PASSO: Cancele o fator comum | Para $x\ne 3$, $\displaystyle \frac{(x-3)(x+3)}{(x-3)(x-2)}=\frac{x+3}{x-2}$.
PASSO: Calcule o limite simplificado | $\displaystyle \lim_{x\to 3}\frac{x+3}{x-2}=\frac{3+3}{3-2}=6$.
RESPOSTA: $\displaystyle \lim_{x\to 3}\frac{x^2-9}{x^2-5x+6}=6$.

## Exemplo 3
ENUNCIADO: Calcule $\displaystyle \lim_{x\to 1}\frac{x^3-1}{x^2-1}$.
PASSO: Verifique a indeterminação | Substitua $x=1$: $\displaystyle \frac{1^3-1}{1^2-1}=\frac{0}{0}$.
PASSO: Fatore o numerador e o denominador | $\displaystyle x^3-1=(x-1)(x^2+x+1)$ e $\displaystyle x^2-1=(x-1)(x+1)$.
PASSO: Cancele o fator comum | Para $x\ne 1$, $\displaystyle \frac{(x-1)(x^2+x+1)}{(x-1)(x+1)}=\frac{x^2+x+1}{x+1}$.
PASSO: Calcule o limite simplificado | $\displaystyle \lim_{x\to 1}\frac{x^2+x+1}{x+1}=\frac{1+1+1}{1+1}=\frac{3}{2}$.
RESPOSTA: $\displaystyle \lim_{x\to 1}\frac{x^3-1}{x^2-1}=\frac{3}{2}$.

## Exemplo 4
ENUNCIADO: Calcule $\displaystyle \lim_{x\to 1}\frac{x^4-1}{x^3-1}$.
PASSO: Verifique a indeterminação | Substitua $x=1$: $\displaystyle \frac{1^4-1}{1^3-1}=\frac{0}{0}$.
PASSO: Fatore o numerador e o denominador | $\displaystyle x^4-1=(x-1)(x+1)(x^2+1)$ e $\displaystyle x^3-1=(x-1)(x^2+x+1)$.
PASSO: Cancele o fator comum | Para $x\ne 1$, $\displaystyle \frac{(x-1)(x+1)(x^2+1)}{(x-1)(x^2+x+1)}=\frac{(x+1)(x^2+1)}{x^2+x+1}$.
PASSO: Calcule o limite simplificado | $\displaystyle \lim_{x\to 1}\frac{(x+1)(x^2+1)}{x^2+x+1}=\frac{(1+1)(1+1)}{1+1+1}=\frac{4}{3}$.
RESPOSTA: $\displaystyle \lim_{x\to 1}\frac{x^4-1}{x^3-1}=\frac{4}{3}$.