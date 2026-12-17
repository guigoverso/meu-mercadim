# 03 · Histórias de Usuário

Formato: **Como** [usuário], **quero** [ação], **para** [benefício].
Critérios de aceite no formato **Dado / Quando / Então**.
Cada história aponta para os requisitos ([02-requisitos.md](02-requisitos.md)) que atende.

---

## Épico E1 · Entrada e lista de itens

### US01 · Adicionar item por linha
**Como** comprador, **quero** digitar um item numa única linha, **para** registrar a compra sem preencher formulários.
*Requisitos: RF01, RF04, RF05 · Fase 1*

- **Dado** o campo de entrada vazio, **quando** digito `arroz, 2, 10.90, 1kg` e confirmo, **então** aparece o item "arroz", 2 × R$ 10,90, 1 kg, total R$ 21,80, e o total da compra soma R$ 21,80.
- **Dado** que digitei `arroz` e confirmei, **então** o item aparece com quantidade 1, marcado como "sem preço", e o total não muda.
- **Dado** que confirmei uma linha válida, **então** o campo é limpo e continua com o foco, pronto para o próximo item.

### US02 · Ser avisado de linha inválida
**Como** comprador, **quero** ver o que está errado na linha, **para** corrigir sem redigitar tudo.
*Requisitos: RF02, RF03 · Fase 1*

- **Dado** que digitei `arroz, dois`, **quando** confirmo, **então** nenhum item é criado, o texto continua no campo e aparece a mensagem de quantidade inválida com o padrão esperado.
- **Dado** que corrigi a linha para `arroz, 2` e confirmei, **então** o item é criado, a mensagem some e o campo é limpo.

### US03 · Registrar item com desconto
**Como** comprador, **quero** marcar um item como promoção e informar o preço original, **para** saber quanto economizei.
*Requisitos: RF01, RF04, RF34 · Fase 1*

- **Dado** que digitei `arroz, 1, 5.90*(leve 3 pague 2, 7.90)`, **quando** confirmo, **então** o item aparece com R$ 5,90, um selo de desconto, o motivo "leve 3 pague 2" e o preço original R$ 7,90.
- **Dado** que digitei `arroz, 1, 5.90*`, **quando** confirmo, **então** o item aparece com selo de desconto, sem motivo e sem preço original.
- **Dado** que digitei `arroz, 1, 5.90*(promo, 4.00)`, **quando** confirmo, **então** aparece o erro de preço original menor que o preço pago.

### US04 · Editar item
**Como** comprador, **quero** corrigir um item já registrado, **para** ajustar preço ou quantidade sem apagar e recriar.
*Requisitos: RF06 · Fase 1*

- **Dado** o item "arroz, 2 × R$ 10,90, 1 kg", **quando** escolho editar, **então** o campo mostra `arroz, 2, 10.90, 1kg`.
- **Dado** que alterei a linha e confirmei, **então** o item é atualizado no mesmo lugar da lista e o total é recalculado.
- **Dado** que estou editando, **quando** cancelo, **então** o item continua como estava e o campo é limpo.

### US05 · Excluir item
**Como** comprador, **quero** remover um item, **para** desfazer algo que devolvi à prateleira.
*Requisitos: RF07 · Fase 1*

- **Dado** um item na lista, **quando** o excluo deslizando da direita para a esquerda (ou pela ação "Excluir" do leitor de tela), **então** ele some, o total é recalculado e aparece a opção "desfazer" por alguns segundos.
- **Dado** que toquei em "desfazer", **então** o item volta na mesma posição.

### US06 · Buscar, filtrar e ordenar
**Como** comprador, **quero** encontrar e organizar os itens, **para** conferir a lista rapidamente.
*Requisitos: RF08, RF09, RF10 · Fase 1*

- **Dado** uma lista com "Arroz" e "Feijão", **quando** busco `arroz`, **então** só "Arroz" aparece (a busca ignora maiúsculas e acentos).
- **Dado** o filtro "sem preço" ativo, **então** só os itens sem preço aparecem.
- **Dado** a ordenação "total", **então** os itens aparecem do maior para o menor total.

---

## Épico E2 · Compra e orçamento

### US07 · Definir orçamento
**Como** comprador, **quero** definir quanto posso gastar, **para** não passar do limite.
*Requisitos: RF14, RF15 · Fase 1*

- **Dado** um orçamento de R$ 100, **quando** o total chega a R$ 80, **então** aparece um alerta de 80%.
- **Dado** um orçamento de R$ 100, **quando** o total passa de R$ 100, **então** aparece um alerta de orçamento estourado e o mascote fica preocupado.
- **Dado** um orçamento, **então** a barra de progresso e o valor restante ficam sempre visíveis.

### US08 · Planejar a compra
**Como** comprador, **quero** montar a lista antes de ir ao mercado, **para** não esquecer nada.
*Requisitos: RF12 · Fase 3*

- **Dado** uma compra planejada, **quando** adiciono `arroz` e `feijão`, **então** eles ficam na lista sem preço.
- **Dado** uma compra planejada com itens, **quando** inicio a compra, **então** os mesmos itens continuam na lista para eu completar os preços.

### US09 · Iniciar e finalizar a compra
**Como** comprador, **quero** marcar o começo e o fim da compra, **para** que data, hora e local fiquem registrados.
*Requisitos: RF13, RF16 · Fase 3*

- **Dado** nenhuma compra em andamento, **quando** toco em "Iniciar compra", **então** a data/hora atual é registrada e o local é sugerido (US11).
- **Dado** uma compra em andamento, **quando** tento iniciar outra, **então** o app informa que já existe uma compra em andamento.
- **Dado** uma compra em andamento, **quando** toco em "Finalizar compra", **então** ela passa para o histórico com o total final.

