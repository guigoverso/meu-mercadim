# Documentação · Meu Mercadim

| # | Documento | Conteúdo | Status |
|---|---|---|---|
| 01 | [Visão](01-visao.md) | Problema, solução, escopo, restrições, identidade visual, roadmap, riscos | ✅ Rascunho |
| 02 | [Requisitos](02-requisitos.md) | RF, RNF e regras de negócio (inclui a sintaxe da linha) | ✅ Rascunho |
| 03 | [Histórias](03-historias.md) | Histórias de usuário com critérios de aceite | ✅ Rascunho |
| 04 | [Glossário](04-glossario.md) | Termos pt ↔ nomes no código (en) | ✅ Rascunho |
| 05 | [Domínio](05-dominio.md) | Modelo de domínio + diagrama de estados da compra | ✅ Rascunho |
| 06 | [Casos de uso](06-casos-de-uso.md) | Fluxogramas dos 15 casos de uso + parser | ✅ Rascunho |
| 07 | [Telas](07-telas.md) | Inventário de telas, navegação, wireframes, diálogos e ilustrações | ✅ Rascunho |
| 08 | [Arquitetura](08-arquitetura.md) | Stack, C4, camadas, pastas, fluxos, segurança, offline | ✅ Rascunho |
| 09 | [Plano de testes](09-plano-de-testes.md) | Estratégia, 148 casos (parser, domínio, regras, interface, E2E, manual), definição de pronto | ✅ Rascunho |
| 10 | [Guia de código](10-guia-de-codigo.md) | Idioma, nomes, TypeScript, camadas, React, i18n, Git (branches, commits, PRs, issues) | ✅ Rascunho |
| 11 | [Plano de desenvolvimento](11-plano-de-desenvolvimento.md) | Grafo de dependências das issues, ondas em paralelo, regras para worktrees | ✅ Rascunho |
| — | [`design/`](design/README.md) | Guia de estilos: tokens, mascote, componentes, voz e tom, formatação, ícones, movimento, layout, acessibilidade + [prévia visual](design/preview.html) | ✅ Rascunho |
| — | [`adr/`](adr/README.md) | Registros de decisões técnicas | ✅ 9 aceitos |

## Próximos passos

1. **Revisar** os documentos 05 a 07.
2. ~~Telas (07)~~ ✅
3. ~~ADR 0001 (biblioteca de desenho)~~ ✅ Skia
4. ~~Design~~ ✅ (revisar a prévia)
5. ~~Arquitetura (08)~~ ✅ ADRs 0002–0008 aceitos
6. ~~Plano de testes (09)~~ ✅ ADR 0009 aceito
7. **Contas, com o autor:** projeto no Firebase e login Google ativado.
8. ~~Repositório~~ ✅ GitHub público (MIT), 5 milestones e 33 issues com dependências · lint e CI entram com a criação do projeto Expo (issues da Fase 1)

## Pontos "A decidir"

- [x] RN07: aviso `POSSIBLE_DECIMAL_COMMA` com regra fixa: medida sem unidade + preço sem decimais.
- [x] RN12: dia de início da semana configurável (padrão: segunda), RF41.
- [x] RN13: raio de 200 m para sugerir um local salvo (ajustável depois do uso real).
- [x] RN16: dinheiro como inteiro em centavos.
