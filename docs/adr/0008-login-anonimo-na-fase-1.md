# ADR 0008 · Firebase desde a Fase 1, com login anônimo

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** [roadmap](../01-visao.md#9-roadmap), ADR 0003, ADR 0004, RF37

## Contexto

O roadmap previa a Fase 1 com **dados locais** e o Firebase só na Fase 2. Isso exigiria:
1. escolher e implementar um armazenamento local provisório; e
2. **migrar** esses dados para o Firestore na Fase 2.

Ou seja, trabalho jogado fora e um ponto de risco de perda de dados.

## Decisão

Usar o **Firestore desde a Fase 1**, com **login anônimo** do Firebase. O usuário não vê tela de login; o app cria uma conta anônima no primeiro uso.

Na Fase 2, ao entrar com Google, a conta anônima é **vinculada** à conta Google (*account linking*): o `uid` continua o mesmo e **nenhum dado precisa ser migrado**.

## Consequências

- ✅ Um único armazenamento desde o início; offline-first já na Fase 1.
- ✅ A Fase 2 vira "adicionar o botão de login + vincular conta", não "trocar o banco".
- ⚠️ O login anônimo precisa de internet **no primeiro uso**, uma vez. É a mesma restrição já aceita para o login Google (UC12).
- ⚠️ Se o app for desinstalado antes de vincular ao Google, os dados anônimos se perdem. Aceitável na Fase 1 (uso pessoal, fase de testes).
- 📝 **Muda o roadmap:** Fase 1 = Firestore + login anônimo; Fase 2 = login Google + vínculo de conta.
