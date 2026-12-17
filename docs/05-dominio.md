# 05 · Modelo de Domínio

Modelo **conceitual**: o que existe no negócio e como as coisas se relacionam, sem amarrar ao banco de dados. A estrutura no Firestore fica em 08-arquitetura (pendente, ver [índice](README.md)).
Nomes em inglês, conforme o [glossário](04-glossario.md).

---

## 1. Visão geral

```mermaid
classDiagram
    direction LR

    class User {
        uid: string
        displayName: string
        preferences: UserPreferences
    }

    class UserPreferences {
        <<value object>>
        language: "pt-BR" | "en" | null
        weekStartsOn: Weekday
    }

    class Purchase {
        id: string
        status: PurchaseStatus
        placeId: string | null
        budgetCents: Cents | null
        budgetAlertLevel: BudgetAlertLevel
        createdAt: DateTime
        startedAt: DateTime | null
        completedAt: DateTime | null
        updatedAt: DateTime
        totalCents() Cents
        savingsCents() Cents
        unpricedCount() int
    }

    class PurchaseItem {
        id: string
        name: string
        normalizedName: string
        quantity: number
        unitPriceCents: Cents | null
        discount: Discount | null
        measure: Measure | null
        position: number
        createdAt: DateTime
        updatedAt: DateTime
        lineTotalCents() Cents | null
        savingsCents() Cents
        toEntryLine() string
    }

    class Discount {
        <<value object>>
        reason: string | null
        originalPriceCents: Cents | null
    }

    class Measure {
        <<value object>>
        amount: number
        unit: MeasureUnit
    }

    class Place {
        id: string
        name: string
        coordinates: Coordinates | null
        address: string | null
        addressStatus: AddressStatus
        createdAt: DateTime
    }

    class Coordinates {
        <<value object>>
        latitude: number
        longitude: number
    }

    class BudgetAlertLevel {
        <<enumeration>>
        none
        warning
        exceeded
    }

    class PurchaseStatus {
        <<enumeration>>
        planned
        inProgress
        completed
    }

    class MeasureUnit {
        <<enumeration>>
        kg
        g
        l
        ml
        un
    }

    class AddressStatus {
        <<enumeration>>
        none
        pending
        resolved
    }

    User "1" *-- "1" UserPreferences
    User "1" --> "0..*" Purchase : owns
    User "1" --> "0..*" Place : owns
    Purchase "1" *-- "0..*" PurchaseItem : contains
    Purchase "0..*" --> "0..1" Place : happened at
    Purchase ..> BudgetAlertLevel
    PurchaseItem *-- "0..1" Discount
    PurchaseItem *-- "0..1" Measure
    Place *-- "0..1" Coordinates

    note for Purchase "totalCents = soma de lineTotalCents\ndos itens com preço"
    note for PurchaseItem "lineTotalCents = quantity × unitPriceCents\nmeasure é só referência: não entra no cálculo"
```

---

## 2. Agregados

Um **agregado** é um grupo de objetos alterado sempre como uma unidade, com uma raiz que garante as regras. Ele também orienta como os dados vão ser guardados e sincronizados.

| Agregado (raiz) | Inclui | Por quê |
|---|---|---|
| `Purchase` | `PurchaseItem`, `Discount`, `Measure` | Totais, orçamento e alertas dependem de todos os itens juntos |
| `Place` | `Coordinates` | Tem vida própria: é reutilizado por várias compras e renomeado sem tocar nelas |
| `User` | `UserPreferences` | Dono de todos os dados; guarda preferências |

`Product` **não é um agregado armazenado**: é uma visão derivada (seção 5).

---

## 3. Entidades e objetos de valor

### 3.1 `Purchase` (Compra)

| Atributo | Tipo | Regra |
|---|---|---|
| `id` | string | Gerado no aparelho (funciona offline) |
| `status` | `PurchaseStatus` | Ver ciclo de vida (seção 4) |
| `placeId` | string \| null | Local da compra. Nulo em compras planejadas ou sem local |
| `budgetCents` | `Cents` \| null | > 0 quando definido (RN11) |
| `budgetAlertLevel` | `BudgetAlertLevel` | Último alerta de orçamento já mostrado: `none` → `warning` (80%) → `exceeded` (100%). Começa em `none`; volta a `none` se o orçamento for alterado (RN11) |
| `createdAt` | DateTime | Quando a compra foi criada |
| `startedAt` | DateTime \| null | **Data da compra**: posiciona a compra no calendário e no dashboard. Editável (RF17) |
| `completedAt` | DateTime \| null | Quando foi finalizada |
| `updatedAt` | DateTime | Última alteração (útil para sincronização) |

