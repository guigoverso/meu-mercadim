# 01 · Documento de Visão

## 1. Problema

Na hora da compra é difícil saber quanto já foi gasto. Os apps de lista de mercado tradicionais exigem vários toques por item: abrir formulário, preencher nome, quantidade e preço em campos separados. Com o carrinho numa mão e o celular na outra, isso não funciona.

Depois da compra, os dados se perdem. Não dá para saber quanto se gasta por semana, qual mercado é mais barato ou se o preço de um produto subiu.

## 2. Solução

**Meu Mercadim** é um app Android de lista de mercado feita **durante** a compra:

- **Entrada em uma linha:** cada item é digitado num único campo de texto, seguindo um padrão simples (`arroz, 2, 10.90, 1kg`). O app interpreta a linha, valida e calcula os totais.
- **Controle em tempo real:** total da compra e orçamento atualizados a cada item.
- **Histórico e dashboard:** calendário de compras, locais, gastos por período, produtos mais caros e mais recorrentes, e comparação de preços entre mercados e ao longo do tempo.

## 3. Diferenciais

1. Um item = uma linha de texto. Sem formulários.
2. Funciona offline, porque o mercado costuma ter sinal ruim.
3. O local da compra é registrado automaticamente.
4. Os dados viram informação: preço por local, preço ao longo do tempo e economia com promoções.

## 4. Público e contexto

- **Usuário:** o próprio autor (uso pessoal, usuário único).
- **Contexto de uso:** em pé, no corredor do mercado, com uma mão ocupada, às vezes sem internet.
- **Objetivo secundário:** projeto de **portfólio**. O código, a documentação e o processo devem demonstrar boas práticas de engenharia de software.

## 5. Objetivos e indicadores de sucesso

| Objetivo | Indicador |
|---|---|
| Registro rápido | Adicionar um item completo em menos de 10 segundos de digitação |
| Confiabilidade | Nenhum item perdido sem internet; sincronização automática ao reconectar |
| Controle de gastos | Total e orçamento sempre visíveis durante a compra |
| Informação útil | Responder em até 2 toques: "quanto gastei esta semana?" |

## 6. Escopo

### Dentro do escopo
- Lista de compra com entrada por linha única: adicionar, editar, excluir, buscar, filtrar e ordenar.
- Descontos, com motivo e preço original.
- Ciclo da compra: planejada → em andamento → finalizada.
- Orçamento por compra, com alertas.
- Locais com geolocalização, editáveis.
- Calendário e histórico de compras.
- Dashboard de gastos e preços.
- Login com Google, dados na nuvem e modo offline.
- Interface em português (pt-BR) e inglês (en).

### Fora do escopo (por enquanto)
- iOS.
- Compartilhar a lista com outras pessoas ou uso multiusuário.
- Categorias de produtos. Ideia futura: categorização automática, sem digitação.
- Leitura de código de barras, nota fiscal ou QR Code da NFC-e.
- Juntar manualmente variantes de produto ("arroz tio joão" = "arroz").
- Publicação na Play Store (opcional, decidir na Fase 5).

## 7. Restrições

- **Plataforma:** Android.
- **Tecnologia:** React Native (app) e Firebase (backend).
- **Idioma do código:** todo o código, identificadores, comentários e commits em **inglês**. A documentação de produto está em português.
- **Internacionalização:** nenhum texto da interface fixo no código.
- **Custo:** usar apenas recursos gratuitos ou dentro da cota grátis dos serviços.

## 8. Identidade visual

Referência: estilo do app "Mind&Me" (imagem enviada pelo autor).

- **Paleta pastel:** rosa antigo, pêssego, creme, azul-céu claro.
- **Fundos:** textura de aquarela e céu com nuvens.
- **Cards:** brancos/creme, cantos bem arredondados e sombra suave.
- **Tipografia:** sem serifa, limpa, títulos grandes.
- **Mascote:** uma sacolinha de compras com rostinho que reage ao orçamento (feliz dentro dele, preocupada quando passa).
- **Ilustrações:** desenhadas **em código (canvas)**. Não usamos imagens prontas.

## 9. Roadmap

| Fase | Entrega |
|---|---|
| 0 | Documentação e design: requisitos, domínio, telas, arquitetura, identidade visual |
| 1 (MVP) | Parser da linha, lista, total, editar/excluir/buscar/filtrar/ordenar, orçamento, i18n. Firestore com cache offline e login anônimo ([ADR 0008](adr/0008-login-anonimo-na-fase-1.md)) |
| 2 | Login Google, vinculando a conta anônima (sem migrar dados) |
| 3 | Ciclo completo da compra, locais com GPS, calendário e histórico |
| 4 | Dashboard essencial e comparação de preços |
| 5 | Extras do dashboard, polimento, README de portfólio, build de release |

## 10. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Offline com Firebase no React Native: o SDK JS tem persistência limitada | Alto | Avaliar React Native Firebase (SDK nativo) no ADR de Expo × RN puro |
| Nome do mercado pelo GPS exige Google Places API (paga após a cota) | Médio | O usuário nomeia o local na 1ª visita e o app reconhece pelas coordenadas nas próximas |
| A sintaxe da linha ser difícil de lembrar | Médio | Mostrar o padrão nas mensagens de erro e um exemplo como placeholder do campo |
| Escopo crescer (projeto sem prazo) | Médio | Roadmap em fases, cada fase entregando um app utilizável |
| Nomes digitados de forma diferente atrapalharem a comparação de preços | Médio | Normalização do nome (RN10). Fusão manual de variantes como evolução |

## 11. Premissas

- O usuário tem conta Google.
- O aparelho tem GPS. Sem permissão de localização, o app continua funcionando e o local é escolhido à mão.
- A moeda é sempre o real (BRL).
