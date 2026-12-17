# 10 · Guia de Código

Convenções para escrever, organizar e versionar o código. Complementa a [arquitetura](08-arquitetura.md) (camadas e pastas) e o [guia de estilos](design/README.md) (visual). Boa parte destas regras é verificada automaticamente por **TypeScript**, **ESLint** e **Prettier**.

---

## 1. Idioma

| O quê | Idioma |
|---|---|
| Código: nomes, tipos, comentários, mensagens de log | **Inglês** (RNF03) |
| Commits, branches, títulos de PR e issues | **Inglês** |
| Textos da interface | Arquivos de tradução (`pt-BR.json`, `en.json`). **Nunca** escritos direto no código |
| Documentação de produto (`docs/`) | Português |

Os termos do domínio seguem o [glossário](04-glossario.md): `Purchase`, `PurchaseItem`, `unitPriceCents`, `budgetAlertLevel`…

---

## 2. Nomes

| Elemento | Padrão | Exemplo |
|---|---|---|
| Arquivos e pastas | `kebab-case` | `entry-line/parse-entry-line.ts` |
| Componentes React (arquivo e nome) | `PascalCase` no nome, `kebab-case` no arquivo | `TotalBlock` em `total-block.tsx` |
| Funções e variáveis | `camelCase`, verbo para funções | `parseEntryLine`, `lineTotalCents` |
| Tipos e interfaces | `PascalCase`, sem prefixo `I` | `Purchase`, `PurchaseRepository` |
| Uniões de string (no lugar de `enum`) | `PascalCase` + literais `camelCase` | `type PurchaseStatus = 'planned' \| 'inProgress' \| 'completed'` |
| Constantes de módulo | `UPPER_SNAKE_CASE` | `PLACE_MATCH_RADIUS_METERS = 200` |
| Hooks | `use` + `PascalCase` | `useCurrentPurchase` |
| Valores em centavos | Sufixo `Cents` | `budgetCents` |
| Valores com unidade | Sufixo com a unidade | `radiusMeters`, `timeoutMs` |
| Booleanos | `is`/`has`/`can` | `isEditing`, `hasPendingWrites` |
| Testes | Mesmo nome do arquivo + `.test.ts(x)` ao lado dele | `parse-entry-line.test.ts` |
| Códigos de erro | `UPPER_SNAKE_CASE`, iguais aos da RN07 | `INVALID_PRICE` |

---

## 3. TypeScript

- `strict: true`, incluindo `noUncheckedIndexedAccess`.
- **Proibido `any`** (lint). Use `unknown` e estreite o tipo.
- Prefira **uniões de string** a `enum` (mais simples e compatíveis com o Firestore).
- **Erros esperados** (linha inválida, transição inválida) são **valores de retorno**, não exceções:
  ```ts
  type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
  ```
  Exceções ficam para falhas inesperadas (bugs, falha de I/O).
- Funções do domínio são **puras**: sem `Date.now()`, `Math.random()` ou I/O dentro delas. A data atual e os IDs entram por parâmetro, o que torna tudo testável.
- `readonly` nos tipos de entidade; atualizações retornam um objeto novo.
- Exporte tipos com `export type`.

---

## 4. Regras por camada

| Camada | Pode importar | Não pode importar |
|---|---|---|
| `domain/` | Só `domain/` | React, React Native, Expo, Firebase, `i18n/`, `ui/` |
| `data/` | `domain/`, Firebase, Expo | `features/`, `ui/` |
| `ui/` | `i18n/`, Skia, React Native | `data/`, `features/` |
| `features/` | Todas acima | Outra `feature` diretamente (compartilhe via `ui/` ou `domain/`) |
| `app/` (rotas) | `features/` | Lógica própria: a rota só monta a tela da feature |

Verificado pela regra `no-restricted-imports` do ESLint (`eslint.config.js`), tanto pelo alias `@/` quanto por caminhos relativos (`../data/…`). A regra entre *features* vale para o alias `@/features/<outra>`.

---

## 5. React e React Native

