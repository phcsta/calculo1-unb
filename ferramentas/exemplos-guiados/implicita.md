# TEMA: Derivação implícita (Semana 07)
INTRO: Use esta técnica quando a equação relaciona $x$ e $y$ sem deixar $y$ isolado.

## Exemplo 1
ENUNCIADO: Para a curva $x^2+y^2=25$, determine $\frac{dy}{dx}$ e a inclinação da tangente no ponto $(3,4)$.
PASSO: Derive os dois lados em relação a x | Como $y=y(x)$, $2x+2y\frac{dy}{dx}=0$.
PASSO: Isole dy/dx | $2y\frac{dy}{dx}=-2x \Rightarrow \frac{dy}{dx}=-\frac{x}{y}$.
PASSO: Verifique o ponto na curva | $3^2+4^2=9+16=25$. Logo, $(3,4)$ pertence à curva.
PASSO: Substitua o ponto | $m=\left.\frac{dy}{dx}\right|_{(3,4)}=-\frac{3}{4}$.
RESPOSTA: $\displaystyle \frac{dy}{dx}=-\frac{x}{y}$ e a inclinação é $\displaystyle m=-\frac{3}{4}$.

## Exemplo 2
ENUNCIADO: Para a curva $x^3+y^3=6xy$, determine $\frac{dy}{dx}$ e a inclinação da tangente no ponto $(3,3)$.
PASSO: Derive os dois lados em relação a x | $3x^2+3y^2\frac{dy}{dx}=6\left(y+x\frac{dy}{dx}\right)$.
PASSO: Isole dy/dx | $(3y^2-6x)\frac{dy}{dx}=6y-3x^2 \Rightarrow \frac{dy}{dx}=\frac{2y-x^2}{y^2-2x}$.
PASSO: Verifique o ponto na curva | $3^3+3^3=27+27=54=6\cdot3\cdot3$. Logo, $(3,3)$ pertence à curva.
PASSO: Substitua o ponto | $m=\left.\frac{dy}{dx}\right|_{(3,3)}=\frac{2\cdot3-3^2}{3^2-2\cdot3}=\frac{6-9}{9-6}=-1$.
RESPOSTA: $\displaystyle \frac{dy}{dx}=\frac{2y-x^2}{y^2-2x}$ e a inclinação é $\displaystyle m=-1$.

## Exemplo 3
ENUNCIADO: Para a curva $x^2+xy+y^2=7$, determine $\frac{dy}{dx}$ e a inclinação da tangente no ponto $(1,2)$.
PASSO: Derive os dois lados em relação a x | $2x+\left(x\frac{dy}{dx}+y\right)+2y\frac{dy}{dx}=0$.
PASSO: Isole dy/dx | $(x+2y)\frac{dy}{dx}=-(2x+y) \Rightarrow \frac{dy}{dx}=-\frac{2x+y}{x+2y}$.
PASSO: Verifique o ponto na curva | $1^2+1\cdot2+2^2=1+2+4=7$. Logo, $(1,2)$ pertence à curva.
PASSO: Substitua o ponto | $m=\left.\frac{dy}{dx}\right|_{(1,2)}=-\frac{2\cdot1+2}{1+2\cdot2}=-\frac{4}{5}$.
RESPOSTA: $\displaystyle \frac{dy}{dx}=-\frac{2x+y}{x+2y}$ e a inclinação é $\displaystyle m=-\frac{4}{5}$.

## Exemplo 4
ENUNCIADO: Para a curva $2x^2y+xy^2=3$, determine $\frac{dy}{dx}$ e a inclinação da tangente no ponto $(1,1)$.
PASSO: Derive os dois lados em relação a x | $4xy+2x^2\frac{dy}{dx}+y^2+2xy\frac{dy}{dx}=0$.
PASSO: Isole dy/dx | $(2x^2+2xy)\frac{dy}{dx}=-(4xy+y^2) \Rightarrow \frac{dy}{dx}=-\frac{4xy+y^2}{2x^2+2xy}$.
PASSO: Verifique o ponto na curva | $2\cdot1^2\cdot1+1\cdot1^2=2+1=3$. Logo, $(1,1)$ pertence à curva.
PASSO: Substitua o ponto | $m=\left.\frac{dy}{dx}\right|_{(1,1)}=-\frac{4\cdot1\cdot1+1^2}{2\cdot1^2+2\cdot1\cdot1}=-\frac{5}{4}$.
RESPOSTA: $\displaystyle \frac{dy}{dx}=-\frac{4xy+y^2}{2x^2+2xy}$ e a inclinação é $\displaystyle m=-\frac{5}{4}$.