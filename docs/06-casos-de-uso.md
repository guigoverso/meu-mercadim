# 06 · Casos de Uso e Fluxogramas

Cada caso de uso (UC) descreve uma interação completa, do gatilho ao resultado, com os caminhos alternativos e de erro. Os UCs ligam as [histórias](03-historias.md) às regras de negócio do [02-requisitos.md](02-requisitos.md) e aos estados do [modelo de domínio](05-dominio.md).

**Legenda dos fluxogramas**

| Forma | Significado |
|---|---|
| `([ ])` arredondado | Início / fim |
| `[ ]` retângulo | Ação do usuário ou do sistema |
| `{ }` losango | Decisão |
| `[[ ]]` retângulo duplo | Outro caso de uso (incluído) |
| `[/ /]` paralelogramo | Mensagem exibida ao usuário |

---

## 1. Visão geral

```mermaid
flowchart LR
    U(("👤 Usuário"))
    GPS(("📍 GPS /<br/>Geocoder"))
    FB(("☁️ Firebase"))

    subgraph APP["Meu Mercadim"]
        direction TB
        UC01(["UC01 Adicionar item"])
        UC02(["UC02 Editar item"])
        UC03(["UC03 Excluir item"])
        UC04(["UC04 Buscar, filtrar e ordenar"])
        UC05(["UC05 Acompanhar orçamento"])
        UC06(["UC06 Planejar compra"])
        UC07(["UC07 Iniciar compra"])
        UC08(["UC08 Finalizar ou reabrir compra"])
        UC09(["UC09 Gerenciar locais"])
        UC10(["UC10 Consultar histórico"])
        UC11(["UC11 Consultar dashboard"])
        UC12(["UC12 Entrar e sair da conta"])
        UC13(["UC13 Alterar preferências"])
        UC14(["UC14 Sincronizar dados"])
        UC15(["UC15 Resolver endereços pendentes"])
        PARSE(["UC01.1 Interpretar linha"])
    end

    U --- UC01 & UC02 & UC03 & UC04 & UC05
    U --- UC06 & UC07 & UC08 & UC09
    U --- UC10 & UC11 & UC12 & UC13

    UC01 -. inclui .-> PARSE
    UC02 -. inclui .-> PARSE
    UC01 -. inclui .-> UC05
    UC07 -. inclui .-> UC09

    UC07 --- GPS
    UC15 --- GPS
    UC12 --- FB
    UC14 --- FB
```

| UC | Nome | Histórias | Fase |
|---|---|---|---|
| UC01 | Adicionar item | US01, US02, US03 | 1 |
| UC01.1 | Interpretar linha | US01, US02, US03 | 1 |
| UC02 | Editar item | US04 | 1 |
| UC03 | Excluir item | US05 | 1 |
| UC04 | Buscar, filtrar e ordenar | US06 | 1 |
| UC05 | Acompanhar orçamento | US07 | 1 |
| UC06 | Planejar compra | US08 | 3 |
| UC07 | Iniciar compra | US09, US11 | 3 |
| UC08 | Finalizar ou reabrir compra | US09 | 3 |
| UC09 | Gerenciar locais | US11, US12 | 3 |
| UC10 | Consultar histórico | US10, US13 | 3 |
| UC11 | Consultar dashboard | US14, US15, US16, US17 | 4 |
| UC12 | Entrar e sair da conta | US18 | 2 |
| UC13 | Alterar preferências | US19, US20 | 1 / 4 |
| UC14 | Sincronizar dados *(sistema)* | US18 | 2 |
| UC15 | Resolver endereços pendentes *(sistema)* | US11 | 3 |

---

## 2. Lista de itens

### UC01 · Adicionar item

- **Ator:** Usuário
- **Pré-condição:** tela da lista aberta.
- **Pós-condição:** item salvo localmente, total recalculado, campo limpo e com foco.

