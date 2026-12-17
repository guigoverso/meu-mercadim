# ADR 0005 · Gerenciamento de estado

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** ADR 0003, ADR 0004

## Contexto

O estado do app tem duas naturezas:
- **Dados persistentes** (compras, locais, preferências). Moram no Firestore, que já tem cache local, atualização otimista e escuta em tempo real (`onSnapshot`).
- **Estado de interface** (texto do campo, item em edição, busca, filtro, painel aberto). Efêmero e local.

## Opções

| | A. Redux Toolkit / RTK Query | B. TanStack Query | C. Escuta do Firestore + Zustand |
|---|---|---|---|
| Dados do Firestore | ⚠️ Duplica o cache do Firestore | ⚠️ Feito para requisições, não para escuta em tempo real; duplica cache | ✅ O Firestore **é** a fonte da verdade; *hooks* assinam `onSnapshot` |
| Estado de interface | ✅ | ➖ Não cobre | ✅ Zustand: pequeno, sem boilerplate |
| Complexidade | ❌ Alta | ⚠️ Média | ✅ Baixa |

## Decisão

**C.** Dados persistentes via *hooks* que assinam o Firestore pelos **repositórios** (ex.: `useCurrentPurchase()`, `usePurchasesInRange()`), sem cópia em outro *store*. Estado de interface com **Zustand**, um *store* pequeno por funcionalidade.

## Consequências

- ✅ Uma fonte da verdade; offline e sincronização "de graça".
- ✅ A interface reage na hora a escritas offline (o `onSnapshot` dispara com o cache local).
- ⚠️ Os *hooks* precisam cancelar a escuta ao desmontar. Isso fica padronizado num utilitário.
