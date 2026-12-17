# ADR 0001 · Biblioteca de desenho das ilustrações

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** RNF12, [01-visao §8](../01-visao.md#8-identidade-visual), [07-telas §5](../07-telas.md#5-ilustrações-necessárias-insumo-para-o-design)

## Contexto

As ilustrações do app (mascote, cenas, estados vazios, fundos) serão **desenhadas em código**, sem imagens prontas. O estilo de referência é aquarelado e pastel:
- manchas de cor com bordas suaves;
- textura de papel;
- céu com nuvens;
- personagens expressivos.

O mascote também **reage** ao orçamento, com 4 humores, e deve trocar de humor com uma animação curta.

Esta decisão é independente da escolha entre Expo e React Native puro: as opções avaliadas funcionam nos dois.

## Forças

| # | Força | Peso |
|---|---|---|
| F1 | Reproduzir o estilo aquarela: desfoque, gradientes, textura/ruído, mistura de cores | Alto |
| F2 | Animar o mascote com fluidez (troca de humor, comemoração) | Médio |
| F3 | Facilidade de criar e ajustar os desenhos (iterar rápido, pré-visualizar) | Médio |
| F4 | Desempenho em celulares Android medianos | Médio |
| F5 | Tamanho do app e complexidade de instalação | Baixo |
| F6 | Valor para o portfólio | Baixo |

## Opções consideradas

### A. `react-native-svg`
Desenha gráficos vetoriais (SVG) como componentes React.
- ✅ Muito adotada e simples. O SVG é um formato aberto: dá para desenhar e pré-visualizar no navegador.
- ✅ Leve.
- ❌ Suporte limitado a filtros (desfoque, ruído, mistura). A aquarela teria que ser imitada com muitas camadas semitransparentes.
- ❌ Animações complexas pesam, porque cada quadro passa pela árvore de componentes React.

### B. `@shopify/react-native-skia` (canvas)
Expõe o Skia, o motor gráfico do Chrome, Android e Flutter, como um **canvas** desenhado direto na GPU.
- ✅ Tem tudo que a aquarela pede: desfoque, gradientes, modos de mistura, máscaras e **shaders**. Shaders são pequenos programas de GPU, ótimos para gerar textura de papel e bordas irregulares.
- ✅ Animações fluidas integradas ao Reanimated, rodando fora da thread do JavaScript.
- ✅ Lê caminhos no formato SVG (`Skia.Path.MakeFromSVGString`). As formas podem ser desenhadas e testadas como SVG e usadas direto no Skia.
- ✅ É literalmente um **canvas**, como pedido. Biblioteca moderna, que vale ponto no portfólio.
- ❌ Aumenta o tamanho do app em alguns MB, por causa dos binários nativos do Skia.
- ❌ Curva de aprendizado maior (API de canvas e shaders).

### C. Lottie
Animações exportadas de ferramentas de design (After Effects).
- ❌ As ilustrações nasceriam numa ferramenta externa, não em código. Contraria o requisito.

### D. Imagens prontas (PNG/WebP)
- ❌ Descartada pelo requisito RNF12.

## Comparação

| Força | A. SVG | B. Skia |
|---|---|---|
| F1 Aquarela | ⚠️ Imitada com camadas | ✅ Nativa (desfoque, shaders, mistura) |
| F2 Animação | ⚠️ Possível, mas pesada | ✅ Fluida (GPU + Reanimated) |
| F3 Criação | ✅ SVG no navegador | ✅ Caminhos SVG reaproveitados; efeitos em código |
| F4 Desempenho | ⚠️ Cai com muitas camadas | ✅ GPU |
| F5 Tamanho | ✅ Leve | ⚠️ + alguns MB |
| F6 Portfólio | ➖ | ✅ |

## Decisão

**Opção B: `@shopify/react-native-skia`**, com este fluxo de criação:

1. **Formas como caminhos SVG.** Cada parte de uma ilustração (corpo do mascote, olhos, nuvem) é um caminho SVG guardado como texto no código. Dá para abri-lo e ajustá-lo em qualquer visualizador de SVG.
2. **Estilo aplicado no Skia.** Cor, gradiente, desfoque, textura de papel (shader de ruído) e bordas aquareladas são efeitos aplicados sobre essas formas, em componentes reutilizáveis (ex.: `<WatercolorShape>`, `<PaperTexture>`).
3. **Mascote como componente com estados.** `<Mascot mood="happy" | "neutral" | "alert" | "worried" />`, com transições animadas entre os humores via Reanimated.

## Consequências

**Positivas**
- O estilo da referência é alcançável sem imagens.
- As formas em SVG continuam portáveis: se a decisão mudar, o trabalho de desenho não se perde.
- Um único motor gráfico para ilustrações e, se for útil, para os gráficos do dashboard.

**Negativas / riscos**
- App alguns MB maior.
- Shaders exigem estudo. **Mitigação:** começar com desfoque e gradientes, e só depois adicionar o shader de textura.
- **Ícones** (abas, botões) ainda precisam de definição: desenhar no Skia ou usar uma biblioteca de ícones. Fica para o design.

## Validação (prova de conceito)

Antes de desenhar todas as ilustrações, fazer **uma** prova de conceito: o mascote num humor, com textura aquarelada, num celular Android real.

Critérios de aceite:
- O resultado lembra o estilo da referência.
- A troca de humor animada roda sem travar.
- O aumento do tamanho do app é aceitável.

Se a prova falhar num critério crítico, este ADR é revisto.