```mermaid
flowchart TD
    A(["Usuário digita a linha e confirma"]) --> B{"Linha vazia?"}
    B -- sim --> Z0(["Nada acontece"])
    B -- não --> C{"Existe compra atual?<br/>(em andamento ou planejada)"}
    C -- não --> D["Criar compra planejada"]
    C -- sim --> E[["UC01.1 Interpretar linha"]]
    D --> E
    E --> F{"Resultado"}
    F -- erro --> G[/"Mostrar motivo + padrão da linha"/]
    G --> H(["Texto permanece no campo, com foco"])
    F -- aviso --> I[/"Pergunta: 'Você quis dizer 10.90?'"/]
    I --> J{"Usuário confirma?"}
    J -- "não, vou corrigir" --> H
    J -- "sim, salvar assim" --> K
    F -- válido --> K["Criar item:<br/>normalizedName, position = último + 1"]
    K --> K1["Calcular total do item:<br/>quantity × unitPriceCents<br/>(medida não entra)"]
    K1 --> L["Salvar localmente<br/>(sincroniza depois — UC14)"]
    L --> M["Recalcular total da compra:<br/>soma dos totais dos itens"]
    M --> N[["UC05 Acompanhar orçamento"]]
    N --> O["Limpar campo e manter foco"]
    O --> P(["Item aparece na lista"])
```

**Regra nova:** se não existir compra atual, o primeiro item cria uma compra **planejada**. O usuário a inicia depois (UC07).

### UC01.1 · Interpretar linha (parser)

Fluxo detalhado das regras RN01–RN07. É a especificação direta da função `parseEntryLine`.

```mermaid
flowchart TD
    S(["Linha de texto"]) --> A["Separar campos por vírgula,<br/>ignorando vírgulas dentro de ( )"]
    A --> A1{"Parêntese<br/>não fechado?"}
    A1 -- sim --> E1[/"UNCLOSED_PARENS"/]
    A1 -- não --> B{"Mais de 4 campos?"}
    B -- sim --> E2[/"TOO_MANY_FIELDS"/]
    B -- não --> C["Aparar espaços de cada campo"]

    C --> N{"Nome vazio?"}
    N -- sim --> E3[/"EMPTY_NAME"/]
    N -- não --> Q{"Quantidade informada?"}
    Q -- não --> Q1["quantity = 1"]
    Q -- sim --> Q2{"Número > 0?"}
    Q2 -- não --> E4[/"INVALID_QUANTITY"/]
    Q2 -- sim --> Q1b["quantity = valor"]

    Q1 --> P{"Preço informado?"}
    Q1b --> P
    P -- não --> P0["unitPriceCents = null"]
    P -- sim --> P1{"Formato:<br/>número? + *? + (…)?"}
    P1 -- "( ) sem *" --> E5[/"PARENS_WITHOUT_DISCOUNT"/]
    P1 -- "* sem número" --> E6[/"DISCOUNT_WITHOUT_PRICE"/]
    P1 -- "número inválido ou<br/>mais de 2 decimais" --> E7[/"INVALID_PRICE"/]
    P1 -- ok --> P2["Converter para centavos por texto<br/>(RN16)"]
    P2 --> D0{"Tem *?"}
    D0 -- não --> P3["discount = null"]
    D0 -- sim --> D1{"Tem ( )?"}
    D1 -- não --> D2["discount = { }"]
    D1 -- sim --> D3["Dividir conteúdo na última vírgula"]
    D3 --> D4{"Último trecho<br/>é número?"}
    D4 -- não --> D5["reason = conteúdo inteiro"]
    D4 -- sim --> D6{"originalPrice ><br/>unitPrice?"}
    D6 -- não --> E8[/"ORIGINAL_PRICE_NOT_HIGHER"/]
    D6 -- sim --> D7["reason = trecho anterior (ou null)<br/>originalPriceCents = valor"]

    P0 --> M{"Medida informada?"}
    P3 --> M
    D2 --> M
    D5 --> M
    D7 --> M
    M -- não --> M0["measure = null"]
    M -- sim --> M1{"Contém * ou não<br/>começa com número > 0?"}
    M1 -- sim --> E9[/"INVALID_MEASURE"/]
    M1 -- não --> M2{"Unidade conhecida<br/>ou ausente?"}
    M2 -- não --> E10[/"UNKNOWN_UNIT"/]
    M2 -- sim --> M3["measure = { amount, unit ?? kg }"]

    M0 --> R0
    M3 --> W{"Medida sem unidade e<br/>preço informado sem decimais?"}
    W -- sim --> R1(["✅ Válido + ⚠️ POSSIBLE_DECIMAL_COMMA"])
    W -- não --> R0(["✅ Válido: ParsedEntry"])
```

