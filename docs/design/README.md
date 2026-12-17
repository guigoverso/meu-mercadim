# Design · Meu Mercadim

Sistema visual do app: tokens (cores, tipografia, espaçamento), mascote, ilustrações e componentes.
Referência de estilo: [01-visao §8](../01-visao.md#8-identidade-visual). Tecnologia das ilustrações: [ADR 0001](../adr/0001-biblioteca-de-desenho.md) (Skia).

- **Prévia visual:** [preview.html](preview.html). Abra no navegador.
- **Seções 1–7:** referência (tokens e componentes). **Seções 8–14:** orientação de uso (voz, formatação, faça/não faça, ícones, movimento, layout, acessibilidade).
- **Protótipo das ilustrações:** [illustrations.js](illustrations.js). Canvas 2D com o mesmo modelo do Skia: formas como caminhos SVG e estilo aplicado em código.

---

## 1. Princípios

1. **Aconchegante, não infantil.** Aquarela e pastel nas ilustrações; a interface em si é limpa e legível.
2. **Números em primeiro lugar.** Preços e totais são o conteúdo principal: grandes, alinhados e sem ambiguidade.
3. **A cor tem significado.** Verde, âmbar e coral só aparecem para indicar o estado do orçamento.
4. **Acessível.** Todo texto atende WCAG AA (RNF09).

---

## 2. Cores

### 2.1 Base

| Token | Hex | Uso |
|---|---|---|
| `color.background` | `#FBF6EF` | Fundo das telas (creme) |
| `color.surface` | `#FFFFFF` | Cards, popups, campo de entrada |
| `color.surfaceMuted` | `#F4ECE3` | Áreas secundárias, linhas alternadas, chips |
| `color.border` | `#E8DCD0` | Divisórias e bordas sutis |
| `color.text` | `#2E2523` | Texto principal |
| `color.textSecondary` | `#6B5E59` | Detalhes dos itens, legendas |
| `color.textMuted` | `#8C7F79` | **Só** texto grande (≥ 18 pt) ou decorativo, placeholder |

### 2.2 Marca

| Token | Hex | Uso |
|---|---|---|
| `color.primary` | `#C48B8F` | Rosa antigo: realces, ícone ativo, barras |
| `color.primaryStrong` | `#9A5A61` | Botões principais (texto branco), links |
| `color.peach` | `#F4B393` | Acentos quentes |
| `color.sky` | `#DCE9F5` | Fundos aquarelados |
| `color.skyDeep` | `#B9D3EC` | Topo do céu |
| `color.lavender` | `#CDB8E3` | Comemoração, destaques raros |

### 2.3 Estado do orçamento (semânticas)

Cada estado tem um tom **pastel** (fundos, aura do mascote, barra) e um tom **forte** (texto).

| Estado | Pastel | Texto | Quando |
|---|---|---|---|
| `ok` | `#9CC5A1` | `#3D7348` | Uso < 80% |
| `alert` | `#F2C35B` | `#85570A` | 80% ≤ uso < 100% |
| `danger` | `#EE8B84` | `#A93A3A` | Uso ≥ 100%, erros da linha |
| `neutral` | `#B9C4CC` | `#6B5E59` | Sem orçamento |

### 2.4 Contraste (WCAG)

| Combinação | Razão | Resultado |
|---|---|---|
| `text` sobre `background` | 13,9 : 1 | AA ✅ |
| `textSecondary` sobre `background` | 5,8 : 1 | AA ✅ |
| `textMuted` sobre `background` | 3,6 : 1 | Só texto grande ⚠️ |
| Branco sobre `primaryStrong` | 5,2 : 1 | AA ✅ |
| `primaryStrong` sobre `background` | 4,9 : 1 | AA ✅ |
| `primaryStrong` sobre `surfaceMuted` | 4,5 : 1 | Limite. Evitar |
| Textos `ok`/`alert`/`danger` sobre `background` | 5,2 / 5,8 / 5,8 : 1 | AA ✅ |
| `text` sobre os pastéis de estado | 6,2 a 9,1 : 1 | AA ✅ |

O rosa do botão da referência (`#C48B8F` com texto branco) teria 2,4 : 1 e **não** passa. Por isso os botões usam `primaryStrong`.

---

## 3. Tipografia

| Família | Uso | Por quê |
|---|---|---|
| **Nunito** | Títulos, nome do mercado, frases do mascote | Arredondada e amigável, combina com o mascote |
| **Inter** | Texto, itens, **todos os números** | Muito legível em tamanhos pequenos; tem **algarismos tabulares** (`tnum`), que alinham os preços em coluna |

Ambas são gratuitas (Google Fonts), com suporte a português.

| Token | Família | Tamanho / altura da linha | Peso | Uso |
|---|---|---|---|---|
| `type.display` | Nunito | 28 / 34 | 800 | Boas-vindas, total no resumo |
| `type.title` | Nunito | 20 / 26 | 700 | Títulos de tela, nome do mercado |
| `type.subtitle` | Nunito | 16 / 22 | 700 | Títulos de cards e popups |
| `type.body` | Inter | 16 / 22 | 400 | Texto geral, nome do item, campo de entrada |
| `type.bodyStrong` | Inter | 16 / 22 | 600 | Total do item |
| `type.caption` | Inter | 13 / 18 | 400 | Detalhes do item (qtd × preço · medida) |
| `type.amount` | Inter `tnum` | 22 / 28 | 700 | Total da compra no bloco do total |
| `type.label` | Inter | 12 / 16 | 600 | Abas, chips, selos |

Os tamanhos estão em pontos independentes de densidade e respeitam o tamanho de fonte do sistema, com limite de 1,3× para não quebrar o layout.

---

## 4. Espaçamento, formas e sombras

| Token | Valor |
|---|---|
| `space.xs / sm / md / lg / xl / 2xl` | 4 / 8 / 12 / 16 / 24 / 32 |
| `radius.sm` | 8 (chips, selos) |
| `radius.md` | 14 (campo de entrada, itens) |
| `radius.lg` | 20 (cards, painéis) |
| `radius.xl` | 28 (popups, folhas) |
| `radius.pill` | 999 (botões, barra do orçamento) |
| `shadow.soft` | `0 4 16` · `#2E2523` 8% (cards) |
| `shadow.raised` | `0 8 28` · `#2E2523` 14% (popups, painéis) |
| `touch.min` | 48 dp (RNF09) |

---

## 5. Mascote

Uma **sacolinha de papel kraft** com verduras saindo por cima. Ela reflete o estado do orçamento da compra (UC05).

| Humor | Código | Quando | Rosto | Aura |
|---|---|---|---|---|
| Neutro | `neutral` | Sem orçamento | Olhos de ponto, boca reta | `neutral` |
| Feliz | `happy` | Uso < 80% | Olhos fechados sorrindo, boca aberta | `ok` |
| Atento | `alert` | 80% ≤ uso < 100% | Sobrancelhas erguidas, olhos grandes, boca em "o" | `alert` |
| Preocupado | `worried` | Uso ≥ 100% | Sobrancelhas inclinadas, boca ondulada, gota de suor | `danger` |
| Comemorando | `celebrate` | Resumo da compra finalizada dentro do orçamento | Sorriso largo, confetes | `lavender` |

**Construção** (em `illustrations.js`):
- **Espaço de desenho:** 200 × 200. Cada parte é um caminho SVG (`SHAPES`).
- **Ordem das camadas:** aura → alça → verduras → sombra → corpo → faixa dobrada → rosto.
- **Efeito aquarela** (`watercolor`), em 4 camadas:
  1. borda espalhada (desfoque);
  2. corpo de cor;
  3. textura de pigmento (granulado + manchas, em `multiply`);
  4. contorno mais escuro e suave, onde a tinta "acumula".
- **No app**, os mesmos caminhos vão para `Skia.Path.MakeFromSVGString`, o desfoque vira `<Blur>` e a textura vira uma imagem de ruído ou um shader.

**Tamanhos de uso:**

| Onde | Tamanho | Aura |
|---|---|---|
| Bloco do total (T02) | 32 dp | Não. Versão **mini** (`badge`): disco na cor do humor e traços 1,8× mais grossos |
| Popup de informações (T17) | 120 dp | Sim |
| Resumo da compra (T08) | 160 dp | Sim |
| Boas-vindas (T01) | 200 dp | Sim |
| Estados vazios | 120 dp | Sim, neutro |

**Animação (Reanimated):**
- **Troca de humor:** o rosto faz *crossfade* de 200 ms, e a sacolinha dá um leve "pulo" (escala 1 → 1,06 → 1).
- **Comemoração:** os confetes surgem com rotação.

---

## 6. Ilustrações

| Ilustração | Composição |
|---|---|
| Céu aquarelado (`drawSky`) | Gradiente `skyDeep` → `sky` → `background`, textura de pigmento e nuvens desfocadas |
| Boas-vindas (T01) | Céu + mascote feliz grande |
| Lista vazia (T02) | Mascote neutro + linha de exemplo da sintaxe |
| Dia sem compras (T09) | Mascote neutro com calendário (a desenhar) |
| Dashboard vazio (T11) | Mascote neutro com gráfico (a desenhar) |
| Resumo (T08) | Mascote comemorando ou preocupado |

---

## 7. Componentes

| Componente | Especificação |
|---|---|
| **Linha do topo** | 56 dp. Fundo `background`. Bolinha de status 8 dp, nome em `type.title`, ⌄, ícones 24 dp à direita |
| **Item da lista** | Altura mínima 60 dp. Nome `type.body`, total `type.bodyStrong` à direita (`tnum`), detalhes `type.caption` em `textSecondary`. Divisória `border` |
| **Selo de promoção** | Chip `radius.sm`, fundo `peach` 35%, texto `type.label` em `text`, ícone 🏷 |
| **"Sem preço"** | Texto `type.caption` em itálico, `textSecondary` |
| **Bloco do total** | Fundo `surface`, `radius.lg` no topo, `shadow.soft`. Linha 1: mini mascote 32 dp, `type.amount`, barra 6 dp `radius.pill`. Linha 2: "Restam…" `type.caption`. ⓘ 24 dp |
| **Barra do orçamento** | Trilho `surfaceMuted`; preenchimento no pastel do estado; acima de 100%, fica cheia em `danger` |
| **Campo de entrada** | 48 dp, `surface`, `radius.md`, borda `border` (foco: `primary`, 2 dp; erro: `danger`). Fonte `type.body` |
| **Mensagem de erro** | `type.caption` em `danger` texto, ícone ⚠, acima do campo |
| **Botão principal** | 48 dp, `radius.pill`, fundo `primaryStrong`, texto branco Inter 600 16 |
| **Botão secundário** | 48 dp, `radius.pill`, fundo `surfaceMuted`, texto `text` |
| **Popup** | `surface`, `radius.xl`, `shadow.raised`, margem 24 dp; fundo escurecido `#2E2523` 40% |
| **Banner de alerta** | Desce do topo; fundo no pastel do estado, texto no tom forte; some em 4 s |
| **Barra de abas** | 64 dp, ícone 24 dp + `type.label`. Ativa: `primaryStrong`; inativa: `textSecondary` |

**Ícones:** traço arredondado de 2 dp, no estilo Lucide/Feather. Ainda falta decidir se serão desenhados no Skia ou se virão de uma biblioteca. Na prévia, são SVG simples.

---

## 8. Voz e tom

O app fala como **um amigo organizado que acompanha você no mercado**: breve, gentil e prático.

| Princípio | Faça | Não faça |
|---|---|---|
| **Breve** | "Item salvo" | "O item foi adicionado com sucesso à sua lista de compras" |
| **Trata por "você"** | "Você já usou 80% do orçamento" | "O usuário atingiu…" / "Vossa compra…" |
| **Diz o que fazer** | "Quantidade inválida. Use um número, ex.: `arroz, 2`" | "Erro de validação no campo 2" |
| **Não culpa** | "Não entendi a quantidade" | "Você digitou errado" |
| **Calmo nos alertas** | "Passou R$ 12,30 do orçamento" | "ATENÇÃO!!! ORÇAMENTO ESTOURADO" |
| **Sem jargão técnico** | "Sem internet. Seus itens ficam salvos e sincronizam depois" | "Falha de rede. Firestore offline" |

**Regras de escrita**
- Frases curtas, sem ponto final em rótulos e botões.
- Botões com **verbo no infinitivo**: "Finalizar compra", "Editar orçamento" (en: "Finish shopping", "Edit budget").
- Letra maiúscula só no início da frase ("Minhas listas", não "Minhas Listas").
- Sem emojis na interface. Os do protótipo (🏷, 📍) serão ícones.
- **pt-BR e en são traduções de sentido, não literais.** Cada idioma deve soar natural.

### 8.1 Frases do mascote

| Humor | pt-BR | en |
|---|---|---|
| `neutral` | Bora às compras? | Ready to shop? |
| `happy` | Tudo sob controle! | All under control! |
| `alert` | Atenção, 80% do orçamento | Heads up, 80% of the budget |
| `worried` | Passamos do orçamento | We're over budget |
| `celebrate` | Compra feita dentro do orçamento! | Done, and within budget! |

Sem orçamento, a frase do `celebrate` vira "Compra finalizada!" / "Shopping done!".

### 8.2 Mensagens de erro da linha (RN07)

Formato: **o que aconteceu** + **como corrigir**. O padrão da linha aparece sempre embaixo.

| Código | pt-BR | en |
|---|---|---|
| `EMPTY_NAME` | Falta o nome do item. Ex.: `arroz, 2` | The item name is missing. E.g. `rice, 2` |
| `TOO_MANY_FIELDS` | Campos demais. Use no máximo: nome, quantidade, preço, medida | Too many fields. Use at most: name, quantity, price, size |
| `INVALID_QUANTITY` | Não entendi a quantidade. Use um número maior que zero | I couldn't read the quantity. Use a number above zero |
| `INVALID_PRICE` | Não entendi o preço. Use ponto nos centavos, ex.: `10.90` | I couldn't read the price. Use a dot for cents, e.g. `10.90` |
| `DISCOUNT_WITHOUT_PRICE` | Para marcar promoção, informe o preço antes do `*` | To mark a deal, add the price before the `*` |
| `PARENS_WITHOUT_DISCOUNT` | Os parênteses vêm depois do `*`, ex.: `5.90*(promo)` | Parentheses go after the `*`, e.g. `5.90*(deal)` |
| `UNCLOSED_PARENS` | Falta fechar o parêntese | A parenthesis is not closed |
| `ORIGINAL_PRICE_NOT_HIGHER` | O preço original deve ser maior que o preço pago | The original price must be higher than the price paid |
| `INVALID_MEASURE` | Não entendi a medida. Ex.: `1kg`, `500g`, `2l` | I couldn't read the size. E.g. `1kg`, `500g`, `2l` |
| `UNKNOWN_UNIT` | Unidade desconhecida. Use kg, g, l, ml ou un | Unknown unit. Use kg, g, l, ml or un |
| `POSSIBLE_DECIMAL_COMMA` (aviso) | Você quis dizer `10.90`? Do jeito que está, fica R$ 10,00 e 90 kg | Did you mean `10.90`? As typed, it's R$10.00 and 90 kg |

Padrão exibido embaixo: `nome, quantidade, preço, medida` / `name, quantity, price, size`.

---

## 9. Formatação de dados

Toda formatação usa a API `Intl` com o idioma da interface. **Nunca** monte números ou datas concatenando texto.

| Dado | pt-BR | en | Regra |
|---|---|---|---|
| Moeda | `R$ 1.234,56` | `R$1,234.56` | Sempre BRL, sempre 2 casas. `Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' })` |
| Moeda negativa / excedente | `Passou R$ 12,30` | `R$12.30 over` | Nunca mostrar valor negativo; descrever em palavras |
| Percentual | `73%` | `73%` | Inteiro, **arredondado para baixo** (99,6% mostra 99%, para não exibir 100% antes de estourar) |
| Quantidade inteira | `2 un.` | `2 pcs` | Sem casas decimais |
| Quantidade decimal | `1,5 un.` | `1.5 pcs` | Até 3 casas, sem zeros à direita |
| Medida | `1,2 kg` · `500 g` · `1 L` · `750 ml` | `1.2 kg` · `500 g` · `1 L` · `750 ml` | Espaço entre número e unidade; litro com **L** maiúsculo |
| Preço por medida | `R$ 50,00/kg` | `R$50.00/kg` | |
| Data curta | `qua, 17 dez` | `Wed, Dec 17` | Ano só se não for o atual |
| Data longa | `17 de dezembro de 2026` | `December 17, 2026` | |
| Hora | `10:42` | `10:42 AM` | Formato do idioma |
| Duração | `há 35 min` · `há 2 h` | `35 min ago` · `2 h ago` | `Intl.RelativeTimeFormat` |
| Período | `15 – 21 dez` | `Dec 15 – 21` | `Intl.DateTimeFormat.formatRange` |

**Atenção:** a **linha de entrada** sempre usa ponto decimal (RN01), em qualquer idioma. Ao editar um item, `toEntryLine()` gera `10.90`, mesmo com a interface em pt-BR.

---

## 10. Faça / Não faça

| Faça | Não faça |
|---|---|
| Usar verde, âmbar e coral **só** para o estado do orçamento (e coral para erros) | Usar essas cores para decorar ou destacar outras coisas |
| Usar `textMuted` só em texto ≥ 18 pt, placeholders ou decoração | Usar `textMuted` em detalhes de item ou legendas pequenas |
| Ter **no máximo um** botão principal (`primaryStrong`) por tela ou painel | Colocar dois botões principais lado a lado |
| Alinhar valores à direita, com algarismos tabulares | Alinhar preços à esquerda ou usar fonte proporcional em números |
| Manter as ilustrações com aquarela e cores pastel | Misturar ilustrações com contorno preto, sombras duras ou cores saturadas |
| Usar o mascote para dar **feedback** (orçamento, conclusão, estados vazios) | Usar o mascote só para enfeitar telas sem significado |
| Mostrar o mascote **mini** (com disco) abaixo de 64 dp | Usar o mascote com aura em tamanhos pequenos |
| Mostrar o total da compra sempre visível na tela da Lista | Esconder o total atrás de um toque |
| Usar cantos arredondados dos tokens (`radius.*`) | Criar cantos com valores avulsos |
| Usar os tokens de espaçamento (múltiplos de 4) | Usar espaçamentos avulsos como 7 ou 13 |

---

## 11. Iconografia

| Regra | Valor |
|---|---|
| Estilo | Contorno (*outline*), traço de **2 dp**, pontas e junções arredondadas |
| Grade | 24 × 24 dp, com área de toque de 48 dp |
| Tamanhos | 24 dp (padrão), 20 dp (dentro de campos), 18 dp (ao lado de texto) |
| Cor | Herda a cor do texto. Ativo: `primaryStrong`. Inativo: `textSecondary` |
| Preenchido | Não usar; o estado ativo muda só a cor |

**Conjunto necessário**

| Ícone | Uso |
|---|---|
| carrinho | Aba Lista |
| calendário | Aba Histórico |
| gráfico de barras | Aba Dashboard |
| engrenagem | Aba Ajustes |
| lupa | Buscar |
| setas ↑↓ | Filtro e ordem |
| chevron ↓ / ↑ | Abrir/fechar painel superior |
| ⓘ (info) | Popup de informações |
| ? (ajuda) | Ajuda da sintaxe |
| seta → | Enviar linha |
| ✕ | Fechar, cancelar edição |
| ← | Voltar |
| alfinete de mapa | Local |
| carteira | Orçamento |
| pilha de listas | Minhas listas |
| etiqueta | Promoção |
| lápis | Editar |
| lixeira | Excluir |
| desfazer | Desfazer exclusão |
| nuvem / nuvem com seta | Sincronizado / pendente |
| + | Nova lista, novo local |

**Decisão pendente:** desenhar os ícones no Skia ou usar uma biblioteca (ex.: Lucide, que segue exatamente este estilo). Será registrada em ADR junto com a arquitetura.

---

## 12. Movimento

| Token | Duração | Curva | Uso |
|---|---|---|---|
| `motion.instant` | 100 ms | `ease-out` | Toque em botão, troca de cor |
| `motion.quick` | 200 ms | `ease-out` | *Crossfade* do rosto do mascote, aparecer/sumir mensagem de erro |
| `motion.enter` | 280 ms | desaceleração (`0.2, 0, 0, 1`) | Abrir painel superior/inferior, popup, banner |
| `motion.exit` | 200 ms | aceleração (`0.3, 0, 1, 1`) | Fechar painel, popup, banner |
| `motion.list` | 200 ms | `ease-out` | Item entrando (desliza 8 dp + fade), item saindo (colapsa) |

**Tempos de permanência:** *snackbar* de desfazer 5 s; banner de alerta 4 s.

**Regras**
- **Movimento explica, não enfeita:** cada animação mostra de onde algo veio ou para onde foi.
- O **"pulo" do mascote** (escala 1 → 1,06 → 1) acontece só quando o humor muda, nunca em *loop*.
- **Reduzir movimento:** se o sistema pedir menos animação, todas viram *fade* de 100 ms e os confetes não aparecem.

---

## 13. Layout

| Regra | Valor |
|---|---|
| Margem lateral | **16 dp** (`space.lg`) |
| Grade | Coluna única; alinhamento em múltiplos de 4 dp |
| Largura máxima | 600 dp, centralizada (tablets e celulares na horizontal) |
| Áreas seguras | Respeitar barra de status, entalhe e navegação por gestos |
| Teclado | O bloco do total + campo de entrada sobem junto com o teclado; a lista encolhe |
| Rolagem | Só a lista rola; a linha do topo e o bloco do total ficam fixos |

**Fonte grande do sistema**
- O texto acompanha a preferência do sistema até **1,3×**.
- Linhas de item crescem na vertical; nada é cortado com "…", exceto o nome do mercado na linha do topo.
- Acima de 1,15×, a barra do orçamento desce para a segunda linha do bloco do total, ao lado do "Restam…".
- A barra de abas mantém ícones e oculta os rótulos acima de 1,3×.

---

## 14. Acessibilidade na prática

Complementa o RNF09 (contraste AA, rótulos, toque ≥ 48 dp).

**Rótulos para leitor de tela**

| Elemento | pt-BR | en |
|---|---|---|
| Item | "arroz, 2 unidades de 10 reais e 90 centavos, 1 quilo, total 21 reais e 80 centavos" | "rice, 2 at 10 reais 90, 1 kilogram, total 21 reais 80" |
| Item em promoção | "… em promoção, preço original 5 reais e 49" | "… on sale, original price 5 reais 49" |
| Item sem preço | "feijão, 1 unidade, sem preço" | "beans, 1 unit, no price" |
| Bloco do total | "Total 145 reais e 63 centavos. 73% do orçamento de 200 reais. Restam 54 reais e 37" | "Total 145 reais 63. 73% of the 200 reais budget. 54 reais 37 left" |
| Mascote | "Mascote: tudo sob controle. Abre informações da compra" | "Mascot: all under control. Opens shopping info" |
| Bolinha de status | "Compra em andamento" | "Shopping in progress" |
| Ilustrações decorativas | Ocultas do leitor de tela | Hidden from screen readers |

**Regras**
- **A cor nunca é a única pista:**
  - a barra do orçamento tem o percentual em texto;
  - o erro tem ícone + texto;
  - o status tem rótulo;
  - o humor do mascote tem frase.
- **Anúncios automáticos** (*live region*) para mensagens de erro da linha e alertas de orçamento, sem tirar o foco do campo.
- **Ordem de foco:**
  - Lista: linha do topo → itens → bloco do total → campo → botões.
  - Popups e painéis prendem o foco até fechar.
- **Gestos têm alternativa:** deslizar da direita para a esquerda para excluir também existe como ação no menu de acessibilidade do item; arrastar para reordenar tem as ações "mover para cima/baixo".
- Testar com **TalkBack** e com fonte do sistema em 1,3× antes de cada entrega de fase.

---

## 15. Tema escuro

Fora do escopo por enquanto. Os tokens já separam **papel** (`background`, `text`…) de **valor**, então um tema escuro poderá ser adicionado depois trocando só os valores.