- Componentes **funcionais** com *hooks*; sem classes.
- **Um componente exportado por arquivo.**
- Props tipadas com `type XxxProps = { … }`.
- Estilos com `StyleSheet.create`, usando **somente tokens** de `ui/tokens.ts` (cores, espaços, raios). Valores avulsos não passam na revisão.
- Textos sempre via `t('chave')`; números, moeda e datas via `i18n/format.ts`.
- Todo elemento tocável tem `accessibilityRole` e `accessibilityLabel` (guia de estilos §14).
- Listas longas com `FlatList`/`FlashList`, nunca `ScrollView` + `map`.
- Escutas do Firestore sempre canceladas no `useEffect` de limpeza (utilitário padrão, ADR 0005).

---

## 6. Chaves de tradução

- Formato: `feature.contexto.elemento`, em inglês e `camelCase`: `list.empty.title`, `entryLine.errors.INVALID_PRICE`.
- Plurais pelo i18next: `list.unpricedCount_one`, `list.unpricedCount_other`.
- Um arquivo por funcionalidade e idioma: `i18n/locales/pt-BR/list.json` ([plano §4.3](11-plano-de-desenvolvimento.md)).
- Os dois idiomas sempre com as mesmas chaves (teste I18N-04).

---

## 7. Comentários e documentação no código

- Comente o **porquê**, não o **o quê**.
- Funções públicas do domínio têm **TSDoc** curto, citando a regra de negócio: `/** Line total in cents (RN08, RN16). */`.
- `TODO` só com referência a uma issue: `// TODO(#42): …`.

---

## 8. Formatação

**Prettier** decide a formatação, sem discussão:
- 2 espaços;
- aspas simples;
- ponto e vírgula;
- largura de 100 colunas;
- vírgula final em listas de várias linhas.

Finais de linha **LF** (definido em `.gitattributes` e `.editorconfig`).

`npm run format` formata o projeto; `npm run format:check` só verifica (roda no CI). A pasta `docs/` fica fora do Prettier (`.prettierignore`). O ESLint usa `eslint-config-prettier`, então não há regras de estilo em conflito com o Prettier.

---

## 9. Git

### Branches
- `main`: sempre estável, com CI verde.
- Trabalho em branches curtas a partir de `main`: `feat/<assunto>`, `fix/<assunto>`, `docs/<assunto>`, `chore/<assunto>`.
  - Ex.: `feat/entry-line-parser`.

### Commits: *Conventional Commits*, em inglês

```
<tipo>(<escopo opcional>): <resumo no imperativo, minúsculo, sem ponto>

<corpo opcional: o porquê>

Refs #<issue>
```

| Tipo | Uso |
|---|---|
| `feat` | Funcionalidade nova |
| `fix` | Correção de bug |
| `test` | Testes |
| `refactor` | Mudança sem alterar comportamento |
| `docs` | Documentação |
| `style` | Formatação |
| `chore` | Configuração, dependências, build |
| `ci` | Integração contínua |

Exemplos:
- `feat(entry-line): parse discount with original price`
- `test(budget): cover alert level reset on budget change`

### Pull requests
- **Um PR por história** (ou parte dela), ligado à issue (`Closes #12`).
- O PR só é integrado com **CI verde** e a **definição de pronto** atendida ([09-plano-de-testes §9](09-plano-de-testes.md#9-definição-de-pronto-por-história)).
- Integração por *squash merge*: um commit limpo por PR em `main`.

### Issues e milestones
- Cada história (US) vira uma **issue**; cada fase do roadmap, um **milestone**.
- Rótulos:
  - tipo: `type:feature`, `type:bug`, `type:chore`, `type:docs`;
  - épico: `epic:list`, `epic:purchase`, `epic:places`, `epic:history`, `epic:dashboard`, `epic:account`.

---

## 10. Segredos

- `google-services.json`, `.env*` e chaves **nunca** entram no repositório (`.gitignore`).
- Versiona-se só um exemplo (`.env.example`) com nomes de variáveis e sem valores.
