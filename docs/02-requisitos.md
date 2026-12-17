# 02 · Especificação de Requisitos

**Prioridade (MoSCoW):**
- **M** = Must (obrigatório)
- **S** = Should (importante)
- **C** = Could (desejável)

**Fase:** ver o roadmap em [01-visao.md](01-visao.md#9-roadmap).

---

## 1. Requisitos Funcionais

### 1.1 Entrada e lista de itens

| ID | Requisito | Regras | Prior. | Fase |
|---|---|---|---|---|
| RF01 | Adicionar um item digitando uma linha de texto num campo único | RN01–RN06 | M | 1 |
| RF02 | Validar a linha. Se for inválida, mostrar o motivo do erro e o padrão esperado | RN07 | M | 1 |
| RF03 | Manter o texto no campo quando houver erro; limpar o campo só depois de uma inserção bem-sucedida | RN07 | M | 1 |
| RF04 | Listar os itens com nome, quantidade, preço unitário, medida, total do item, indicador de desconto e indicador de "sem preço" | RN08, RN09 | M | 1 |
| RF05 | Mostrar o total da compra, atualizado a cada alteração | RN08, RN09 | M | 1 |
| RF06 | Editar um item: a linha que gera o item volta para o campo único e é revalidada ao salvar | RN01–RN07 | M | 1 |
| RF07 | Excluir um item, com opção de desfazer | n/a | M | 1 |
| RF08 | Buscar itens por nome | RN10 | S | 1 |
| RF09 | Filtrar itens: sem preço, com desconto | n/a | S | 1 |
| RF10 | Ordenar itens por ordem de inserção, nome, preço unitário ou total do item | n/a | S | 1 |
| RF11 | Reordenar itens manualmente (arrastar) | n/a | C | 5 |

### 1.2 Compra e orçamento

| ID | Requisito | Regras | Prior. | Fase |
|---|---|---|---|---|
| RF12 | Criar uma compra **planejada**, com itens que podem ter só o nome | RN14 | S | 3 |
| RF13 | **Iniciar** uma compra: registrar data/hora e capturar a localização | RN13, RN14 | M | 3 |
| RF14 | Definir um orçamento opcional para a compra, ao iniciá-la ou durante | RN11 | M | 1 |
| RF15 | Mostrar o progresso do orçamento (barra e valor restante) e alertar ao atingir 80% e 100% | RN11 | M | 1 |
| RF16 | **Finalizar** uma compra | RN14 | M | 3 |
| RF17 | Editar data e hora de uma compra | n/a | M | 3 |
| RF18 | Excluir uma compra, com confirmação | n/a | M | 3 |
| RF42 | Reabrir uma compra finalizada (volta para em andamento) | RN14 | S | 3 |

### 1.3 Locais

| ID | Requisito | Regras | Prior. | Fase |
|---|---|---|---|---|
| RF19 | Ao iniciar a compra, sugerir o local salvo mais próximo ou propor um novo local, com nome editável | RN13 | M | 3 |
| RF20 | Cadastrar locais sem coordenadas (ex.: compra online, feira) | n/a | S | 3 |
| RF21 | Editar o nome de um local e trocar o local de uma compra | n/a | M | 3 |
| RF43 | Excluir um local que não é usado por nenhuma compra | n/a | C | 3 |
| RF22 | Sem internet: salvar as coordenadas e resolver o endereço quando houver conexão | RN13 | S | 3 |

### 1.4 Histórico

| ID | Requisito | Regras | Prior. | Fase |
|---|---|---|---|---|
| RF23 | Mostrar um calendário com os dias que têm compras marcados | n/a | M | 3 |
| RF24 | Ao tocar num dia, listar as compras daquele dia (local, total) e abrir qualquer uma delas | n/a | M | 3 |

### 1.5 Dashboard

| ID | Requisito | Regras | Prior. | Fase |
|---|---|---|---|---|
| RF25 | Selecionar o período: dia, semana (padrão), mês ou intervalo personalizado | RN12 | M | 4 |
| RF26 | Mostrar o gasto total do período e a variação em relação ao período anterior | RN08 | M | 4 |
| RF27 | Mostrar o produto mais caro do período (maior preço unitário e maior total de item) | RN10 | M | 4 |
| RF28 | Mostrar os produtos mais recorrentes do período | RN10 | M | 4 |
| RF29 | Mostrar o histórico de preço de um produto ao longo do tempo | RN10 | S | 4 |
| RF30 | Comparar o preço de um produto entre locais | RN10 | S | 4 |
| RF31 | Mostrar o preço por kg/L quando o item tiver medida | RN15 | S | 4 |
| RF32 | Mostrar o gasto por local | n/a | C | 5 |
| RF33 | Mostrar o ticket médio por compra | n/a | C | 5 |
| RF34 | Mostrar a economia com descontos no período | RN08 | C | 5 |
| RF35 | Mostrar a aderência ao orçamento (compras dentro e fora dele) | RN11 | C | 5 |
| RF36 | Mostrar a "minha inflação": variação de preço dos produtos recorrentes | RN10 | C | 5 |

### 1.6 Conta e preferências

| ID | Requisito | Regras | Prior. | Fase |
|---|---|---|---|---|
| RF37 | Entrar com conta Google | n/a | M | 2 |
| RF38 | Sincronizar os dados com a nuvem | n/a | M | 2 |
| RF39 | Sair da conta | n/a | M | 2 |
| RF40 | Trocar o idioma da interface (pt-BR / en). Padrão: idioma do sistema | n/a | M | 1 |
| RF41 | Escolher o dia de início da semana. Padrão: segunda-feira | RN12 | S | 4 |

---

## 2. Requisitos Não Funcionais

| ID | Categoria | Requisito |
|---|---|---|
| RNF01 | Disponibilidade | **Offline-first:** lista e compra funcionam 100% sem internet. Os dados sincronizam automaticamente ao reconectar, sem perda |
| RNF02 | Internacionalização | Interface em pt-BR e en. Nenhum texto visível fixo no código. Datas e moeda (BRL) formatadas conforme o idioma |
| RNF03 | Manutenibilidade | Código, identificadores, comentários e mensagens de commit em inglês |
| RNF04 | Desempenho | Item adicionado aparece na lista e no total em menos de 100 ms. Lista com 200 itens rola sem travamentos |
| RNF05 | Usabilidade | Dá para adicionar itens em sequência só com o teclado: a tecla de ação salva e o campo mantém o foco |
| RNF06 | Usabilidade | O campo de entrada mostra um exemplo do padrão como placeholder |
| RNF07 | Segurança | Cada usuário só lê e escreve os próprios dados (regras do Firestore por `uid`) |
| RNF08 | Privacidade | A localização só é lida ao iniciar uma compra. A permissão é pedida com explicação, e o app funciona se ela for negada |
| RNF09 | Acessibilidade | Contraste de texto WCAG AA, rótulos de acessibilidade em elementos interativos, alvos de toque ≥ 48 dp |
| RNF10 | Testabilidade | O parser da linha tem testes unitários cobrindo todas as regras RN01–RN07 |
| RNF11 | Portabilidade | Android. A versão mínima é definida em ADR |
| RNF12 | Aparência | Segue a identidade visual de [01-visao.md](01-visao.md#8-identidade-visual). Ilustrações desenhadas em código |

---

## 3. Regras de Negócio

### RN01 · Estrutura da linha

```
nome[, quantidade[, preço[*[(motivo[, preço original])]][, medida]]]
```

- Os campos são separados por vírgula, **exceto vírgulas dentro de parênteses**. Um `)` sem `(` aberto é texto comum.
- Espaços nas pontas de cada campo são ignorados.
- Um campo vazio (`arroz, , 10.90`) ou ausente usa o valor padrão.
- Máximo de 4 campos, contados como foram digitados: `arroz, 1, 5.90, 1kg,` tem 5 campos (o quinto vazio) e gera `TOO_MANY_FIELDS`.
- O separador decimal é sempre `.`.
- **Números** são só dígitos com, opcionalmente, um ponto decimal: sem sinal, sem notação científica (`1e3`) e sem separador de milhar.
- Espaços em volta de `*` e `(` são ignorados: `5.90 * (promo)` = `5.90*(promo)`.
- Com mais de um erro na linha, vale o primeiro na ordem: parênteses → número de campos → nome → quantidade → preço/desconto → medida.
- Casos de teste completos: [09-plano-de-testes §2](09-plano-de-testes.md#2-parser-da-linha-parseentryline).

### RN02 · Nome
- Obrigatório, não pode ser vazio.
- Espaços seguidos dentro do nome viram um só (`Arroz  Tio JOÃO` → `Arroz Tio JOÃO`).
- Texto livre. Um `*` no nome é lido como parte do nome (`pão* integral`).

### RN03 · Quantidade
- Número positivo: o número de **unidades** (embalagens).
- Padrão: `1`.

### RN04 · Preço
- Preço **unitário pago**, número ≥ 0 com no máximo 2 casas decimais.
- Internamente, todo valor monetário é um **inteiro em centavos** (`10.90` → `1090`). Ver RN16.
- Para itens pesados, é o valor da etiqueta.
- Se estiver vazio, o item fica **sem preço** (ver RN09).

### RN05 · Desconto
- Um `*` logo após o preço marca o item como **com desconto**. O preço digitado é o preço **já com desconto**.
- Parênteses só são válidos logo após o `*`.
- O conteúdo dos parênteses é dividido na **última** vírgula:
  - se o trecho depois dela for um número, esse número é o **preço original**, e o trecho antes é o **motivo** (pode ficar vazio);
  - se o conteúdo inteiro for só um número, ele é o preço original, sem motivo;
  - em qualquer outro caso, o conteúdo inteiro é o motivo.
- O preço original precisa ser **maior** que o preço pago.
- Se o trecho depois da última vírgula for um número com mais de 2 casas decimais (`7.999`), é um preço original inválido: `INVALID_PRICE`.
- Qualquer texto depois do `*` que não seja um único grupo `( … )` (`5.90*promo`, `5.90*(a)x`, `5.90**`) gera `INVALID_PRICE`.
- Dentro do campo de preço, os erros são verificados nesta ordem: parênteses antes do `*` (`PARENS_WITHOUT_DISCOUNT`) → texto inválido depois do `*` (`INVALID_PRICE`) → `*` sem preço (`DISCOUNT_WITHOUT_PRICE`) → preço inválido (`INVALID_PRICE`) → preço original (`INVALID_PRICE`, `ORIGINAL_PRICE_NOT_HIGHER`).
- `*` sem preço é erro.

### RN06 · Medida
- Tamanho/peso de **cada unidade**: número positivo seguido de unidade opcional, com ou sem espaço (`1kg`, `1 kg`).
- Unidades aceitas, sem diferenciar maiúsculas: `kg`, `g`, `l`, `ml`, `un`.
- Unidade padrão: `kg`.
- `*` na medida é erro.
- **A medida é só referência:** não entra no cálculo do total do item nem da compra, porque o preço da etiqueta já considera o peso. Ela é usada em consultas, como o preço por kg/L (RN15).
  - Ex.: `carne bovina, 1, 50, 1kg` → total do item R$ 50,00 (e não 1 × 50 × 1).

### RN07 · Erros

Se a linha for inválida, o item não é salvo. O texto permanece no campo e o app mostra o motivo e o padrão (RN01).

| Código | Exemplo | Motivo |
|---|---|---|
| `EMPTY_NAME` | `, 2, 3.00` | Nome vazio |
| `TOO_MANY_FIELDS` | `arroz, 1, 5.90, 1kg, extra` | Mais de 4 campos |
| `INVALID_QUANTITY` | `arroz, dois` · `arroz, 0` | Quantidade não numérica ou não positiva |
| `INVALID_PRICE` | `arroz, 1, abc` · `arroz, 1, 5.999` | Preço inválido |
| `DISCOUNT_WITHOUT_PRICE` | `arroz, 1, *` | `*` sem preço |
| `PARENS_WITHOUT_DISCOUNT` | `arroz, 1, 5.90(promo)` | Parênteses sem `*` |
| `UNCLOSED_PARENS` | `arroz, 1, 5.90*(promo` | Parêntese não fechado |
| `ORIGINAL_PRICE_NOT_HIGHER` | `arroz, 1, 5.90*(promo, 4.00)` | Preço original ≤ preço pago |
| `INVALID_MEASURE` | `arroz, 1, 5.90, abc` · `arroz, 1, 5.90, 1kg*` | Medida inválida ou com `*` |
| `UNKNOWN_UNIT` | `arroz, 1, 5.90, 1xyz` | Unidade desconhecida |

**Aviso (não bloqueia) · `POSSIBLE_DECIMAL_COMMA`**

`arroz, 1, 10,90` gera 4 campos e é lido como R$ 10,00 com medida de 90 kg. A sintaxe é válida, mas provavelmente é engano.

**Regra fixa:** o aviso aparece sempre que as duas condições valem juntas:
1. o **preço foi informado sem parte decimal** (`10`, não `10.90`); e
2. a **medida foi informada sem unidade** (`90`, não `90g`).

O app pergunta antes de salvar. Se o usuário confirmar, o item é salvo como foi lido. Se preferir corrigir, o texto permanece no campo.

| Entrada | Resultado |
|---|---|
| `arroz, 1, 10,90` | ⚠️ aviso |
| `arroz, , 10,900` | ⚠️ aviso |
| `carne, 1, 50, 2` | ⚠️ aviso. Para evitar, digite `2kg` |
| `carne, 1, 50, 2kg` | ✅ válido |
| `carne, 1, 50.00, 2` | ✅ válido (o preço tem decimais) |
| `arroz, , , 5` | ✅ válido (sem preço, nada a confundir) |

**Limitação conhecida:** `arroz, 10,90` é lido como 10 un. × R$ 90,00, que é uma entrada legítima e não tem como ser detectada. O total do item exibido na hora (R$ 900,00) evidencia o engano.

### RN08 · Cálculos
- **Total do item** = quantidade × preço unitário. Ex.: `leite, 6, 4.99` → 6 × R$ 4,99 = R$ 29,94.
- **Total da compra** = soma dos totais de todos os itens. Itens sem preço contam como zero (RN09).
- A lista mostra **o total de cada item** e **o total da compra** (RF04, RF05).
- A medida não participa desses cálculos (RN06).
- **Economia do item** = quantidade × (preço original − preço), quando houver preço original.
- Todos os cálculos são feitos em centavos inteiros (RN16).

### RN09 · Itens sem preço
- Não entram no total.
- A lista mostra quantos itens estão sem preço.

### RN10 · Identidade do produto
- Dois itens são do mesmo produto quando têm o mesmo **nome normalizado**: minúsculas, sem acentos, espaços aparados e espaços internos repetidos reduzidos a um.
- Base para busca, recorrência e comparação de preços.

### RN11 · Orçamento
- Opcional, por compra, valor > 0.
- Alertas ao atingir **80%** e **100%** do orçamento, uma vez cada por compra.
- O nível de alerta já mostrado é guardado como `none` → `warning` → `exceeded` (só avança).
- Se o orçamento for alterado, o nível volta para `none`, e os alertas valem de novo para o novo valor.

### RN12 · Períodos
- O dia de início da semana é **configurável** pelo usuário (RF41). Padrão: segunda-feira.
- A comparação é feita com o período imediatamente anterior, de mesmo tamanho.

### RN13 · Local
- Um local salvo é sugerido quando está a até **200 m** da posição atual (valor a validar no uso real).
- Sem um local dentro do raio, o app propõe criar um novo, usando o endereço obtido pelas coordenadas como nome inicial.
- Sem internet, as coordenadas são salvas e o endereço é obtido depois.

### RN14 · Ciclo da compra
- Estados: **planejada → em andamento → finalizada**.
- Só pode haver **uma** compra em andamento por vez.
- Uma compra pode ser iniciada direto, sem passar por planejada.
- Se não houver compra atual (em andamento ou planejada), o primeiro item digitado cria uma compra planejada (UC01).
- Uma compra finalizada continua editável: itens, data e local.
- Uma compra finalizada pode ser reaberta, se não houver outra em andamento.
- Só compras finalizadas entram no dashboard. A data da compra é `startedAt`.
- Detalhes e diagrama de estados: [05-dominio.md](05-dominio.md#4-ciclo-de-vida-da-compra).

### RN15 · Preço por medida
- Preço por kg ou L = preço ÷ medida convertida (`g` → kg, `ml` → L).
- Não se aplica a itens sem medida ou com unidade `un`.
- É um valor só de exibição, arredondado para centavos; não é armazenado.

### RN16 · Representação de dinheiro
- Todo valor monetário é armazenado e calculado como **inteiro em centavos**: preço, preço original, totais, economia e orçamento.
- A conversão do texto para centavos é feita **por texto**, separando a parte inteira da decimal (`"10.9"` → `10` e `90` → `1090`), nunca com `parseFloat(x) * 100`, que pode gerar `1089.9999…`.
- Quando uma multiplicação gera fração de centavo (quantidade decimal), o **total do item** é arredondado para o centavo mais próximo, com meio centavo para cima. As somas usam os totais já arredondados.
- A conversão para reais (`R$ 10,90`) acontece **só na exibição**, formatada conforme o idioma.