**Valores derivados (calculados, não digitados):**
- `totalCents()` = soma de `lineTotalCents()` de todos os itens; itens sem preço contam como zero (RN08, RN09).
- `savingsCents()` = soma de `savingsCents()` dos itens.
- `unpricedCount()` = número de itens sem preço.
- `budgetUsage()` = `totalCents / budgetCents`, quando há orçamento.

### 3.2 `PurchaseItem` (Item)

| Atributo | Tipo | Regra |
|---|---|---|
| `id` | string | Gerado no aparelho |
| `name` | string | Como foi digitado, sem os espaços das pontas (RN02) |
| `normalizedName` | string | Derivado de `name` (RN10). Guardado para permitir busca e agrupamento |
| `quantity` | number | > 0. Padrão `1` (RN03) |
| `unitPriceCents` | `Cents` \| null | ≥ 0. Nulo = sem preço (RN04, RN09) |
| `discount` | `Discount` \| null | Presente quando a linha tem `*` (RN05) |
| `measure` | `Measure` \| null | Tamanho/peso de cada unidade (RN06) |
| `position` | number | Ordem de inserção; base para a reordenação manual (RF11) |
| `createdAt` / `updatedAt` | DateTime | Auditoria e ordenação |

**Derivados:**
- `lineTotalCents()` = `round(quantity × unitPriceCents)` (RN16), ou nulo se não houver preço.
- `savingsCents()` = `round(quantity × (originalPriceCents − unitPriceCents))`, ou 0.
- `toEntryLine()`: reconstrói a linha de texto para edição (RF06).

**Ida e volta da linha:** `parseEntryLine(item.toEntryLine())` deve produzir os mesmos dados do item. Isso será coberto por teste.

### 3.3 `Discount` (objeto de valor)
- `reason`: texto ou nulo.
- `originalPriceCents`: inteiro ou nulo. Quando presente, deve ser > `unitPriceCents` (RN05).
- Só existe se `unitPriceCents` não for nulo.

### 3.4 `Measure` (objeto de valor)
- **Só referência.** A medida **não participa** do total do item nem do total da compra. No mercado, o item pesado já vem com o preço calculado na etiqueta, então o app não refaz essa conta. A medida serve para consultas (preço por kg/L, comparação entre embalagens).
  - Exemplo: `carne bovina, 1, 50, 1kg` → total do item = 1 × R$ 50,00 = **R$ 50,00**. O `1kg` fica registrado e permite saber depois que a carne custou R$ 50,00/kg.
- `amount` > 0, guardado como foi digitado (`500` + `g`, não convertido).
- `unit` ∈ `MeasureUnit`. Padrão `kg`.
- `toBaseUnit()`: converte para kg ou L (`g` ÷ 1000, `ml` ÷ 1000). `un` não converte (RN15).

### 3.5 `Place` (Local)

| Atributo | Tipo | Regra |
|---|---|---|
| `id` | string | Gerado no aparelho |
| `name` | string | Obrigatório. Inicialmente o endereço ou um nome digitado. Editável (RF21) |
| `coordinates` | `Coordinates` \| null | Nulo para compra online, feira sem GPS etc. (RF20) |
| `address` | string \| null | Resolvido a partir das coordenadas (RN13) |
| `addressStatus` | `AddressStatus` | `none` (sem coordenadas), `pending` (aguardando internet), `resolved` |

### 3.6 `User` e `UserPreferences`
- `language`: `pt-BR`, `en`, ou nulo (= seguir o sistema) (RF40).
- `weekStartsOn`: dia da semana; padrão segunda-feira (RF41, RN12).

---

## 4. Ciclo de vida da compra

```mermaid
stateDiagram-v2
    direction LR
    [*] --> planned : criar lista
    [*] --> inProgress : iniciar direto
    planned --> inProgress : iniciar
    inProgress --> completed : finalizar
    completed --> inProgress : reabrir
    planned --> [*] : excluir
    inProgress --> [*] : excluir
    completed --> [*] : excluir
```

