# 11 · Plano de Desenvolvimento

Ordem de execução das issues: o que depende de quê, o que pode correr em paralelo (em *worktrees* do Git) e os cuidados para evitar conflitos. As dependências também estão registradas nas próprias issues do GitHub, no campo *blocked by*.

---

## 1. Grafo de dependências

```mermaid
flowchart LR
    subgraph F1["Fase 1 · MVP"]
        I1["#1 Scaffold"]
        I2["#2 Lint"] --> I3["#3 CI"]
        I4["#4 Firebase ⚠"]
        I5["#5 i18n"]
        I6["#6 Tokens/UI"] --> I7["#7 Mascote"]
        I8["#8 Parser"]
        I9["#9 Domínio compra"]
        I10["#10 US01 Adicionar"]
        I11["#11 US02"]
        I12["#12 US03"]
        I13["#13 US04 Editar"]
        I14["#14 US05 Excluir"]
        I15["#15 US06 Buscar"]
        I16["#16 US07 Orçamento"]
        I17["#17 US19 Idioma"]
        I1 --> I2 & I4 & I5 & I6 & I8 & I9
        I4 & I5 & I6 & I8 & I9 --> I10
        I10 --> I11 & I12 & I14 & I15 & I16
        I7 --> I16
        I14 --> I13
        I5 --> I17
    end

    subgraph F2["Fase 2"]
        I18["#18 Login Google"]
    end
    I4 --> I18

    subgraph F3["Fase 3"]
        I32["#32 Domínio locais"]
        I20["#20 US09 Iniciar/finalizar"]
        I19["#19 US08 Planejar"]
        I22["#22 US11 GPS"]
        I23["#23 US12 Locais"]
        I24["#24 US13 Calendário"]
        I21["#21 US10 Editar data"]
        I20 --> I19 & I22 & I24
        I32 --> I22
        I24 --> I21
    end
    I1 --> I32
    I10 --> I20
    I4 --> I23

    subgraph F4["Fase 4"]
        I33["#33 Domínio estatísticas"]
        I25["#25 US14 Gastos"]
        I26["#26 US15"]
        I27["#27 US16 Preços"]
        I28["#28 US20 Semana"]
        I33 --> I25 & I28
        I25 --> I26 & I27
    end
    I9 --> I33
    I20 --> I25

    subgraph F5["Fase 5"]
        I29["#29 US17 Extras"]
        I30["#30 Arrastar"]
        I31["#31 Release"]
        I25 --> I29
    end
    I10 & I13 & I14 --> I30
    I29 & I30 & I26 & I27 & I28 & I18 & I19 & I21 & I22 & I23 --> I31
```

**Caminho crítico** (define o prazo mínimo):

`#1 → #8/#9 → #10 → #20 → #24 → #25 → #27 → #31`

Acelerar o projeto é encurtar essa cadeia. As demais issues correm em paralelo a ela.

---

## 2. Ondas da Fase 1

| Onda | Issues | Modo | Por quê |
|---|---|---|---|
| **0** | #1 Scaffold (+ tipos do domínio, `money.ts`, todas as dependências previstas) | **Sozinha** | Bloqueia tudo; define o contrato do domínio e o `package.json` |
| **1** | #2→#3 · #8 · #9 · #5 · #6→#7 · #4 · #32 · #33 | **Paralelo** | Pastas diferentes; #8, #9, #32 e #33 são domínio puro, sem celular |
| **2** | #10 US01 (+ #11 e #12 na mesma branch) | **Sozinha** | Cria a estrutura da tela da Lista (componentes que as outras histórias usam) |
| **3** | #14 · #15 · #16 · #17 | **Paralelo** | Cada uma mexe num componente diferente: linha do item, linha do topo, bloco do total, Ajustes |
| **4** | #13 US04 | Depois da #14 | Ambas mexem na linha do item e no campo de entrada |

**Adiantáveis a qualquer momento após as dependências:**
- **#18 Login Google (Fase 2):** precisa só do #4. Pasta `auth/` isolada.
- **#32 Domínio de locais e #33 Domínio de estatísticas:** TypeScript puro, sem tela. Ótimos para preencher uma worktree livre.

---

## 3. Fases seguintes

| Issue | Depende de | Paralela com |
|---|---|---|
| #20 US09 Iniciar/finalizar | #10 | #23 |
| #19 US08 Planejar | #20 (painel T16) | #22, #24 |
| #22 US11 GPS | #20, #32 | #19, #23, #24 |
| #23 US12 Locais | #4 | #20, #22, #24 |
| #24 US13 Calendário | #20 | #19, #22, #23 |
| #21 US10 Editar data | #24 (tela T10) | n/a |
| #25 US14 Gastos | #20, #33 | #28 |
| #28 US20 Início da semana | #33 | #25 |
| #26 US15, #27 US16 | #25 | Entre si (#27 decide a biblioteca de gráficos) |
| #29 US17 Extras | #25 | #30 |
| #30 Arrastar itens | #10, #13, #14 | #29 |
| #31 Release | Todas | **Última** |

---

## 4. Regras para worktrees

### 4.1 Quando usar
- **Uma worktree por issue**, numa branch `feat/<assunto>` criada a partir de `main` atualizado (guia de código §9).
- **No máximo 3 frentes simultâneas**, idealmente **1 de interface + 2 de domínio ou infraestrutura**. Cada frente vira um PR para revisar.

### 4.2 Limites práticos
| Limite | Consequência | Como lidar |
|---|---|---|
| Todas as worktrees geram **o mesmo pacote Android** | Só um *development build* instalado no celular por vez | Worktrees de domínio, CI e testes não precisam do celular (Jest). As de interface são testadas no aparelho **uma de cada vez** |
| Metro usa a porta 8081 | Dois servidores colidem | Segunda worktree: `npx expo start --port 8082` |
| Cada worktree tem seu `node_modules` | `npm install` repetido, vários GB | Limitar o número de worktrees; apagar ao integrar o PR |

### 4.3 Arquivos compartilhados (fontes de conflito)
| Arquivo | Estratégia |
|---|---|
| `package.json` e o lockfile | **Instalar no #1 todas as dependências já previstas** (Skia, Reanimated, Firebase, i18next, Zustand, Lucide, SVG, Jest, fast-check…). Dependência nova depois: PR próprio e rápido |
| Arquivos de tradução | **Um arquivo por funcionalidade**: `i18n/locales/pt-BR/list.json`, `…/settings.json`. Nunca um JSON único |
| `app.config.ts` | Só #4 (Firebase) e #7 (Skia) adicionam plugins. Integrar um antes de começar o outro, ou fazer *rebase* |
| Tipos do domínio (`Purchase`, `PurchaseItem`, `Cents`) e `money.ts` | Criados no **#1** como contrato. #8 e #9 importam, não recriam |
| Tela da Lista (T02) | Estrutura criada no #10; histórias seguintes mexem em **componentes separados** |

### 4.4 Ordem de integração
1. Integre primeiro o que **outros esperam** (seguindo o grafo).
2. Antes de abrir o PR, faça *rebase* em `main`.
3. Após cada integração, as worktrees abertas fazem *rebase* para receber as mudanças.

---

## 5. Bloqueios externos (dependem do autor)

| Bloqueio | Issue | Ação |
|---|---|---|
| Projeto no Firebase, login anônimo e Firestore ativados, `google-services.json` | #4 | Criar no console do Firebase **antes da onda 1** |
| Impressão digital SHA-1 do app registrada no Firebase | #18 | Na Fase 2 |
| Celular Android para testes reais | #7, MAN-* | Já na onda 1 (validação do ADR 0001) |
