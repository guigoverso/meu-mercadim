# 09 · Plano de Testes

Como garantir que o app faz o que os [requisitos](02-requisitos.md) dizem: estratégia, ferramentas, casos de teste e critérios de pronto. As ferramentas estão justificadas no [ADR 0009](adr/0009-ferramentas-de-teste.md).

---

## 1. Estratégia

```mermaid
flowchart TB
    E2E["🔺 E2E (Maestro)<br/>poucos fluxos completos no emulador"]
    UI["Interface (React Native Testing Library)<br/>telas e componentes com repositórios em memória"]
    RULES["Regras de segurança (emulador do Firebase)"]
    DOM["🟩 Domínio (Jest + fast-check)<br/>parser, dinheiro, cálculos, regras, estatísticas"]
    E2E --- UI --- RULES --- DOM
```

A maior parte dos testes fica na base: o **domínio** é TypeScript puro (ver [arquitetura §4](08-arquitetura.md#4-camadas)). É lá que estão as regras de negócio, e lá os testes são rápidos e determinísticos.

| Nível | O que cobre | Ferramenta | Quando roda |
|---|---|---|---|
| **Domínio** | RN01–RN16, invariantes, estatísticas | Jest + fast-check | A cada *commit* (CI) |
| **Repositórios** | Conversão documento ↔ entidade; escritas atômicas | Jest + emulador do Firestore | CI |
| **Regras de segurança** | Dono, tipos e valores (RNF07) | `@firebase/rules-unit-testing` + emulador | CI |
| **Interface** | Comportamento das telas (UC01–UC13) | React Native Testing Library, repositórios em memória | CI |
| **E2E** | Fluxos completos no app real | Maestro, emulador Android | Antes de cada entrega de fase |
| **Manual** | Offline real, TalkBack, fonte grande, desempenho | Checklist (§7) | Antes de cada entrega de fase |

**Metas de cobertura**

| Área | Meta |
|---|---|
| `domain/entry-line`, `domain/money` | **100%** de linhas e ramos |
| Restante do `domain/` | ≥ 90% |
| `data/`, `features/` | Sem meta numérica. Fluxos dos UCs cobertos |

---

## 2. Parser da linha (`parseEntryLine`)

Especificação executável das regras RN01–RN07. Cada linha da tabela vira um teste. Notação do resultado: `nome · qtd · preço em centavos · desconto · medida`.

### 2.1 Entradas válidas

| ID | Entrada | Resultado esperado |
|---|---|---|
| PARSE-V01 | `arroz` | arroz · 1 · null · null · null |
| PARSE-V02 | `␣␣arroz␣␣` | arroz · 1 · null · null · null (espaços aparados) |
| PARSE-V03 | `arroz, 2` | arroz · 2 · null · null · null |
| PARSE-V04 | `arroz, , 10.90` | arroz · 1 · 1090 · null · null |
| PARSE-V05 | `arroz, 2, 10.90` | arroz · 2 · 1090 · null · null |
| PARSE-V06 | `arroz, 2, 10.90, 1kg` | … · medida {1, kg} |
| PARSE-V07 | `arroz, 2, 10.90, 1 kg` | … · medida {1, kg} (espaço antes da unidade) |
| PARSE-V08 | `arroz, 2, 10.90, 1KG` | … · medida {1, kg} (unidade sem diferenciar maiúsculas) |
| PARSE-V09 | `leite, 6, 4.99, 1l` | leite · 6 · 499 · null · {1, l} |
| PARSE-V10 | `café, 1, 18.90, 500g` | café · 1 · 1890 · null · {500, g} |
| PARSE-V11 | `creme, 1, 3.50, 200ml` | … · {200, ml} |
| PARSE-V12 | `ovos, 1, 12.00, 12un` | … · 1200 · null · {12, un} |
| PARSE-V13 | `banana, 1, 7.99, 1.2` | … · 799 · null · {1.2, kg} (unidade padrão kg, sem aviso porque o preço tem decimais) |
| PARSE-V14 | `arroz, 1, 10.9` | … · 1090 |
| PARSE-V15 | `arroz, 1, 10` | … · 1000 (sem medida, sem aviso) |
| PARSE-V16 | `brinde, 1, 0` | … · 0 (preço zero é válido) |
| PARSE-V17 | `arroz,2,10.90,1kg` | Igual ao V06 (sem espaços) |
| PARSE-V18 | `arroz, 2, 10.90,` | … · 1090 · null · null (campo final vazio = ausente) |
| PARSE-V19 | `arroz, 1.5` | arroz · 1.5 (quantidade decimal) |
| PARSE-V20 | `arroz, 1, 5.90*` | … · 590 · {reason: null, original: null} |
| PARSE-V21 | `arroz, 1, 5.90*(leve 3 pague 2)` | … · {reason: "leve 3 pague 2", original: null} |
| PARSE-V22 | `arroz, 1, 5.90*(leve 3 pague 2, 7.90)` | … · {reason: "leve 3 pague 2", original: 790} |
| PARSE-V23 | `arroz, 1, 5.90*(7.90)` | … · {reason: null, original: 790} |
| PARSE-V24 | `arroz, 1, 5.90*(, 7.90)` | … · {reason: null, original: 790} |
| PARSE-V25 | `arroz, 1, 5.90*(promo, relâmpago)` | … · {reason: "promo, relâmpago", original: null} (último trecho não é número) |
| PARSE-V26 | `arroz, 1, 5.90*(leve 3, 7.90), 1kg` | Desconto + medida {1, kg} |
| PARSE-V27 | `arroz, 1, 5.90 * (promo)` | Igual a `5.90*(promo)` (espaços em volta de `*` e `(` são ignorados) |
| PARSE-V28 | `pão* integral, 1, 8.50` | nome "pão* integral" |
| PARSE-V29 | `pão (integral), 1, 8.50` | nome "pão (integral)" |
| PARSE-V30 | `Arroz  Tio JOÃO` | nome "Arroz Tio JOÃO"; `normalizedName` "arroz tio joao" |

### 2.2 Aviso `POSSIBLE_DECIMAL_COMMA`

| ID | Entrada | Aviso? | Resultado |
|---|---|---|---|
| PARSE-W01 | `arroz, 1, 10,90` | ⚠️ Sim | 1000 · {90, kg} |
| PARSE-W02 | `arroz, , 10,900` | ⚠️ Sim | 1000 · {900, kg} |
| PARSE-W03 | `carne, 1, 50, 2` | ⚠️ Sim | 5000 · {2, kg} |
| PARSE-W04 | `carne, 1, 50, 2kg` | Não | 5000 · {2, kg} |
| PARSE-W05 | `carne, 1, 50.00, 2` | Não | 5000 · {2, kg} |
| PARSE-W06 | `arroz, , , 5` | Não | null · {5, kg} |

### 2.3 Erros

| ID | Entrada | Código |
|---|---|---|
| PARSE-E01 | `␣␣␣` | `EMPTY_NAME` (a interface nem chama o parser com linha vazia; UC01) |
| PARSE-E02 | `, 2, 3.00` | `EMPTY_NAME` |
| PARSE-E03 | `arroz, 1, 5.90, 1kg, extra` | `TOO_MANY_FIELDS` |
| PARSE-E04 | `arroz, 1, 10.90, 1,5kg` | `TOO_MANY_FIELDS` (vírgula decimal na medida) |
| PARSE-E05 | `arroz, dois` | `INVALID_QUANTITY` |
| PARSE-E06 | `arroz, 0` | `INVALID_QUANTITY` |
| PARSE-E07 | `arroz, -1` | `INVALID_QUANTITY` |
| PARSE-E08 | `arroz, 1e3` | `INVALID_QUANTITY` (só dígitos e ponto) |
| PARSE-E09 | `arroz, 1, abc` | `INVALID_PRICE` |
| PARSE-E10 | `arroz, 1, 5.999` | `INVALID_PRICE` (mais de 2 decimais) |
| PARSE-E11 | `arroz, 1, -5` | `INVALID_PRICE` |
| PARSE-E12 | `arroz, 1, 5.90*promo` | `INVALID_PRICE` (texto após `*` fora de parênteses) |
| PARSE-E13 | `arroz, 1, *` | `DISCOUNT_WITHOUT_PRICE` |
| PARSE-E14 | `arroz, 1, 5.90(promo)` | `PARENS_WITHOUT_DISCOUNT` |
| PARSE-E15 | `arroz, 1, 5.90*(promo` | `UNCLOSED_PARENS` |
| PARSE-E16 | `arroz (integral, 1, 5` | `UNCLOSED_PARENS` (no nome) |
| PARSE-E17 | `arroz, 1, 5.90*(promo, 4.00)` | `ORIGINAL_PRICE_NOT_HIGHER` |
| PARSE-E18 | `arroz, 1, 5.90*(5.90)` | `ORIGINAL_PRICE_NOT_HIGHER` (igual não vale) |
| PARSE-E19 | `arroz, 1, 5.90, abc` | `INVALID_MEASURE` |
| PARSE-E20 | `arroz, 1, 5.90, 1kg*` | `INVALID_MEASURE` |
| PARSE-E21 | `arroz, 1, 5.90, 0kg` | `INVALID_MEASURE` |
| PARSE-E22 | `arroz, 1, 5.90, 1xyz` | `UNKNOWN_UNIT` |

**Ordem dos erros:** quando há mais de um erro, vale o **primeiro na ordem do fluxograma** (UC01.1): parênteses → número de campos → nome → quantidade → preço/desconto → medida.

### 2.4 Propriedades (testes com dados gerados)

Com **fast-check**, o teste gera milhares de itens aleatórios válidos e verifica:

| ID | Propriedade |
|---|---|
| PARSE-P01 | **Ida e volta:** para todo item válido, `parseEntryLine(toEntryLine(item))` devolve os mesmos dados (RF06) |
| PARSE-P02 | O parser **nunca lança exceção**: qualquer texto resulta em sucesso ou em um `ParseError` com código conhecido |
| PARSE-P03 | Todo preço aceito é um **inteiro** de centavos ≥ 0 |
| PARSE-P04 | `normalizedName` é idempotente: `normalize(normalize(x)) = normalize(x)` |

---

## 3. Demais casos do domínio

### 3.1 Dinheiro (RN16)

| ID | Caso | Esperado |
|---|---|---|
| MONEY-01 | `"10.9"` → centavos | 1090 |
| MONEY-02 | `"10.90"` | 1090 |
| MONEY-03 | `"0.05"` | 5 |
| MONEY-04 | `"1234.5"` | 123450 |
| MONEY-05 | `"4.35"` (caso clássico de erro com `parseFloat × 100`) | 435 |
| MONEY-06 | Arredondamento: 1,5 × 333 | 500 (meio centavo para cima) |
| MONEY-07 | Arredondamento: 3 × 333 | 999 |

### 3.2 Cálculos (RN08, RN09)

| ID | Caso | Esperado |
|---|---|---|
| CALC-01 | `leite, 6, 4.99` | total do item 2994 |
| CALC-02 | `carne bovina, 1, 50, 1kg` | total do item 5000 (**a medida não entra**) |
| CALC-03 | Compra com 2994 + 5000 + item sem preço | total 7994; `unpricedCount` 1 |
| CALC-04 | 6 × (549 − 499) com preço original | economia 300 |
| CALC-05 | Desconto sem preço original | economia 0 |
| CALC-06 | Compra vazia | total 0 |

### 3.3 Orçamento e mascote (RN11, UC05)

| ID | Nível atual | Uso | Orçamento alterado? | Novo nível | Alerta mostrado |
|---|---|---|---|---|---|
| BUDGET-01 | none | 50% | não | none | — |
| BUDGET-02 | none | 80% | não | warning | 80% |
| BUDGET-03 | warning | 90% | não | warning | — |
| BUDGET-04 | warning | 100% | não | exceeded | estourado |
| BUDGET-05 | none | 120% | não | exceeded | só estourado |
| BUDGET-06 | exceeded | 70% (item excluído) | não | exceeded | — (o nível não volta) |
| BUDGET-07 | exceeded | 70% | **sim** | none | — |
| BUDGET-08 | none | 85% | não, mas compra **planejada** | none | — (alertas só em andamento) |

| ID | Uso | Humor | Percentual exibido |
|---|---|---|---|
| MOOD-01 | sem orçamento | neutral | — |
| MOOD-02 | 79,9% | happy | 79% |
| MOOD-03 | 80% | alert | 80% |
| MOOD-04 | 99,6% | alert | **99%** (arredonda para baixo) |
| MOOD-05 | 100% | worried | 100% |

### 3.4 Ciclo da compra (RN14, invariantes)

| ID | Caso | Esperado |
|---|---|---|
| STATE-01 | Iniciar compra planejada, sem outra em andamento | inProgress; `startedAt` definido |
| STATE-02 | Iniciar com outra em andamento | Erro `ANOTHER_IN_PROGRESS` |
| STATE-03 | Finalizar compra em andamento | completed; `completedAt` definido |
| STATE-04 | Reabrir finalizada, sem outra em andamento | inProgress; `completedAt` null |
| STATE-05 | Reabrir com outra em andamento | Erro `ANOTHER_IN_PROGRESS` |
| STATE-06 | Finalizar compra planejada | Erro (transição inválida) |
| STATE-07 | Primeiro item sem compra atual | Cria compra planned (UC01) |
| STATE-08 | Propriedade: qualquer sequência de transições válidas mantém as invariantes 1–3 e 10 do domínio | Sempre verdadeiro (fast-check) |

### 3.5 Locais (RN13)

| ID | Caso | Esperado |
|---|---|---|
| PLACE-01 | Distância entre dois pontos conhecidos | Erro < 1% (fórmula de *haversine*) |
| PLACE-02 | Local salvo a 150 m | Sugerido |
| PLACE-03 | Locais a 199 m e 201 m | Só o de 199 m |
| PLACE-04 | Dois locais dentro do raio | O mais próximo |
| PLACE-05 | Local sem coordenadas | Nunca sugerido pelo GPS |

### 3.6 Estatísticas e períodos (RN12, RF25–RF36)

| ID | Caso | Esperado |
|---|---|---|
| STATS-01 | Semana de qua 17/12/2026, início segunda | 15/12 a 21/12 |
| STATS-02 | Mesma data, início domingo | 14/12 a 20/12 |
| STATS-03 | Período anterior da semana | 08/12 a 14/12 (início segunda) |
| STATS-04 | Gasto do período | Soma só das compras **finalizadas** |
| STATS-05 | Produto mais caro | Maior preço unitário e maior total de item, separados |
| STATS-06 | Recorrência | "Arroz" e "arroz " contam como 1 produto em 2 compras |
| STATS-07 | Preço por kg: 500 g a R$ 9,90 | R$ 19,80/kg |
| STATS-08 | Preço por kg com unidade `un` | Não calculado |
| STATS-09 | Compra com data editada para outro mês | Conta no mês novo |

### 3.7 Formatação e idiomas (RNF02)

| ID | Caso | Esperado |
|---|---|---|
| I18N-01 | `formatMoney(123456)` em pt-BR / en | `R$ 1.234,56` / `R$1,234.56` |
| I18N-02 | `formatMeasure({1.2, kg})` em pt-BR / en | `1,2 kg` / `1.2 kg` |
| I18N-03 | `formatMeasure({1, l})` | `1 L` |
| I18N-04 | Os arquivos `pt-BR.json` e `en.json` têm **as mesmas chaves** | Verdadeiro |
| I18N-05 | Toda mensagem de erro do parser (RN07) tem tradução nos 2 idiomas | Verdadeiro |
| I18N-06 | `toEntryLine` com interface em pt-BR | Usa ponto decimal (`10.90`) |

### 3.8 Busca, filtro e ordenação (UC04, RF08–RF10)

Lista base: Feijão 2 × 8,00 · arroz 25,90 em promoção · Açúcar sem preço · banana 6 × 1,00.

| ID | Caso | Esperado |
|---|---|---|
| QUERY-01 | Buscar `arroz` | Só "arroz" |
| QUERY-02 | Buscar `FEIJAO`, `feijão`, `acucar` | Acha "Feijão" e "Açúcar" (ignora maiúsculas e acentos, RN10) |
| QUERY-03 | Termo no meio do nome (`pil` em "café pilão") | Encontra |
| QUERY-04 | Busca em branco / sem resultado | Todos os itens / lista vazia |
| QUERY-05 | Filtro "sem preço" | Só Açúcar |
| QUERY-06 | Filtro "com desconto" | Só arroz |
| QUERY-07 | Busca + filtro | Os dois se combinam |
| QUERY-08 | Ordem "inserção" | Ordem de `position` |
| QUERY-09 | Ordem "nome" | A→Z sem considerar acentos |
| QUERY-10 | Ordem "total" | Maior total primeiro; sem preço no fim |
| QUERY-11 | Ordem "preço" | Maior preço unitário primeiro; sem preço no fim |
| QUERY-12 | Empates | Mantêm a ordem de inserção |
| QUERY-13 | Ordenar | Não altera a lista original |
| QUERY-14 | Filtro ou ordem diferente do padrão | ⇅ fica destacado |

---

## 4. Regras de segurança (RNF07)

No emulador do Firestore:

| ID | Caso | Esperado |
|---|---|---|
| RULES-01 | Dono lê e grava `users/{uid}/purchases` | Permitido |
| RULES-02 | Outro usuário lê compras alheias | Negado |
| RULES-03 | Sem login | Negado |
| RULES-04 | `status: "done"` (valor inválido) | Negado |
| RULES-05 | `budgetCents: 10.5` (não inteiro) | Negado |
| RULES-06 | `budgetAlertLevel: "high"` | Negado |
| RULES-07 | Local com nome vazio | Negado |

---

## 5. Interface (React Native Testing Library)

Telas renderizadas com **repositórios em memória** (sem Firebase), validando o comportamento descrito nos UCs.

| ID | UC | Cenário |
|---|---|---|
| UI-01 | UC01 | Linha válida → item aparece, total atualiza, campo limpo e focado |
| UI-02 | UC01 | Linha inválida → mensagem de erro, texto continua no campo |
| UI-03 | UC01 | Aviso de vírgula → "Corrigir" mantém o texto; "Salvar assim" salva |
| UI-04 | UC02 | Tocar no item → linha no campo; confirmar atualiza no mesmo lugar |
| UI-05 | UC02 | Editar com texto não salvo no campo → pergunta antes de descartar |
| UI-06 | UC03 | Deslizar da direita para a esquerda (ou ação "Excluir") → some; "Desfazer" → volta na mesma posição |
| UI-07 | UC04 | Busca sem acento encontra "Feijão"; total não muda com filtro |
| UI-08 | UC05 | Passar de 80% → banner + mascote atento; passar de 100% → banner + preocupado |
| UI-09 | T02 | Bloco do total: 2ª linha mostra "Restam", "Passou" ou "Sem orçamento · definir" |
| UI-10 | T17 | Tocar no ⓘ ou no mascote abre o popup com os números corretos |
| UI-11 | UC08 | Finalizar com item sem preço → aviso; confirmar → resumo |
| UI-12 | UC13 | Trocar idioma → textos e valores mudam na hora |
| UI-13 | RNF09 | Rótulos de acessibilidade do item e do bloco do total (guia §14) |

---

## 6. E2E (Maestro)

Fluxos completos num emulador Android, com o Firebase apontando para o **emulador local**.

| ID | Fluxo |
|---|---|
| E2E-01 | Primeiro uso → login anônimo → digitar 3 itens (1 inválido, corrigido) → total correto |
| E2E-02 | Iniciar compra → definir orçamento → passar de 80% → finalizar → resumo → ver no histórico |
| E2E-03 | Abrir compra do histórico → editar data → aparece no novo dia do calendário |
| E2E-04 | Reabrir compra finalizada → adicionar item → finalizar de novo |

---

## 7. Checklist manual (antes de cada entrega de fase)

| ID | Verificação |
|---|---|
| MAN-01 | **Modo avião durante a compra:** adicionar, editar e excluir itens; fechar o app; reabrir offline (dados presentes); voltar a internet (sincroniza, ☁↑ → ☁) |
| MAN-02 | **Compra real num mercado** com sinal ruim (teste de campo) |
| MAN-03 | **TalkBack:** percorrer a Lista, adicionar um item e ouvir o total |
| MAN-04 | **Fonte do sistema 1,3×:** nenhuma informação cortada (guia §13) |
| MAN-05 | **Reduzir movimento** ligado: sem confetes, transições em *fade* |
| MAN-06 | **Permissão de localização negada:** iniciar compra escolhendo o local à mão |
| MAN-07 | **Aparelho modesto:** lista de 100 itens rola sem travar; dashboard calcula em < 300 ms (ADR 0004) |
| MAN-08 | Trocar idioma com uma compra aberta |

---

## 8. Integração contínua

A cada *push* e *pull request* (GitHub Actions):
1. `typecheck` (TypeScript)
2. `lint` (ESLint, incluindo a regra de imports do domínio)
3. testes de **domínio** e de **interface** (Jest), com relatório de cobertura
4. testes de **regras** e **repositórios** (emulador do Firebase)

O E2E roda localmente antes das entregas. Num emulador Android no CI ele é lento e instável, então fica como melhoria futura.

---

## 9. Definição de pronto (por história)

Uma história (US) só está pronta quando:
- [ ] Todos os critérios de aceite ([03-historias](03-historias.md)) têm teste (unitário, de interface ou E2E);
- [ ] Os casos deste plano ligados aos seus requisitos passam;
- [ ] CI verde (typecheck, lint, testes);
- [ ] Textos nos 2 idiomas;
- [ ] Rótulos de acessibilidade conferidos;
- [ ] Testada no celular real, online e offline.

---

## 10. Rastreabilidade

| Regra / requisito | Casos |
|---|---|
| RN01–RN07 (sintaxe) | PARSE-V*, PARSE-W*, PARSE-E*, PARSE-P* |
| RN08–RN09 (cálculos) | CALC-* |
| RN10 (identidade do produto) | PARSE-V30, PARSE-P04, STATS-06, QUERY-02, UI-07 |
| RN11 (orçamento) | BUDGET-*, MOOD-*, UI-08 |
| RN12 (períodos) | STATS-01–03 |
| RN13 (local) | PLACE-* |
| RN14 (ciclo da compra) | STATE-*, E2E-02, E2E-04 |
| RN15 (preço por medida) | STATS-07–08 |
| RN16 (centavos) | MONEY-*, PARSE-P03 |
| RF06 (editar pela linha) | PARSE-P01, UI-04 |
| RF08–RF10 (buscar, filtrar, ordenar) | QUERY-*, UI-07 |
| RNF01 (offline) | MAN-01, MAN-02 |
| RNF02 (i18n) | I18N-*, UI-12, MAN-08 |
| RNF07 (segurança) | RULES-* |
| RNF09 (acessibilidade) | UI-13, MAN-03–05 |