**Observação:** como as vírgulas dentro de parênteses não separam campos em nenhum lugar da linha, um nome como `pão (integral)` funciona, mas um nome com parêntese não fechado gera `UNCLOSED_PARENS`.

### UC02 · Editar item

- **Pré-condição:** item existente na lista.
- **Pós-condição:** item atualizado no mesmo lugar; total recalculado.

```mermaid
flowchart TD
    A(["Usuário escolhe 'Editar' no item"]) --> B{"Campo tem texto<br/>não salvo?"}
    B -- sim --> C[/"Pergunta: descartar o texto atual?"/]
    C -- não --> Z0(["Mantém o texto; edição cancelada"])
    C -- sim --> D
    B -- não --> D["Campo recebe item.toEntryLine()<br/>e entra em modo edição"]
    D --> E{"Usuário confirma<br/>ou cancela?"}
    E -- cancela --> F["Limpar campo; sair do modo edição"]
    F --> Z1(["Item inalterado"])
    E -- confirma --> G[["UC01.1 Interpretar linha"]]
    G --> H{"Resultado"}
    H -- erro --> I[/"Mostrar motivo + padrão"/]
    I --> E
    H -- "válido / aviso confirmado" --> J["Atualizar item, mantendo id e position<br/>Recalcular normalizedName"]
    J --> K["Recalcular total do item,<br/>salvar localmente e<br/>recalcular total da compra"]
    K --> L[["UC05 Acompanhar orçamento"]]
    L --> M(["Limpar campo; sair do modo edição"])
```

### UC03 · Excluir item

```mermaid
flowchart TD
    A(["Usuário exclui o item<br/>(deslizar da direita para a esquerda<br/>ou ação de acessibilidade)"]) --> B["Remover da lista e recalcular total"]
    B --> C[/"Snackbar: 'Item removido · Desfazer' (5 s)"/]
    C --> D{"Tocou em Desfazer?"}
    D -- sim --> E["Restaurar item na mesma position"]
    E --> F["Recalcular total"]
    F --> Z0(["Item de volta"])
    D -- "não (tempo esgotou)" --> G["Excluir definitivamente<br/>e salvar localmente"]
    G --> Z1(["Item removido"])
```

### UC04 · Buscar, filtrar e ordenar

```mermaid
flowchart TD
    A(["Usuário digita na busca,<br/>escolhe filtro ou ordenação"]) --> B["Normalizar termo de busca (RN10)"]
    B --> C["Aplicar busca: normalizedName contém o termo"]
    C --> D["Aplicar filtro: todos · sem preço · com desconto"]
    D --> E["Aplicar ordenação: inserção · nome · preço · total"]
    E --> F{"Sobrou algum item?"}
    F -- não --> G[/"Estado vazio: 'Nenhum item encontrado'"/]
    F -- sim --> H(["Lista exibida"])
    G --> H
```

Buscar, filtrar e ordenar só muda **a exibição**. O total da compra continua considerando todos os itens.

### UC05 · Acompanhar orçamento

Executado sempre que o total muda (UC01, UC02, UC03) ou quando o orçamento é definido ou alterado.
`budgetAlertLevel` guarda o último alerta já mostrado: `none` → `warning` → `exceeded`.

```mermaid
flowchart TD
    A(["Total ou orçamento mudou"]) --> B{"Compra tem orçamento?"}
    B -- não --> Z0(["Sem barra; mascote neutro"])
    B -- sim --> R{"O orçamento foi<br/>alterado agora?"}
    R -- sim --> R1["budgetAlertLevel = none"]
    R -- não --> C
    R1 --> C["usage = total ÷ orçamento<br/>Atualizar barra e valor restante"]
    C --> D{"Status = em andamento?"}
    D -- não --> K
    D -- sim --> E{"usage ≥ 100% e<br/>nível ≠ exceeded?"}
    E -- sim --> F[/"Alerta: orçamento estourado"/]
    F --> G["budgetAlertLevel = exceeded"]
    E -- não --> H{"usage ≥ 80% e<br/>nível = none?"}
    H -- sim --> I[/"Alerta: 80% do orçamento"/]
    I --> J["budgetAlertLevel = warning"]
    H -- não --> K
    G --> K["Mascote pelo usage atual:<br/>feliz abaixo de 80% · atento de 80% a 99% · preocupado a partir de 100%"]
    J --> K
    K --> Z2(["Fim"])
```

