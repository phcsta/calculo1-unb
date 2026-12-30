# TEMA: Regra da cadeia
INTRO: Use a regra da cadeia para derivar uma função composta, identificando a função de fora e a função de dentro.

## Exemplo 1
ENUNCIADO: Calcule $\dfrac{d}{dx}\left[(2x+1)^3\right]$.
PASSO: Identifique a função de fora e $u$ | A função de fora é $F(u)=u^3$ e $u=2x+1$.
PASSO: Derive a função de fora em $u$ | $F'(u)=3u^2$.
PASSO: Derive $u$ | $\dfrac{du}{dx}=2$.
PASSO: Multiplique e simplifique | $\dfrac{dy}{dx}=3u^2\cdot 2=6(2x+1)^2$.
RESPOSTA: $\dfrac{dy}{dx}=6(2x+1)^2$

## Exemplo 2
ENUNCIADO: Calcule $\dfrac{d}{dx}\left[\operatorname{sen}(x^2+1)\right]$.
PASSO: Identifique a função de fora e $u$ | A função de fora é $F(u)=\operatorname{sen}(u)$ e $u=x^2+1$.
PASSO: Derive a função de fora em $u$ | $F'(u)=\operatorname{cos}(u)$.
PASSO: Derive $u$ | $\dfrac{du}{dx}=2x$.
PASSO: Multiplique e simplifique | $\dfrac{dy}{dx}=\operatorname{cos}(u)\cdot 2x=2x\operatorname{cos}(x^2+1)$.
RESPOSTA: $\dfrac{dy}{dx}=2x\operatorname{cos}(x^2+1)$

## Exemplo 3
ENUNCIADO: Calcule $\dfrac{d}{dx}\left[e^{3x^2-x}\right]$.
PASSO: Identifique a função de fora e $u$ | A função de fora é $F(u)=e^u$ e $u=3x^2-x$.
PASSO: Derive a função de fora em $u$ | $F'(u)=e^u$.
PASSO: Derive $u$ | $\dfrac{du}{dx}=6x-1$.
PASSO: Multiplique e simplifique | $\dfrac{dy}{dx}=e^u(6x-1)=(6x-1)e^{3x^2-x}$.
RESPOSTA: $\dfrac{dy}{dx}=(6x-1)e^{3x^2-x}$

## Exemplo 4
ENUNCIADO: Calcule $\dfrac{d}{dx}\left[\sqrt{4x^2+4x+5}\right]$.
PASSO: Identifique a função de fora e $u$ | A função de fora é $F(u)=\sqrt{u}$ e $u=4x^2+4x+5$.
PASSO: Derive a função de fora em $u$ | $F'(u)=\dfrac{1}{2\sqrt{u}}$.
PASSO: Derive $u$ | $\dfrac{du}{dx}=8x+4$.
PASSO: Multiplique e simplifique | $\dfrac{dy}{dx}=\dfrac{1}{2\sqrt{u}}(8x+4)=\dfrac{8x+4}{2\sqrt{4x^2+4x+5}}=\dfrac{4x+2}{\sqrt{4x^2+4x+5}}$.
RESPOSTA: $\dfrac{dy}{dx}=\dfrac{4x+2}{\sqrt{4x^2+4x+5}}$