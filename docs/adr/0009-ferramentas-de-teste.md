# ADR 0009 · Ferramentas de teste

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** [09-plano-de-testes](../09-plano-de-testes.md), RNF07, RNF10, ADR 0002, ADR 0003

## Contexto

O [plano de testes](../09-plano-de-testes.md) define 5 níveis: domínio, repositórios, regras de segurança, interface e E2E. Cada nível precisa de uma ferramenta que funcione com Expo, React Native Firebase e TypeScript.

## Decisão

| Nível | Ferramenta | Por quê |
|---|---|---|
| Domínio | **Jest** (preset `jest-expo`) | Padrão do ecossistema React Native/Expo; roda TypeScript; relatório de cobertura |
| Testes de propriedade | **fast-check** | Gera milhares de entradas para o parser e para a máquina de estados; encontra casos de borda que tabelas não pegam |
| Interface | **React Native Testing Library** | Testa pelo que o usuário vê e faz (textos, toques), não por detalhes internos |
| Regras e repositórios | **Firebase Emulator Suite** + `@firebase/rules-unit-testing` | Testa as regras reais sem tocar no projeto de produção |
| E2E | **Maestro** | Fluxos em YAML, simples de escrever e ler; funciona com Android e *development builds* |

## Alternativas descartadas

- **Vitest no lugar do Jest:** mais rápido, mas o suporte a React Native e ao preset do Expo é menos maduro.
- **Detox no lugar do Maestro:** poderoso, mas exige configuração nativa e é mais frágil de manter num projeto solo.

## Consequências

- ✅ O domínio é testado sem emulador nem celular: rápido e determinístico.
- ✅ As regras do Firestore têm teste próprio, cumprindo o RNF07.
- ⚠️ Os testes de repositório e de regras exigem Java instalado, por causa do emulador do Firebase, na máquina e no CI.
- ⚠️ O E2E roda só localmente por enquanto (§8 do plano).
