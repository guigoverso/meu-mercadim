# ADR 0007 · Ícones

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** [guia de estilos §11](../design/README.md#11-iconografia), ADR 0001

## Contexto

O guia de estilos pede ícones em contorno de 2 dp, com pontas arredondadas, numa grade de 24 dp: 21 ícones no total.

## Opções

| | A. Desenhar no Skia | B. Lucide (`lucide-react-native`) |
|---|---|---|
| Estilo do guia | ✅ Sob medida | ✅ É exatamente esse estilo (o guia foi escrito com ele em mente) |
| Esforço | ❌ Desenhar e manter 21+ ícones | ✅ Pronto, centenas de ícones |
| Dependências | ✅ Nenhuma nova | ⚠️ `react-native-svg` |
| Licença | n/a | ✅ ISC (livre) |

## Decisão

**B. Lucide.** Os ícones são interface, não ilustração. O esforço de desenhá-los não traz ganho visível. O Skia fica para o que é marca: mascote e ilustrações.

## Consequências

- ✅ Novos ícones a qualquer momento, no mesmo estilo.
- ⚠️ Duas bibliotecas gráficas no app: Skia (ilustrações) e SVG (ícones). Aceitável: ambas são padrão no ecossistema e o SVG é leve.