Se o total pular direto de menos de 80% para mais de 100%, só o alerta de estourado aparece.
O humor do mascote segue o uso **atual**; o nível de alerta só controla se o aviso já foi mostrado.

---

## 3. Ciclo da compra

### UC06 · Planejar compra

```mermaid
flowchart TD
    A(["Usuário toca em 'Nova lista'"]) --> B{"Já existe compra planejada<br/>ou em andamento?"}
    B -- sim --> C[/"Pergunta: abrir a lista atual ou criar outra?"/]
    C -- abrir atual --> Z0(["Lista atual aberta"])
    C -- criar outra --> D
    B -- não --> D["Criar compra: status = planned"]
    D --> E[["UC01 Adicionar item<br/>(repetido)"]]
    E --> Z1(["Lista planejada salva;<br/>pode ser iniciada depois (UC07)"])
```

### UC07 · Iniciar compra

- **Atores:** Usuário, GPS/Geocoder
- **Pós-condição:** compra `inProgress` com `startedAt` e, se possível, um local.

```mermaid
flowchart TD
    A(["Usuário toca em 'Iniciar compra'"]) --> B{"Já existe compra<br/>em andamento?"}
    B -- sim --> C[/"Aviso: já existe uma compra em andamento"/]
    C --> Z0(["Oferece abrir a compra em andamento"])
    B -- não --> D{"Origem"}
    D -- "lista planejada" --> E["Usar a compra planejada"]
    D -- "do zero" --> F["Criar nova compra"]
    E --> G["status = inProgress<br/>startedAt = agora"]
    F --> G

    G --> H{"Permissão de<br/>localização?"}
    H -- "nunca pedida" --> H1[/"Explicar por que o app usa a localização"/]
    H1 --> H2{"Usuário concede?"}
    H2 -- não --> MAN
    H2 -- sim --> I
    H -- negada --> MAN
    H -- concedida --> I["Ler GPS (com tempo limite)"]
    I --> I1{"Conseguiu posição?"}
    I1 -- não --> MAN
    I1 -- sim --> J{"Local salvo<br/>a até 200 m?"}
    J -- sim --> K[/"Sugerir: 'Você está em Mercado X?'"/]
    K --> K1{"Confirma?"}
    K1 -- sim --> SET
    K1 -- "não, trocar" --> MAN
    J -- não --> L{"Tem internet?"}
    L -- sim --> L1["Obter endereço pelas coordenadas<br/>addressStatus = resolved"]
    L -- não --> L2["Nome provisório: 'Novo local'<br/>addressStatus = pending"]
    L1 --> L3[/"Propor novo local com nome editável"/]
    L2 --> L3
    L3 --> L4["Criar Place"]
    L4 --> SET

    MAN[["UC09 Escolher local manualmente"]] --> SET
    SET["placeId = local escolhido (ou nulo se pulou)"] --> O[/"Pergunta opcional: definir orçamento?"/]
    O --> P[["UC05 Acompanhar orçamento"]]
    P --> Z1(["Compra em andamento:<br/>tela da lista com campo focado"])
```

O caminho manual (UC09) permite escolher um local salvo, criar um local sem coordenadas (ex.: online, feira) ou pular.

### UC08 · Finalizar ou reabrir compra

```mermaid
flowchart TD
    subgraph FIN["Finalizar"]
        A(["Usuário toca em 'Finalizar compra'"]) --> B{"Há itens sem preço?"}
        B -- sim --> C[/"Aviso: 'N itens sem preço não entram no total'"/]
        C --> C1{"Continuar?"}
        C1 -- não --> Z0(["Volta para a lista"])
        C1 -- sim --> D
        B -- não --> D["status = completed<br/>completedAt = agora"]
        D --> E[/"Resumo: total, economia, orçamento, local"/]
        E --> Z1(["Compra vai para o histórico e o dashboard"])
    end

    subgraph REA["Reabrir"]
        R(["Usuário abre compra finalizada<br/>e toca em 'Reabrir'"]) --> R1{"Já existe compra<br/>em andamento?"}
        R1 -- sim --> R2[/"Aviso: finalize a outra compra antes"/]
        R2 --> Z2(["Nada muda"])
        R1 -- não --> R3["status = inProgress<br/>completedAt = null"]
        R3 --> Z3(["Compra aberta para edição;<br/>sai do dashboard até ser finalizada"])
    end
```

