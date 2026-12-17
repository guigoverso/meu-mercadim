# ADR 0003 · Firebase com SDK nativo (React Native Firebase)

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** RNF01 (offline-first), RF37–RF39, ADR 0002

## Contexto

O requisito mais crítico do app é **funcionar sem internet** dentro do mercado (RNF01) **sem perder dados**, inclusive se o app for fechado antes de reconectar.

## Opções

| | A. Firebase JS SDK (`firebase`) | B. React Native Firebase (`@react-native-firebase/*`) |
|---|---|---|
| Como funciona | SDK web rodando no JavaScript | Ponte para os SDKs nativos Android/iOS |
| Cache offline persistente do Firestore | ⚠️ O cache persistente do SDK web depende de IndexedDB, que não existe no React Native. Na prática, cache **em memória**: escritas offline se perdem se o app for fechado | ✅ Nativo, em disco, **ligado por padrão**. Escritas offline sobrevivem ao fechamento do app |
| Login Google | ⚠️ Fluxo via navegador | ✅ Integração nativa (com a biblioteca de Google Sign-In) |
| Expo Go | ✅ Funciona | ❌ Exige *development build* (já decidido no ADR 0002) |
| Desempenho | ⚠️ Tudo na thread do JS | ✅ Rede e cache em código nativo |

## Decisão

**B. React Native Firebase**, com os módulos `app`, `auth` e `firestore`, e Google Sign-In para o login.

## Consequências

- ✅ O cache offline do Firestore passa a ser o **banco local do app**: lê e grava sem internet e sincroniza sozinho (UC14).
- ✅ A "fila de pendências" do UC14 é a do próprio Firestore; não precisamos escrever sincronização.
- ❌ Depende do ADR 0002 (*development build*).
- ⚠️ Configuração: `google-services.json`, impressão digital SHA-1 do app para o login Google. Fica no passo "Contas e serviços".
