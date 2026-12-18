# Registros de Decisões de Arquitetura (ADR)

Cada ADR registra **uma** decisão técnica: o contexto, as opções avaliadas, a escolha e as consequências. Um ADR aceito não é apagado. Se a decisão mudar, um novo ADR o substitui, e o antigo recebe o status "Substituído por ADR xxxx".

**Status possíveis:** Proposto · Aceito · Rejeitado · Substituído

| # | Decisão | Status |
|---|---|---|
| [0001](0001-biblioteca-de-desenho.md) | Biblioteca de desenho das ilustrações: React Native Skia | Aceito |
| [0002](0002-expo-com-dev-build.md) | Expo com *development build* (não React Native puro) | Aceito |
| [0003](0003-firebase-sdk-nativo.md) | Firebase com SDK nativo (React Native Firebase) | Aceito |
| [0004](0004-modelo-de-dados-firestore.md) | Modelo de dados: itens dentro da compra; estatísticas calculadas no aparelho | Aceito |
| [0005](0005-gerenciamento-de-estado.md) | Estado: escuta do Firestore + Zustand | Aceito |
| [0006](0006-internacionalizacao.md) | Internacionalização: i18next + `Intl` | Aceito |
| [0007](0007-icones.md) | Ícones: Lucide | Aceito |
| [0008](0008-login-anonimo-na-fase-1.md) | Firebase desde a Fase 1, com login anônimo | Aceito |
| [0009](0009-ferramentas-de-teste.md) | Ferramentas de teste: Jest, fast-check, Testing Library, emulador do Firebase, Maestro | Aceito |
| [0010](0010-variantes-e-distribuicao.md) | Variantes dev/produção; release no EAS e entrega pelo Firebase App Distribution | Aceito |

**Próximos ADRs previstos:**
- Biblioteca de gráficos (Fase 4).
