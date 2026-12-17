# ADR 0002 · Expo com *development build*

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** RNF01, RNF11, ADR 0001, ADR 0003

## Contexto

O app é React Native para Android. Há dois caminhos de projeto:
- **Expo:** ferramentas, módulos prontos e geração automática das pastas nativas.
- **React Native "puro":** pastas `android/` mantidas à mão.

Duas dependências pesam na escolha. O Firebase nativo (ADR 0003) precisa de código nativo, e o Skia (ADR 0001) também.

## Opções

| | A. Expo + *development build* | B. React Native puro |
|---|---|---|
| Código nativo próprio (Firebase, Skia) | ✅ Via *config plugins*; as pastas nativas são geradas (`expo prebuild`) | ✅ Direto |
| Manutenção das pastas `android/` | ✅ Geradas, não versionadas | ❌ Manuais; atualizações de versão trabalhosas |
| Módulos prontos (localização, idioma, fontes, criptografia) | ✅ SDK do Expo | ⚠️ Escolher e integrar cada um |
| Navegação | ✅ Expo Router (baseado em arquivos, sobre React Navigation) | React Navigation |
| Build do APK | ✅ Local (`expo run:android`) ou EAS Build (nuvem, plano grátis) | Gradle local |
| Expo Go (app de testes sem build) | ❌ Não serve: o Firebase nativo não está nele | ➖ |

## Decisão

**A. Expo com *development build*** (Continuous Native Generation): as pastas nativas não ficam no repositório e são geradas a partir do `app.config.ts`.

- Navegação com **Expo Router**.
- Builds locais durante o desenvolvimento; EAS Build para a versão de release, se for conveniente.

## Consequências

- ✅ Menos código nativo para manter; atualizar o React Native vira atualizar o SDK do Expo.
- ✅ Recomendado pela documentação oficial do React Native para projetos novos.
- ❌ Expo Go não funciona. É preciso instalar um *development build* no celular ou emulador uma vez (e de novo quando mudar uma dependência nativa).
- ⚠️ Versões exatas (SDK do Expo, React Native) serão fixadas na criação do projeto, conferindo a compatibilidade com React Native Firebase e Skia.
