# 07 · Mapa de Telas e Navegação

Define **quais telas existem**, **como se navega entre elas** e **o que cada uma contém**. Os wireframes são de baixa fidelidade: mostram a estrutura, não o visual. O visual (cores, tipografia, ilustrações) é o próximo passo, o design.

Os códigos `UCxx` remetem aos [casos de uso](06-casos-de-uso.md).

---

## 1. Inventário de telas

| ID | Tela | Tipo | Casos de uso | Fase |
|---|---|---|---|---|
| T01 | Boas-vindas / Login | Tela cheia | UC12 | 2 |
| T02 | **Lista** (compra atual) | Aba | UC01–UC05, UC08 | 1 |
| T03 | Minhas listas | Painel inferior | UC06 | 3 |
| T04 | Iniciar compra | Painel inferior | UC07 | 3 |
| T05 | Escolher local | Modal | UC09 | 3 |
| T06 | Orçamento | Painel inferior | UC05 | 1 |
| T07 | Ajuda da sintaxe | Painel inferior | UC01 | 1 |
| T08 | Resumo da compra | Modal | UC08 | 3 |
| T09 | **Histórico** (calendário) | Aba | UC10 | 3 |
| T10 | Detalhe da compra | Tela empilhada | UC01–UC04, UC08, UC09, UC10 | 3 |
| T11 | **Dashboard** | Aba | UC11 | 4 |
| T12 | Detalhe do produto | Tela empilhada | UC11 | 4 |
| T13 | **Ajustes** | Aba | UC12, UC13 | 1 |
| T14 | Locais | Tela empilhada | UC09 | 3 |
| T15 | Editar local | Painel inferior | UC09 | 3 |
| T16 | Painel da compra | Painel superior | UC07, UC08, UC09 | 1 |
| T17 | Informações da compra | Popup | UC05 | 1 |

**Tipos:**
- **Aba:** destino principal, na barra inferior.
- **Tela empilhada:** abre por cima, com botão de voltar.
- **Painel inferior** (*bottom sheet*): sobe da base e não tira o contexto da tela de baixo.
- **Painel superior** (*top sheet*): desce do topo; mesmo papel do painel inferior, usado para expandir o cabeçalho.
- **Modal:** ocupa a tela e exige uma ação para fechar.
- **Popup:** janela centralizada sobre a tela, fecha no ✕ ou tocando fora.

---

## 2. Navegação

```mermaid
flowchart TD
    START(["App aberto"]) --> AUTH{"Sessão ativa?"}
    AUTH -- não --> T01["T01 Boas-vindas / Login"]
    T01 -- login ok --> TABS
    AUTH -- sim --> TABS

    subgraph TABS["Barra de abas"]
        direction LR
        T02["🛒 T02 Lista"]
        T09["📅 T09 Histórico"]
        T11["📊 T11 Dashboard"]
        T13["⚙️ T13 Ajustes"]
    end

    T02 -. "nome do mercado ⌄" .-> T16["T16 Painel da compra"]
    T16 -. minhas listas .-> T03["T03 Minhas listas"]
    T16 -. iniciar .-> T04["T04 Iniciar compra"]
    T02 -. "botão Iniciar" .-> T04
    T04 -. trocar local .-> T05["T05 Escolher local"]
    T04 -. definir orçamento .-> T06["T06 Orçamento"]
    T16 -. orçamento .-> T06
    T16 -. trocar local .-> T05
    T02 -. "botão ?" .-> T07["T07 Ajuda da sintaxe"]
    T02 -. "ⓘ ou mascote" .-> T17["T17 Informações da compra"]
    T17 -. editar orçamento .-> T06
    T16 -- finalizar --> T08["T08 Resumo da compra"]
    T08 -- concluir --> T09

    T09 -- abrir compra --> T10["T10 Detalhe da compra"]
    T10 -. trocar local .-> T05
    T10 -- reabrir --> T02

    T11 -- tocar produto --> T12["T12 Detalhe do produto"]

    T13 -- locais --> T14["T14 Locais"]
    T14 -. editar .-> T15["T15 Editar local"]
    T13 -- sair --> T01
```

Setas tracejadas são painéis ou modais; setas cheias são telas empilhadas ou trocas de aba.

**Decisões de navegação**
- **4 abas.** A Lista é a aba inicial: abrir o app já leva à compra atual.
- **Após finalizar**, o resumo (T08) leva ao Histórico, mostrando a compra recém-finalizada no calendário.
- **Reabrir** uma compra (T10) a torna a compra atual e leva para a aba Lista.
- **Locais** ficam em Ajustes, para gerenciar. A escolha do local de uma compra acontece no contexto dela (T04, T10).

