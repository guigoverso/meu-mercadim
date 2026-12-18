# ADR 0010 · Variantes do app e distribuição pelo Firebase App Distribution

- **Status:** Aceito (2026-12-18)
- **Data:** 2026-12-18
- **Relacionado a:** ADR 0002, ADR 0003, ADR 0008, [08-arquitetura §8.1](../08-arquitetura.md)

## Contexto

O app é pessoal e fica fora da Play Store por enquanto, mas precisa ser usado no mercado sem o PC: o *development build* só abre conectado ao Metro. Ao mesmo tempo, o desenvolvimento continua no mesmo celular.

Dois problemas:
1. **Instalar e atualizar** uma versão de release no celular sem Play Store.
2. **Conviver** com a versão de desenvolvimento. As duas versões são assinadas com chaves diferentes, e o Android não instala uma por cima da outra com o mesmo identificador. Trocar de versão exigiria desinstalar o app, o que apaga a conta anônima e os dados locais ainda não sincronizados (ADR 0008).

## Opções consideradas

**Distribuição**
| Opção | A favor | Contra |
|---|---|---|
| **Firebase App Distribution** | Grátis; já usamos o Firebase; convite por e-mail, App Tester avisa de novas versões; histórico com notas | Instalação por "fontes desconhecidas" na primeira vez |
| Link de instalação do EAS | Sem serviço extra | Sem aviso de atualização; outro painel |
| Copiar o APK pelo cabo | Nenhuma configuração | Manual; depende do PC |
| Play Store (teste interno) | Atualização automática | Conta de desenvolvedor paga e revisão; exagero agora |

**Build e chave de assinatura**
| Opção | A favor | Contra |
|---|---|---|
| **EAS Build na nuvem** | A Expo gera e guarda a chave; *versionCode* automático; não pesa no PC | Conta na Expo; fila no plano grátis |
| Gradle local + *keystore* no PC | Sem conta; rápido | Perder o arquivo da chave impede atualizações; backup manual |
| `eas build --local` | Chave no EAS, build no PC | Não é suportado no Windows |

## Decisão

1. **Duas variantes**, escolhidas por `APP_VARIANT` no `app.config.ts`:

| | Desenvolvimento (padrão local) | Produção |
|---|---|---|
| Nome | Mercadim Dev | Meu Mercadim |
| Pacote | `com.meumercadim.app.dev` | `com.meumercadim.app` |
| *Scheme* | `meumercadim-dev` | `meumercadim` |
| Quando | Metro, `expo prebuild` e Gradle locais | `APP_VARIANT=production` (perfil `production` do EAS) |

   O desenvolvimento é o padrão para não exigir variável de ambiente no Windows. As duas variantes são apps distintos no Firebase do mesmo projeto, então cada uma tem **a própria conta anônima e os próprios dados**. O `google-services.json` local contém os dois apps.
2. **Build de release no EAS na nuvem** (`eas.json`, perfil `production`): APK, `appVersionSource: remote` e `autoIncrement`. A chave de assinatura é gerada e guardada pelo EAS. O `google-services.json` chega ao build pela variável de arquivo `GOOGLE_SERVICES_JSON` (ambiente `production` do EAS), porque não vai para o Git.
3. **Entrega pelo Firebase App Distribution** para o grupo de testadores `owner`. O script `npm run distribute -- "notas"` compila no EAS, baixa o APK em `dist/` e o envia com as notas.

## Consequências

- ✅ Usar o app no mercado sem o PC e receber atualizações com um toque, sem perder dados.
- ✅ Desenvolver no mesmo celular sem mexer na versão de uso.
- ✅ A chave de assinatura não depende de um arquivo no PC.
- ⚠️ Uma conta na Expo passa a fazer parte do projeto.
- ⚠️ Na Fase 2 (login Google), as impressões SHA-1 das chaves **das duas variantes** (a de debug local e a do EAS) precisam ser cadastradas nos apps correspondentes do Firebase.
- ⚠️ O plano grátis do EAS tem fila e limite mensal de builds; para mudanças só de JavaScript, a versão de desenvolvimento com o Metro continua sendo o caminho do dia a dia.