---

## 4. Locais

### UC09 · Gerenciar locais

```mermaid
flowchart TD
    A(["Usuário abre a escolha ou<br/>o gerenciamento de locais"]) --> B{"Ação"}

    B -- escolher salvo --> C["Listar locais<br/>(mais próximos primeiro, se houver GPS)"]
    C --> C1(["Local escolhido para a compra"])

    B -- criar novo --> D[/"Formulário: nome (obrigatório)"/]
    D --> D1{"Usar posição atual?"}
    D1 -- sim --> D2["Salvar coordenadas<br/>(endereço agora ou pending)"]
    D1 -- não --> D3["Sem coordenadas<br/>addressStatus = none"]
    D2 --> D4(["Local criado"])
    D3 --> D4

    B -- renomear --> E["Editar nome"]
    E --> E1(["Todas as compras desse local<br/>mostram o novo nome"])

    B -- "trocar local da compra" --> F["Escolher outro local para esta compra"]
    F --> F1(["Só esta compra muda"])

    B -- pular --> P(["Compra fica sem local"])

    B -- excluir --> G{"Local usado por<br/>alguma compra?"}
    G -- sim --> G1[/"Aviso: local em uso; só é possível renomear"/]
    G1 --> G2(["Nada muda"])
    G -- não --> G3[/"Confirmar exclusão"/]
    G3 --> G4(["Local excluído"])
```

---

## 5. Histórico e dashboard

### UC10 · Consultar histórico

```mermaid
flowchart TD
    A(["Usuário abre o calendário"]) --> B["Mostrar mês atual<br/>(semana começa em weekStartsOn)"]
    B --> C["Marcar dias com compras<br/>em andamento ou finalizadas"]
    C --> D{"Usuário"}
    D -- troca de mês --> B
    D -- toca num dia --> E{"Compras no dia"}
    E -- nenhuma --> E0[/"'Nenhuma compra neste dia'"/]
    E0 --> D
    E -- "uma ou mais" --> F[/"Lista: local, hora, total"/]
    F --> G["Usuário abre uma compra"]
    G --> H{"Ação na compra"}
    H -- ver/editar itens --> H1[["UC01 a UC04"]]
    H -- editar data --> H2["Alterar startedAt"]
    H2 --> H3(["Compra muda de dia no calendário"])
    H -- trocar local --> H4[["UC09 Gerenciar locais"]]
    H -- reabrir --> H5[["UC08 Reabrir"]]
    H -- excluir --> H6[/"Confirmar: excluir compra e itens?"/]
    H6 -- sim --> H7(["Compra excluída"])
    H6 -- não --> G
```

### UC11 · Consultar dashboard

```mermaid
flowchart TD
    A(["Usuário abre o dashboard"]) --> B["Período padrão: semana atual<br/>(weekStartsOn)"]
    B --> C["Buscar compras finalizadas do período<br/>e do período anterior"]
    C --> D{"Há compras no período?"}
    D -- não --> E[/"Estado vazio com ilustração"/]
    D -- sim --> F["Calcular: gasto + variação, mais caro,<br/>mais recorrentes, extras"]
    F --> G(["Cards exibidos"])
    E --> H
    G --> H{"Usuário"}
    H -- troca período --> I["dia · semana · mês · personalizado"]
    I --> C
    H -- toca num produto --> J["Agrupar PriceObservation<br/>pelo normalizedName"]
    J --> K(["Detalhe do produto: histórico de preço,<br/>preço por local, preço por kg/L"])
```

---

## 6. Conta, preferências e sistema

### UC12 · Entrar e sair da conta

