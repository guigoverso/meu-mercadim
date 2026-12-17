# ADR 0004 · Modelo de dados no Firestore

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** [05-dominio](../05-dominio.md) (agregados), RN08, RN16, UC11, UC14

## Contexto

O Firestore guarda **documentos** em **coleções**. Duas perguntas:
1. Os itens de uma compra ficam **dentro** do documento da compra ou numa **subcoleção**?
2. As estatísticas (dashboard) são **calculadas na hora** ou guardadas como **resumos prontos**?

**Volume estimado:** ~2 compras/semana × ~30 itens dá ~100 compras e ~3.000 itens por ano. Cada compra com itens ocupa ~5–10 KB. Um ano inteiro cabe em ~1 MB de cache.

## Opções (itens)

| | A. Itens dentro da compra (mapa `items`) | B. Subcoleção `items` |
|---|---|---|
| Combina com o agregado do domínio | ✅ Compra + itens = 1 documento | ⚠️ Agregado espalhado em N documentos |
| Total, orçamento e alerta atualizados juntos | ✅ Uma escrita atômica, mesmo offline | ⚠️ Exige *batch* de vários documentos |
| Editar um item | ✅ Atualiza só `items.<id>` (caminho de campo) | ✅ Atualiza um documento |
| Leituras para abrir uma compra | ✅ 1 | ⚠️ 1 + N |
| Limite de tamanho | ⚠️ 1 MB por documento (~5.000 itens: muito além do uso real) | ✅ Sem limite prático |
| Consultar um produto em todas as compras | ⚠️ Ler as compras e filtrar no app | ✅ Consulta de grupo de coleções |

## Decisão

1. **Itens dentro da compra, como mapa `items: { [itemId]: Item }`.** A ordem vem do campo `position`. Editar um item atualiza só `items.<itemId>`, então conflitos ficam isolados por item, não pela compra inteira.
2. **Estatísticas calculadas na hora, no aparelho**, a partir das compras finalizadas do período, usando funções puras do domínio. Com o volume estimado, isso é ler poucas dezenas de documentos do cache local.
3. **Revisão:** se calcular o dashboard passar de **300 ms** num aparelho médio (medido na Fase 4), adotamos resumos mensais pré-calculados (`users/{uid}/stats/{yyyy-mm}`).

## Estrutura

```
users/{uid}
  ├─ displayName, preferences { language, weekStartsOn }, createdAt
  ├─ places/{placeId}
  │    name, coordinates { latitude, longitude } | null,
  │    address | null, addressStatus, createdAt, updatedAt
  └─ purchases/{purchaseId}
       status, placeId | null, budgetCents | null, budgetAlertLevel,
       createdAt, startedAt | null, completedAt | null, updatedAt,
       items {
         [itemId]: { name, normalizedName, quantity, unitPriceCents | null,
                     discount { reason, originalPriceCents } | null,
                     measure { amount, unit } | null,
                     position, createdAt, updatedAt }
       }
```

- **IDs** gerados no aparelho: `doc().id` para documentos e UUID para itens. Funciona offline.
- **Datas que o usuário vê** (`startedAt`, `completedAt`) usam o **relógio do aparelho**, que está correto mesmo offline. `updatedAt` usa o horário do servidor.
- **Totais não são gravados.** São sempre derivados (invariante 11 do domínio).

## Consequências

- ✅ O modelo físico espelha o domínio: um agregado = um documento.
- ✅ Simples de sincronizar e de proteger com regras.
- ❌ "Histórico de preço de um produto" lê todas as compras finalizadas. Aceitável no volume previsto; o critério de revisão está definido acima.
