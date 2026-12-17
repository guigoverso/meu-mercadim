# 04 · Glossário

Linguagem comum do projeto. A coluna **Código** traz o nome usado no código (em inglês). Use sempre esses nomes em identificadores, tipos e coleções.

## Domínio

| Termo (pt) | Código (en) | Definição |
|---|---|---|
| Compra | `Purchase` | Uma ida às compras: itens, data/hora, local, orçamento e estado |
| Estado da compra | `PurchaseStatus` | `planned` (planejada), `inProgress` (em andamento), `completed` (finalizada) |
| Compra planejada | `planned` | Lista montada antes de ir ao mercado; ainda não iniciada |
| Compra em andamento | `inProgress` | Compra iniciada e não finalizada. Só pode existir uma |
| Compra finalizada | `completed` | Compra encerrada; aparece no histórico e no dashboard |
| Data da compra | `startedAt` | Momento em que a compra foi iniciada; posiciona a compra no calendário e no dashboard. Editável |
| Reabrir compra | `reopen` | Volta uma compra finalizada para em andamento |
| Item | `PurchaseItem` | Uma linha da lista de uma compra |
| Linha de entrada | `entryLine` | O texto digitado no campo único que gera ou edita um item |
| Interpretador da linha | `EntryLineParser` / `parseEntryLine` | Componente que valida a linha e a converte em dados do item |
| Erro de interpretação | `ParseError` | Resultado de uma linha inválida, com código (ex.: `INVALID_PRICE`) |
| Nome | `name` | Nome do item como foi digitado |
| Nome normalizado | `normalizedName` | Nome em minúsculas, sem acentos e espaços extras. Define a identidade do produto |
| Produto | `Product` | Conceito agregado: todos os itens com o mesmo nome normalizado |
| Quantidade | `quantity` | Número de unidades (embalagens) |
| Centavos | `Cents` | Tipo de todo valor monetário: inteiro em centavos (`1090` = R$ 10,90). Campos monetários terminam em `Cents` |
| Preço unitário | `unitPriceCents` | Preço pago por unidade; já com desconto, se houver |
| Item sem preço | `unpriced` | Item ainda sem preço; não entra no total |
| Desconto | `discount` | Indica que o item estava em promoção (marcado com `*`) |
| Motivo do desconto | `discount.reason` | Texto livre nos parênteses (ex.: "leve 3 pague 2") |
| Preço original | `discount.originalPriceCents` | Preço sem desconto, informado nos parênteses |
| Medida | `measure` | Tamanho/peso de cada unidade: `amount` + `unit`. Só referência; não entra nos totais |
| Unidade de medida | `MeasureUnit` | `kg`, `g`, `l`, `ml`, `un` |
| Total do item | `lineTotalCents` | quantidade × preço unitário |
| Total da compra | `totalCents` (em `Purchase`) | Soma dos totais de todos os itens; sem preço conta como zero |
| Economia | `savingsCents` | quantidade × (preço original − preço unitário) |
| Preço por medida | `pricePerBaseUnitCents` | Preço por kg ou por L |
| Orçamento | `budgetCents` | Limite de gasto opcional de uma compra |
| Alerta de orçamento | `budgetAlert` | Aviso ao atingir 80% (`warning`) e 100% (`exceeded`) |
| Nível de alerta | `BudgetAlertLevel` / `budgetAlertLevel` | Último alerta já mostrado na compra: `none`, `warning`, `exceeded` |
| Local | `Place` | Onde a compra foi feita: mercado, feira, loja online. Pode ter coordenadas |
| Situação do endereço | `AddressStatus` | `none` (sem coordenadas), `pending` (aguardando internet), `resolved` |
| Coordenadas | `coordinates` | Latitude e longitude |
| Raio de sugestão | `placeMatchRadius` | Distância máxima para sugerir um local salvo (200 m) |

## Dashboard

| Termo (pt) | Código (en) | Definição |
|---|---|---|
| Início da semana | `weekStartsOn` | Preferência do usuário; padrão segunda-feira |
| Observação de preço | `PriceObservation` | Registro derivado de um item com preço numa compra finalizada; base das comparações |
| Período | `Period` | Intervalo analisado: `day`, `week`, `month`, `custom` |
| Período anterior | `previousPeriod` | Intervalo de mesmo tamanho imediatamente antes |
| Gasto do período | `periodSpending` | Soma dos totais das compras finalizadas no período |
| Produto mais caro | `mostExpensiveProduct` | Maior preço unitário ou maior total de item no período |
| Produtos recorrentes | `frequentProducts` | Produtos que aparecem em mais compras no período |
| Ticket médio | `averagePurchaseTotal` | Gasto do período ÷ número de compras |
| Histórico de preço | `priceHistory` | Série de preços de um produto ao longo do tempo |
| Aderência ao orçamento | `budgetAdherence` | Proporção de compras que ficaram dentro do orçamento |
| Minha inflação | `personalInflation` | Variação média de preço dos produtos recorrentes |

## Processo e documentação

| Termo | Definição |
|---|---|
| RF | Requisito Funcional |
| RNF | Requisito Não Funcional |
| RN | Regra de Negócio (não confundir com React Native, que nesta documentação nunca é abreviado) |
| US | História de usuário (*User Story*) |
| ADR | *Architecture Decision Record*: registro curto de uma decisão técnica |
| MVP | Produto mínimo viável (Fase 1) |
| Agregado | Grupo de objetos alterado como uma unidade, com uma raiz que garante as regras (ex.: `Purchase` + itens) |
| Objeto de valor | Objeto definido só pelos seus valores, sem identidade própria (ex.: `Measure`, `Discount`) |
| Invariante | Regra que sempre deve valer no modelo |
| Offline-first | O app funciona sem internet por padrão e sincroniza quando possível |