### US10 · Corrigir data ou excluir compra
**Como** usuário, **quero** ajustar a data de uma compra ou apagá-la, **para** manter o histórico correto.
*Requisitos: RF17, RF18 · Fase 3*

- **Dado** uma compra finalizada, **quando** altero a data, **então** ela passa a aparecer no novo dia do calendário.
- **Dado** uma compra, **quando** peço para excluir, **então** o app pede confirmação antes de apagar.

---

## Épico E3 · Locais

### US11 · Local detectado automaticamente
**Como** comprador, **quero** que o app saiba em qual mercado estou, **para** não precisar digitar.
*Requisitos: RF19, RF22 · Fase 3*

- **Dado** um local salvo a até 200 m, **quando** inicio a compra, **então** ele é sugerido e posso confirmar ou trocar.
- **Dado** nenhum local próximo, **quando** inicio a compra, **então** o app propõe um novo local com o endereço como nome, editável.
- **Dado** que estou sem internet, **quando** inicio a compra, **então** as coordenadas são salvas e o endereço é preenchido quando houver conexão.
- **Dado** que neguei a permissão de localização, **quando** inicio a compra, **então** escolho o local numa lista ou crio um sem coordenadas.

### US12 · Gerenciar locais
**Como** usuário, **quero** renomear locais e trocar o local de uma compra, **para** corrigir erros da detecção.
*Requisitos: RF20, RF21 · Fase 3*

- **Dado** um local "Rua X, 123", **quando** o renomeio para "Mercado Bom Preço", **então** todas as compras desse local mostram o novo nome.
- **Dado** uma compra, **quando** troco o local dela, **então** só aquela compra muda.
- **Dado** que quero registrar uma compra online, **então** consigo criar um local sem coordenadas.

---

## Épico E4 · Histórico

### US13 · Consultar compras pelo calendário
**Como** usuário, **quero** ver em quais dias fiz compras, **para** rever o que comprei.
*Requisitos: RF23, RF24 · Fase 3*

- **Dado** compras em 3 dias do mês, **então** esses 3 dias aparecem marcados no calendário.
- **Dado** um dia com duas compras em lugares diferentes, **quando** toco no dia, **então** vejo as duas, com local e total, e posso abrir cada uma.

---

## Épico E5 · Dashboard

### US14 · Ver meus gastos
**Como** usuário, **quero** saber quanto gastei no dia, na semana e no mês, **para** controlar meu orçamento doméstico.
*Requisitos: RF25, RF26 · Fase 4*

- **Dado** que abro o dashboard, **então** a visão padrão é a semana atual, com o total gasto e a variação em relação à semana anterior.
- **Dado** que troco o período para "mês", **então** os números passam a ser do mês atual.

### US15 · Ver produtos de destaque
**Como** usuário, **quero** ver os produtos mais caros e os mais recorrentes, **para** entender para onde vai meu dinheiro.
*Requisitos: RF27, RF28 · Fase 4*

- **Dado** um período com compras, **então** vejo o produto de maior preço unitário, o de maior total e a lista dos mais recorrentes.
- **Dado** os itens "Arroz" e "arroz " em compras diferentes, **então** eles contam como o mesmo produto.

### US16 · Comparar preços
**Como** usuário, **quero** ver como o preço de um produto variou e onde ele é mais barato, **para** decidir onde comprar.
*Requisitos: RF29, RF30, RF31 · Fase 4*

- **Dado** um produto comprado várias vezes, **quando** o abro, **então** vejo um gráfico do preço ao longo do tempo.
- **Dado** um produto comprado em 2 ou mais locais, **então** vejo o último preço em cada local.
- **Dado** itens com medida (`500g`, `1kg`), **então** a comparação usa o preço por kg.

### US17 · Indicadores extras
**Como** usuário, **quero** ver gasto por local, ticket médio, economia, aderência ao orçamento e minha inflação, **para** ter uma visão completa dos meus hábitos.
*Requisitos: RF32–RF36 · Fase 5*

- Critérios detalhados na Fase 5.

---

## Épico E6 · Conta e preferências

### US18 · Entrar com Google
**Como** usuário, **quero** entrar com minha conta Google, **para** não perder meus dados se trocar de celular.
*Requisitos: RF37, RF38, RF39 · Fase 2*

- **Dado** que entrei com o Google num novo aparelho, **então** todas as minhas compras aparecem.
- **Dado** que registrei itens sem internet, **quando** a conexão volta, **então** eles são sincronizados sem duplicar.
- **Dado** que saí da conta, **então** os dados não ficam visíveis no aparelho.

### US19 · Trocar idioma
**Como** usuário, **quero** usar o app em português ou inglês, **para** ler no idioma que prefiro.
*Requisitos: RF40 · Fase 1*

- **Dado** o sistema em inglês, **quando** abro o app pela 1ª vez, **então** ele aparece em inglês.
- **Dado** que troquei o idioma nas configurações, **então** todos os textos, datas e valores mudam na hora.
- **Dado** qualquer idioma, **então** a sintaxe da linha continua usando `.` como separador decimal.

### US20 · Escolher o início da semana
**Como** usuário, **quero** escolher em que dia a semana começa, **para** que a visão semanal bata com a minha rotina de compras.
*Requisitos: RF41 · Fase 4*

- **Dado** que nunca alterei a preferência, **então** a semana começa na segunda-feira.
- **Dado** que escolhi domingo, **quando** abro o dashboard na visão semanal, **então** o período vai de domingo a sábado e o calendário também começa no domingo.