---

## 3. Telas principais

### T02 · Lista (compra atual)

A tela mais usada do app. Princípios:
- **A lista ocupa o máximo da tela.** O topo tem uma única linha, e os detalhes da compra ficam num painel recolhível (T16).
- **Uso com uma mão e em pé.** O campo de entrada fica embaixo, perto do polegar e do teclado.

```
┌─────────────────────────────────────┐
│ ● Mercado Bom Preço  ⌄       🔍  ⇅  │  ← única linha do topo
├─────────────────────────────────────┤
│ arroz                       R$ 21,80│
│ 2 × R$ 10,90 · 1 kg                 │
│ leite  🏷 promo             R$ 29,94│
│ 6 × R$ 4,99 · 1 L · era R$ 5,49     │
│ feijão                    sem preço │
│ 1 un.                               │
│ ⋯                                   │
│                                     │
│          (a lista ocupa             │
│           todo este espaço)         │
│                                     │
├─────────────────────────────────────┤
│ ◕‿◕ R$ 152,30   ███████░░ 76% de 200  ⓘ │  ← bloco do total (sempre visível)
│     Restam R$ 47,70                 │
│ ⚠ Não entendi a quantidade. Use um  │  ← só aparece em erro/aviso
│   número maior que zero             │
│ ┌──────────────────────────┐ (?) ➤ │
│ │ arroz, 2, 10.90, 1kg     │        │
│ └──────────────────────────┘        │
├─────────────────────────────────────┤
│  🛒 Lista   📅 Histórico  📊  ⚙️     │
└─────────────────────────────────────┘
```

**Linha do topo**

| Elemento | Comportamento |
|---|---|
| ● (bolinha de status) | Cor indica o status: planejada · em andamento. Um ícone ☁↑ discreto substitui a bolinha quando há dados pendentes de sincronizar |
| Nome do mercado + ⌄ | Nome do local, ou "Lista planejada" ou "Sem local". **Tocar em qualquer parte do nome ou no ⌄ abre o painel da compra (T16)**, que desce do topo |
| 🔍 Buscar | Transforma a linha do topo num campo de busca, com ✕ para fechar. Enquanto a busca está aberta, o nome do mercado fica oculto |
| ⇅ Filtro e ordem | Menu com o filtro (todos · sem preço · com desconto) e a ordenação (inserção · nome · preço · total). Fica destacado quando há filtro ou ordem diferente do padrão |

**Lista**

| Elemento | Comportamento |
|---|---|
| Linha do item | Nome e total do item à direita; detalhes embaixo (qtd × preço · medida · preço original). Selo 🏷 se tiver desconto |
| Tocar no item | Edita: a linha vai para o campo (UC02) |
| Deslizar o item da direita para a esquerda | A linha desliza para a esquerda e revela, à direita, uma área vermelha (`danger`) com a lixeira. Deslizar até o fim exclui; deslizar só um pouco deixa a área aberta, e tocar nela exclui. Deslizar para a direita não faz nada. Depois de excluir aparece "Item removido · Desfazer" (UC03). No leitor de tela, a ação "Excluir" do item faz o mesmo |
| Segurar e arrastar | Reordena (RF11, Fase 5) |
| Rodapé da lista | "N itens sem preço", quando houver |

**Base da tela (acima do teclado)**

