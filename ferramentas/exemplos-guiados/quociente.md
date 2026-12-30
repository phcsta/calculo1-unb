# TEMA: Regra do quociente para derivadas
INTRO: Use esta técnica para derivar funções escritas como o quociente de duas funções diferenciáveis.

## Exemplo 1
ENUNCIADO: Calcule $f'(x)$ para $f(x)=\dfrac{x^2+1}{x+1}$.
PASSO: Identifique $u$ e $v$ | $u(x)=x^2+1$ e $v(x)=x+1$.
PASSO: Calcule $u'$ e $v'$ | $u'(x)=2x$ e $v'(x)=1$.
PASSO: Aplique a regra do quociente | $f'(x)=\dfrac{u'v-uv'}{v^2}=\dfrac{2x(x+1)-(x^2+1)\cdot1}{(x+1)^2}$.
PASSO: Simplifique | $2x(x+1)-(x^2+1)=x^2+2x-1$, portanto $f'(x)=\dfrac{x^2+2x-1}{(x+1)^2}$.
RESPOSTA: $f'(x)=\dfrac{x^2+2x-1}{(x+1)^2}$.

## Exemplo 2
ENUNCIADO: Calcule $f'(x)$ para $f(x)=\dfrac{\operatorname{sen}x}{x^2+1}$.
PASSO: Identifique $u$ e $v$ | $u(x)=\operatorname{sen}x$ e $v(x)=x^2+1$.
PASSO: Calcule $u'$ e $v'$ | $u'(x)=\cos x$ e $v'(x)=2x$.
PASSO: Aplique a regra do quociente | $f'(x)=\dfrac{u'v-uv'}{v^2}=\dfrac{\cos x(x^2+1)-\operatorname{sen}x\cdot2x}{(x^2+1)^2}$.
PASSO: Simplifique | Ordenando os fatores no segundo termo, $f'(x)=\dfrac{(x^2+1)\cos x-2x\operatorname{sen}x}{(x^2+1)^2}$.
RESPOSTA: $f'(x)=\dfrac{(x^2+1)\cos x-2x\operatorname{sen}x}{(x^2+1)^2}$.

## Exemplo 3
ENUNCIADO: Calcule $f'(x)$ para $f(x)=\dfrac{e^x}{x+1}$.
PASSO: Identifique $u$ e $v$ | $u(x)=e^x$ e $v(x)=x+1$.
PASSO: Calcule $u'$ e $v'$ | $u'(x)=e^x$ e $v'(x)=1$.
PASSO: Aplique a regra do quociente | $f'(x)=\dfrac{u'v-uv'}{v^2}=\dfrac{e^x(x+1)-e^x\cdot1}{(x+1)^2}$.
PASSO: Simplifique | Fatorando $e^x$ no numerador, $e^x(x+1)-e^x=xe^x$, então $f'(x)=\dfrac{xe^x}{(x+1)^2}$.
RESPOSTA: $f'(x)=\dfrac{xe^x}{(x+1)^2}$.

## Exemplo 4
ENUNCIADO: Calcule $f'(x)$ para $f(x)=\dfrac{\cos x}{e^x}$.
PASSO: Identifique $u$ e $v$ | $u(x)=\cos x$ e $v(x)=e^x$.
PASSO: Calcule $u'$ e $v'$ | $u'(x)=-\operatorname{sen}x$ e $v'(x)=e^x$.
PASSO: Aplique a regra do quociente | $f'(x)=\dfrac{u'v-uv'}{v^2}=\dfrac{(-\operatorname{sen}x)e^x-\cos x\cdot e^x}{(e^x)^2}$.
PASSO: Simplifique | Fatorando $e^x$ e usando $(e^x)^2=e^{2x}$, $f'(x)=\dfrac{-e^x(\operatorname{sen}x+\cos x)}{e^{2x}}=-\dfrac{\operatorname{sen}x+\cos x}{e^x}$.
RESPOSTA: $f'(x)=-\dfrac{\operatorname{sen}x+\cos x}{e^x}$.