```mermaid
flowchart TD
    A(["App aberto"]) --> B{"Sessão ativa?"}
    B -- sim --> Z0(["Tela inicial (dados do cache local)"])
    B -- não --> C[/"Tela de boas-vindas: 'Entrar com Google'"/]
    C --> D{"Tem internet?"}
    D -- não --> D1[/"Aviso: o primeiro acesso precisa de internet"/]
    D1 --> C
    D -- sim --> E["Fluxo de login do Google"]
    E --> F{"Resultado"}
    F -- "cancelado / erro" --> F1[/"Mensagem de erro"/]
    F1 --> C
    F -- sucesso --> G["Ativar cache offline e<br/>baixar dados do usuário"]
    G --> Z0

    S(["Usuário toca em 'Sair'"]) --> S1{"Há alterações<br/>não sincronizadas?"}
    S1 -- sim --> S2[/"Aviso: alterações offline serão perdidas"/]
    S2 --> S3{"Sair mesmo assim?"}
    S3 -- não --> Z1(["Continua logado"])
    S3 -- sim --> S4
    S1 -- não --> S4["Encerrar sessão e<br/>apagar dados locais"]
    S4 --> C
```

### UC13 · Alterar preferências

```mermaid
flowchart TD
    A(["Usuário abre Configurações"]) --> B{"Preferência"}
    B -- idioma --> C["Sistema · Português · English"]
    C --> C1["Salvar language"]
    C1 --> C2(["Textos, datas e moeda mudam na hora"])
    B -- início da semana --> D["Escolher dia (padrão: segunda)"]
    D --> D1["Salvar weekStartsOn"]
    D1 --> D2(["Calendário e dashboard recalculados"])
```

### UC14 · Sincronizar dados *(sistema)*

```mermaid
flowchart TD
    A(["Qualquer alteração (item, compra, local)"]) --> B["Gravar no armazenamento local<br/>(a interface atualiza na hora)"]
    B --> C{"Tem internet?"}
    C -- sim --> D["Enviar ao Firestore"]
    C -- não --> E["Manter na fila de pendências"]
    E --> F(["Conexão volta"])
    F --> D
    D --> G{"Conflito? (mesmo registro<br/>alterado em 2 aparelhos)"}
    G -- não --> Z0(["Sincronizado"])
    G -- sim --> H["Última escrita vence (por documento)"]
    H --> Z0
```

A política de conflito ("última escrita vence") é o padrão do Firestore e é suficiente para um único usuário. A confirmação fica para o documento de arquitetura.

### UC15 · Resolver endereços pendentes *(sistema)*

```mermaid
flowchart TD
    A(["App abre ou conexão volta"]) --> B{"Há locais com<br/>addressStatus = pending?"}
    B -- não --> Z0(["Nada a fazer"])
    B -- sim --> C["Para cada local: obter endereço<br/>pelas coordenadas"]
    C --> D{"Sucesso?"}
    D -- não --> D1(["Continua pending;<br/>tenta na próxima vez"])
    D -- sim --> E["address = resultado<br/>addressStatus = resolved"]
    E --> F{"Nome ainda é o<br/>provisório 'Novo local'?"}
    F -- sim --> G["name = endereço"]
    F -- não --> H["Mantém o nome dado pelo usuário"]
    G --> Z1(["Local atualizado"])
    H --> Z1
```

---

## 7. Decisões tomadas neste documento

| Decisão | Onde |
|---|---|
| Se não existir compra atual, o primeiro item cria uma compra **planejada** | UC01 |
| Linha vazia confirmada não faz nada (nem mostra erro) | UC01 |
| Ao editar com texto não salvo no campo, o app pergunta antes de descartar | UC02 |
| Excluir item tem 5 s para desfazer | UC03 |
| Busca, filtro e ordenação não afetam o total | UC04 |
| Mascote com 3 humores: feliz (< 80%), atento (80–99%), preocupado (≥ 100%) | UC05 |
| Finalizar com itens sem preço mostra um aviso, mas não impede | UC08 |
| Sem local próximo e sem internet: nome provisório "Novo local", resolvido depois (UC15) | UC07, UC15 |
| Uma compra pode ficar sem local (opção "pular") | UC07, UC09 |
| O primeiro login precisa de internet; depois o app abre offline | UC12 |
| Sair da conta apaga os dados locais, com aviso se houver pendências | UC12 |
| Conflitos de sincronização: última escrita vence (a confirmar no documento de arquitetura) | UC14 |