| Elemento | Comportamento |
|---|---|
| Bloco do total (2 linhas) | **1ª linha:** mini mascote (humor do orçamento), **total da compra** e, se houver orçamento, uma barra compacta com o percentual. **2ª linha:** quanto **resta** do orçamento. Mantém o objetivo de "total sempre visível" ([01-visao](01-visao.md#5-objetivos-e-indicadores-de-sucesso)) |
| 2ª linha, variações | Com orçamento: "Restam R$ 47,70". Estourado: "Passou R$ 12,30 do orçamento", na cor de alerta. Sem orçamento: "Sem orçamento · definir", em tom discreto; tocar abre T06 |
| ⓘ no canto direito / mini mascote | Tocar em qualquer um dos dois abre o popup de informações da compra (T17) |
| Mensagem de erro/aviso | Entre o bloco do total e o campo, com o motivo e o padrão. Some quando a linha é salva |
| Campo de entrada | Fixo acima do teclado. ➤ ou a tecla Enter confirma. Mantém o foco após salvar |
| Botão (?) | Abre a ajuda da sintaxe (T07) |
| Alertas de orçamento (80%, estourado) | *Banner* temporário que desce do topo por alguns segundos; o bloco do total muda de cor e o mini mascote muda de humor |

**Estados da tela**

| Estado | O que muda |
|---|---|
| Sem compra atual | Topo: "Nova lista". Ilustração + "Digite o primeiro item ou inicie uma compra". O campo funciona (o 1º item cria uma lista planejada, UC01). Botão **Iniciar compra** no centro |
| Planejada | Topo: "Lista planejada". Um botão compacto **Iniciar** aparece na linha do topo, antes do 🔍 |
| Em andamento | Como no wireframe |
| Lista vazia (com compra) | Ilustração + dica da sintaxe |
| Busca sem resultado | "Nenhum item encontrado"; o bloco do total continua mostrando a compra inteira |
| Editando item | Campo com borda destacada, rótulo "Editando: arroz" e botão ✕ para cancelar |

### T17 · Informações da compra (popup)

Abre ao tocar no ⓘ ou no mini mascote do bloco do total. Fecha no ✕, tocando fora ou com o botão voltar.

```
        ┌───────────────────────────┐
        │                        ✕  │
        │        (mascote)          │
        │          ◕‿◕              │
        │   "Tudo sob controle!"    │
        ├───────────────────────────┤
        │ Total          R$ 152,30  │
        │ Orçamento      R$ 200,00  │
        │ Usado                76%  │
        │ Restam          R$ 47,70  │
        ├───────────────────────────┤
        │ Itens                  23 │
        │ Sem preço               1 │
        │ Em promoção             3 │
        │ Economia         R$ 3,00  │
        │ Maior item  carne R$ 50,00│
        ├───────────────────────────┤
        │ Desde 10:42 · há 35 min   │
        │                           │
        │ [   Editar orçamento   ]  │
        └───────────────────────────┘
```

| Bloco | Conteúdo |
|---|---|
| Mascote | Grande, no humor atual, com uma frase curta (ex.: "Tudo sob controle!", "Atenção, 80% do orçamento", "Passamos do orçamento") |
| Dinheiro | Total, orçamento, percentual usado, quanto resta (ou quanto passou) |
| Itens | Quantidade de itens, sem preço, em promoção, economia e o item de maior total |
| Tempo | Hora de início e duração (só em compras em andamento) |
| Ação | **Editar orçamento** (T06), ou **Definir orçamento** se não houver |

### T16 · Painel da compra (painel superior)

Desce do topo ao tocar no nome do mercado. Fecha deslizando para cima, tocando fora ou no ⌃.
Reúne a **identificação** da compra e as **ações**; os números ficam no popup T17.

```
┌─────────────────────────────────────┐
│ ● Mercado Bom Preço  ⌃              │
│ Rua das Flores, 120                 │
│ qua, 17 dez · desde 10:42           │
│ Em andamento                        │
├─────────────────────────────────────┤
│ 📍 Trocar local      💰 Orçamento   │
│ 🗂 Minhas listas                     │
│                                     │
│ [        Finalizar compra        ]  │
└─────────────────────────────────────┘
      (lista escurecida por baixo)
```

| Bloco | Conteúdo |
|---|---|
| Identificação | Nome e endereço do local, data/hora de início, status |
| Ações | **Trocar local** (T05), **Orçamento** (T06), **Minhas listas** (T03) |
| Ação principal | **Iniciar compra** (se planejada) ou **Finalizar compra** (se em andamento), no fim do painel |

### T03 · Minhas listas (painel)
- Mostra a compra **em andamento** (se houver), as **listas planejadas** e o botão **+ Nova lista** (UC06).
- Aberto pelo painel da compra (T16).
- Tocar numa lista a torna a compra exibida na aba Lista.

### T04 · Iniciar compra (painel)

```
┌─────────────────────────────────────┐
│           Iniciar compra            │
│                                     │
│  📍 Você está em:                   │
│  ┌───────────────────────────────┐  │
│  │ Mercado Bom Preço             │  │
│  │ Rua das Flores, 120 · 40 m    │  │
│  └───────────────────────────────┘  │
│  [ Trocar local ]                   │  ← T05
│                                     │
│  Orçamento (opcional)               │
│  ┌───────────────────────────────┐  │
│  │ R$                            │  │
│  └───────────────────────────────┘  │
│                                     │
│  [        Começar compra        ]   │
└─────────────────────────────────────┘
```

Variações do bloco de local, seguindo o UC07:
- **Local salvo próximo:** "Você está em: Mercado X?"
- **Local novo:** "Novo local" com o nome (endereço) editável.
- **Sem internet:** "Novo local", com a nota "o endereço será preenchido depois".
- **Sem permissão ou sem GPS:** botão "Escolher local" (T05).
- **Buscando posição:** indicador de carregamento, com o botão "Começar" já habilitado. Se o usuário começar antes, o local fica pendente de escolha.

### T05 · Escolher local (modal)
- Busca por nome no topo.
- Lista de locais salvos, ordenados pela distância (se houver GPS) ou pelo uso mais recente.
- **+ Novo local**: nome e "usar posição atual?" (UC09).
- **Pular**: a compra fica sem local.

### T06 · Orçamento (painel)
- Campo de valor em reais, com teclado numérico.
- Botões **Salvar** e **Remover orçamento**.
- Alterar o valor reinicia o nível de alerta (RN11).

### T07 · Ajuda da sintaxe (painel)
Folha de referência rápida:
```
nome, quantidade, preço, medida

arroz                         só o nome
arroz, 2                      com quantidade
arroz, , 10.90                pulando a quantidade
arroz, 2, 10.90, 1kg          completo
arroz, 1, 5.90*               em promoção
arroz, 1, 5.90*(leve 3, 7.90) promoção com motivo e preço original

• Decimal com ponto: 10.90
• Medida sem unidade = kg · unidades: kg g l ml un
```
Um toque num exemplo o copia para o campo.

### T08 · Resumo da compra (modal)
- Ilustração de celebração + mascote no humor final.
- Total, quantidade de itens, economia com promoções, orçamento (dentro ou fora), local e duração da compra.
- Aviso se ficaram itens sem preço.
- Botão **Concluir** (vai para T09).

### T09 · Histórico

```
┌─────────────────────────────────────┐
│ Histórico                           │
│ ◀     dezembro 2026     ▶          │
│ seg ter qua qui sex sáb dom         │  ← segue weekStartsOn
│  1   2   3   4   5   6   7          │
│  8   9  10• 11  12  13• 14          │  ← • dia com compra
│ 15  16 [17•] 18  19  20  21         │
│ ...                                 │
├─────────────────────────────────────┤
│ qua, 17 dez · R$ 214,10             │
│ ┌───────────────────────────────┐   │
│ │ Mercado Bom Preço · 10:42     │   │
│ │ 23 itens         R$ 152,30 ●  │   │  ← ● em andamento
│ ├───────────────────────────────┤   │
│ │ Feira do bairro · 08:15       │   │
│ │ 6 itens           R$ 61,80    │   │
│ └───────────────────────────────┘   │
└─────────────────────────────────────┘
```
- As compras do dia selecionado aparecem **abaixo do calendário**, na mesma tela. Assim não precisa de uma tela extra.
- Ao abrir, o dia de hoje vem selecionado.
- Dia sem compras: "Nenhuma compra neste dia".

### T10 · Detalhe da compra
- Usa **o mesmo layout da T02**: linha única no topo (com ← voltar), lista, bloco do total e campo de entrada.
- O painel superior desta tela mostra a mesma identificação do T16, e o ⓘ abre o mesmo popup T17. As ações do painel são: **Editar data**, **Trocar local** (T05), **Orçamento**, **Reabrir** (se finalizada) e **Excluir compra**.
- Para a compra em andamento, abrir a partir do histórico leva para a aba Lista.

### T11 · Dashboard

```
┌─────────────────────────────────────┐
│ Dashboard                           │
│ [ Dia | Semana | Mês | ▾ ]          │
│ 15 – 21 dez                         │
├─────────────────────────────────────┤
│ Gasto na semana                     │
│ R$ 214,10      ▲ 12% vs. anterior   │
├──────────────────┬──────────────────┤
│ Mais caro        │ Economia         │
│ Carne bovina     │ R$ 18,40         │
│ R$ 50,00         │ em promoções     │
├──────────────────┴──────────────────┤
│ Mais recorrentes                    │
│ 1. leite ........ 4 compras         │
│ 2. pão .......... 3 compras         │
│ 3. arroz ........ 2 compras         │
├─────────────────────────────────────┤
│ Gasto por local            (Fase 5) │
│ ▇▇▇▇▇▇▇ Bom Preço   R$ 152          │
│ ▇▇▇ Feira           R$ 62           │
└─────────────────────────────────────┘
```
- Os cards seguem a ordem de prioridade do RF25 ao RF36. Os extras da Fase 5 entram no fim.
- Tocar num produto (mais caro, recorrentes) abre T12.
- **Estado vazio:** ilustração + "Finalize uma compra para ver seus números aqui".

### T12 · Detalhe do produto
- Nome do produto e quantas vezes foi comprado.
- **Gráfico de linha:** preço unitário ao longo do tempo, com os pontos de promoção destacados.
- **Por local:** último preço em cada local, com o mais barato destacado.
- **Preço por kg/L**, quando houver medida.

### T13 · Ajustes
- **Idioma:** Sistema · Português · English.
- **Início da semana.**
- **Locais** (vai para T14).
- **Conta:** nome/e-mail do Google, estado da sincronização, **Sair**.
- **Sobre:** versão e link do repositório (portfólio).

### T14 · Locais e T15 · Editar local
- T14: lista de locais com o número de compras de cada um.
- T15: renomear; excluir (bloqueado se o local tiver compras, UC09).

### T01 · Boas-vindas / Login
- Ilustração principal (mascote no mercado), nome do app e frase de efeito.
- Botão **Entrar com Google**.
- Aviso de primeiro acesso sem internet (UC12).

---

## 4. Diálogos e mensagens

| Diálogo | Origem | Ações |
|---|---|---|
| "Você quis dizer 10.90?" (`POSSIBLE_DECIMAL_COMMA`) | UC01, UC02 | Corrigir · Salvar assim |
| Descartar texto não salvo? | UC02 | Cancelar · Descartar |
| Item removido · Desfazer (*snackbar*, 5 s) | UC03 | Desfazer |
| Alerta 80% / estourado (*banner* no bloco do total) | UC05 | Fechar |
| Já existe compra em andamento | UC07, UC08 | Abrir compra em andamento · Fechar |
| N itens sem preço, finalizar mesmo assim? | UC08 | Voltar · Finalizar |
| Permissão de localização (explicação antes do pedido do sistema) | UC07 | Permitir · Agora não |
| Excluir compra? | UC10 | Cancelar · Excluir |
| Local em uso, não pode ser excluído | UC09 | Ok |
| Sair com alterações não sincronizadas? | UC12 | Cancelar · Sair mesmo assim |

---

## 5. Ilustrações necessárias (insumo para o design)

Todas desenhadas em código (canvas), no estilo da [identidade visual](01-visao.md#8-identidade-visual).

| Ilustração | Onde |
|---|---|
| Mascote (sacolinha), 4 humores: neutro, feliz, atento, preocupado | T02, T08 |
| Mascote comemorando | T08 |
| Cena de boas-vindas (mascote num corredor de mercado) | T01 |
| Lista vazia | T02 |
| Dia sem compras | T09 |
| Dashboard vazio | T11 |
| Fundo aquarelado com céu e nuvens (cabeçalhos) | Todas as abas |
| Ícones das abas (lista, calendário, gráfico, engrenagem) | Barra de abas |

---

## 6. Decisões tomadas neste documento

| Decisão | Motivo |
|---|---|
| 4 abas: Lista, Histórico, Dashboard, Ajustes | Cada uma é um destino independente e usado com frequência |
| Campo de entrada fixo embaixo, acima do teclado | Alcance do polegar; uso com uma mão |
| Tocar no item = editar; deslizar da direita para a esquerda = excluir | Os gestos mais comuns ficam com as ações mais comuns |
| Topo com uma única linha (nome do mercado + busca + filtro); detalhes num painel superior (T16) | A lista ocupa o máximo da tela |
| Total e valor restante sempre visíveis num bloco de 2 linhas acima do campo de entrada | Mantém o objetivo de controle em tempo real sem ocupar o topo |
| Demais números da compra num popup (T17), aberto pelo ⓘ ou pelo mascote | A tela mostra só o essencial; o detalhe fica a um toque |
| Painel superior (T16) só com identificação e ações | Evita repetir os números do T17 |
| "Finalizar" no fim do painel da compra (T16) | Exige abrir o painel: evita toque acidental numa ação com consequência |
| Painel "Minhas listas" (T03), aberto pelo T16 | Dá acesso a várias listas planejadas sem uma aba extra |
| Ajuda da sintaxe (T07) com exemplos tocáveis | Ensina o padrão sem sair da tela; reduz erros |
| Compras do dia abaixo do calendário | Evita uma tela intermediária |
| Detalhe da compra reutiliza a lista da T02 | Um componente só; mesma forma de editar em qualquer compra |
| Pode começar a compra antes do GPS responder | O GPS não deve atrasar quem já está no mercado |