| Transição | Pré-condição | Efeito |
|---|---|---|
| criar lista → `planned` | n/a | `createdAt` = agora |
| iniciar → `inProgress` | **Nenhuma outra compra em andamento** (RN14) | `startedAt` = agora; local sugerido ou escolhido (RN13) |
| finalizar → `completed` | n/a | `completedAt` = agora |
| reabrir → `inProgress` | Nenhuma outra compra em andamento | `completedAt` = nulo. Útil se finalizou por engano |
| excluir | Confirmação do usuário (RF18) | Remove a compra e seus itens |

**O que cada estado permite:**

| | `planned` | `inProgress` | `completed` |
|---|---|---|---|
| Adicionar/editar/excluir itens | ✅ | ✅ | ✅ |
| Definir orçamento | ✅ | ✅ | ✅ |
| Alertas de orçamento | ❌ | ✅ | ❌ |
| Editar data e local | ❌ (ainda não tem) | ✅ | ✅ |
| Aparece no calendário | ❌ | ✅ | ✅ |
| Entra no dashboard | ❌ | ❌ | ✅ |

---

## 5. Visões derivadas (não armazenadas)

Calculadas a partir das compras **finalizadas**, agrupando itens pelo `normalizedName`.

### `Product`
- `normalizedName`: chave.
- `displayName`: o `name` mais recente usado.
- `occurrences`: número de compras em que aparece (recorrência, RF28).

### `PriceObservation`
Um registro por item com preço numa compra finalizada:
- `normalizedName`, `unitPriceCents`, `measure`, `placeId`, `date` (`startedAt` da compra), `hadDiscount`.

Base para histórico de preço (RF29), comparação entre locais (RF30), preço por kg/L (RF31) e "minha inflação" (RF36).

> **Para o doc 08 (arquitetura):** calcular essas visões no aparelho a cada abertura do dashboard pode ficar lento com anos de histórico. A arquitetura vai decidir entre calcular sob demanda ou manter resumos pré-calculados.

---

## 6. Invariantes

Regras que **sempre** valem, garantidas pela raiz do agregado:

1. Existe no máximo **uma** `Purchase` com status `inProgress` por usuário (RN14).
2. `startedAt` é nulo se, e somente se, o status é `planned`.
3. `completedAt` não é nulo se, e somente se, o status é `completed`.
4. `PurchaseItem.quantity > 0`.
5. `unitPriceCents ≥ 0` quando definido.
6. `discount` só existe se `unitPriceCents` existir; `originalPriceCents > unitPriceCents` quando presente.
7. `normalizedName = normalize(name)`, sempre atualizado junto com `name`.
8. Todo valor monetário é inteiro em centavos (RN16).
9. `Place.addressStatus = none` se, e somente se, `coordinates` é nulo.
10. `budgetAlertLevel` começa em `none` e só avança (`none` → `warning` → `exceeded`), exceto quando o orçamento é alterado, o que o reinicia para `none`.
11. `totalCents` e `lineTotalCents` são sempre calculados, nunca digitados; `measure` não participa deles.
12. Um `Place` usado por compras **não pode ser excluído**; só renomeado.

---

## 7. Decisões tomadas neste documento

| Decisão | Motivo |
|---|---|
| `startedAt` é a data da compra | Evita um campo de data a mais; uma compra planejada ainda não tem data |
| Só compras **finalizadas** entram no dashboard | Uma compra em andamento ainda está mudando e distorceria as médias |
| Compra finalizada pode ser **reabertada** | Corrige um "finalizar" por engano sem perder dados |
| `Product` é derivado, não cadastrado | O usuário não precisa manter um catálogo; cada item digitado alimenta as estatísticas |
| Local em uso não pode ser excluído | Evita compras "órfãs". Uma opção de mesclar locais pode vir depois |
| `measure` guardada como foi digitada | Preserva o que o usuário escreveu (`500g`), e a conversão é feita só no cálculo |
| IDs gerados no aparelho | Necessário para criar compras e itens offline (RNF01) |
| Alertas de orçamento como enum `BudgetAlertLevel` | Dois booleanos permitiam um estado inválido (estourado sem ter passado pelos 80%); o enum só tem os 3 estados válidos |
| Medida é só referência | O preço da etiqueta já considera o peso; o app não recalcula |
