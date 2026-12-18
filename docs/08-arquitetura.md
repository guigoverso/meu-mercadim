# 08 · Arquitetura

Como o app é construído: tecnologias, partes, camadas, fluxos de dados e o funcionamento offline. As escolhas técnicas estão justificadas nos [ADRs](adr/README.md).

---

## 1. Stack

| Camada | Tecnologia | ADR |
|---|---|---|
| Linguagem | TypeScript (modo `strict`) | n/a |
| Plataforma | React Native via **Expo** (*development build*) | [0002](adr/0002-expo-com-dev-build.md) |
| Navegação | Expo Router | [0002](adr/0002-expo-com-dev-build.md) |
| Backend | Firebase: **Auth** (anônimo → Google) + **Firestore** com cache offline | [0003](adr/0003-firebase-sdk-nativo.md), [0008](adr/0008-login-anonimo-na-fase-1.md) |
| SDK do Firebase | React Native Firebase (nativo) | [0003](adr/0003-firebase-sdk-nativo.md) |
| Modelo de dados | Compra com itens embutidos; estatísticas calculadas no aparelho | [0004](adr/0004-modelo-de-dados-firestore.md) |
| Estado | Escuta do Firestore (*hooks*) + Zustand (interface) | [0005](adr/0005-gerenciamento-de-estado.md) |
| Ilustrações | React Native Skia + Reanimated | [0001](adr/0001-biblioteca-de-desenho.md) |
| Ícones | Lucide (`lucide-react-native` + `react-native-svg`) | [0007](adr/0007-icones.md) |
| Idiomas | i18next + react-i18next + expo-localization + `Intl` | [0006](adr/0006-internacionalizacao.md) |
| Localização | `expo-location`: GPS, permissão e endereço pelo geocoder do aparelho (gratuito) | RN13 |
| Gráficos (Fase 4) | Candidato: Victory Native (desenha com Skia). Decidir na Fase 4 | n/a |
| Qualidade | ESLint, Prettier, Jest, fast-check, React Native Testing Library, emulador do Firebase, Maestro | [0009](adr/0009-ferramentas-de-teste.md), [09-testes](09-plano-de-testes.md) |

---

## 2. Contexto (C4 · nível 1)

Quem usa o sistema e com o que ele conversa.

```mermaid
flowchart LR
    U(("👤 Usuário<br/>(comprador)"))
    APP["📱 Meu Mercadim<br/>App Android"]
    FB["☁️ Firebase<br/>Auth + Firestore"]
    G["🔑 Google<br/>Login"]
    GEO["📍 Android<br/>GPS + Geocoder"]

    U -- "digita itens, consulta gastos" --> APP
    APP -- "lê/grava dados, sincroniza" --> FB
    APP -- "login com conta Google" --> G
    APP -- "posição e endereço" --> GEO
```

---

## 3. Contêineres (C4 · nível 2)

O que roda no celular e o que roda na nuvem.

```mermaid
flowchart TB
    subgraph PHONE["📱 Celular Android"]
        direction TB
        UI["Interface<br/>React Native + Expo Router<br/>Skia (ilustrações), Lucide (ícones)"]
        LOGIC["Lógica de domínio<br/>TypeScript puro<br/>(parser, cálculos, regras)"]
        REPO["Repositórios<br/>(acesso a dados)"]
        CACHE[("Cache do Firestore<br/>em disco<br/>= banco local")]
        AUTHN["Firebase Auth<br/>(sessão)"]
        LOC["expo-location"]
        UI --> LOGIC
        UI --> REPO
        REPO --> LOGIC
        REPO --> CACHE
        UI --> AUTHN
        UI --> LOC
    end

    subgraph CLOUD["☁️ Firebase"]
        FS[("Cloud Firestore")]
        AUTH["Firebase Authentication"]
        RULES["Regras de segurança"]
    end

    CACHE <-. "sincronização automática<br/>(quando há internet)" .-> FS
    AUTHN <-. "login / tokens" .-> AUTH
    FS --- RULES
```

**Ponto central:** a interface **nunca espera a rede**. Lê e grava no cache local do Firestore, e o SDK sincroniza com a nuvem em segundo plano (RNF01, UC14).

---

## 4. Camadas

```mermaid
flowchart TB
    APP["app/<br/>rotas (Expo Router)"] --> FEAT["features/<br/>telas, componentes e hooks<br/>por funcionalidade"]
    FEAT --> UIK["ui/<br/>design system: tokens,<br/>componentes, ilustrações"]
    FEAT --> I18N["i18n/<br/>textos e formatação"]
    FEAT --> DATA["data/<br/>repositórios Firestore,<br/>auth, localização"]
    FEAT --> DOM["domain/<br/>TypeScript puro"]
    DATA --> DOM
    UIK --> I18N
```

**Regra de dependência:** as setas apontam para dentro. O **`domain/` não importa nada** de React, Firebase ou Expo: é TypeScript puro, 100% testável sem emulador. O ESLint vai garantir essa regra (`no-restricted-imports`).

| Camada | Responsabilidade | Exemplos |
|---|---|---|
| `domain/` | Regras de negócio e cálculos. Define as **interfaces** dos repositórios (portas) | `parseEntryLine`, `toEntryLine`, `normalizeName`, `lineTotalCents`, `nextBudgetAlertLevel`, `moodFor`, `startPurchase` (máquina de estados), `nearestPlace`, `periodRange`, `spendingStats` |
| `data/` | Implementa as interfaces com Firestore e Expo; converte documentos ↔ entidades | `FirestorePurchaseRepository`, `FirestorePlaceRepository`, `AuthService`, `LocationService` |
| `ui/` | Design system: tokens do [guia de estilos](design/README.md), componentes base, mascote | `tokens.ts`, `Button`, `Sheet`, `Popup`, `Mascot`, `WatercolorShape` |
| `i18n/` | Traduções e formatação via `Intl` | `locales/pt-BR/list.json`, `formatMoney`, `formatMeasure` |
| `features/` | Telas e lógica de interface de cada área | `list/`, `purchase/`, `places/`, `history/`, `dashboard/`, `settings/`, `auth/` |
| `app/` | Rotas e layout de navegação | `(tabs)/index.tsx`, `(tabs)/history.tsx`, `purchase/[id].tsx` |

### 4.1 Estrutura de pastas

```
meu-mercadim/
├─ app/                        # rotas (Expo Router)
│  ├─ (tabs)/                  # Lista, Histórico, Dashboard, Ajustes
│  ├─ purchase/[id].tsx        # T10 Detalhe da compra
│  ├─ product/[name].tsx       # T12 Detalhe do produto
│  └─ _layout.tsx
├─ src/
│  ├─ domain/
│  │  ├─ entry-line/           # parser e formatter da linha (+ testes)
│  │  ├─ purchase/             # entidade, cálculos, máquina de estados, orçamento
│  │  ├─ place/                # distância, local mais próximo
│  │  ├─ stats/                # períodos e estatísticas do dashboard
│  │  ├─ money.ts              # centavos (RN16)
│  │  └─ repositories.ts       # interfaces (portas)
│  ├─ data/
│  │  ├─ firebase/             # inicialização, conversores
│  │  ├─ repositories/         # implementações Firestore
│  │  └─ services/             # auth, localização
│  ├─ features/
│  │  ├─ list/                 # T02, T07, T16, T17
│  │  ├─ purchase/             # T03, T04, T06, T08
│  │  ├─ places/               # T05, T14, T15
│  │  ├─ history/              # T09, T10
│  │  ├─ dashboard/            # T11, T12
│  │  ├─ settings/             # T13
│  │  └─ auth/                 # T01
│  ├─ ui/
│  │  ├─ tokens.ts
│  │  ├─ components/
│  │  └─ illustrations/        # mascote e cenas (Skia)
│  └─ i18n/
│     ├─ locales/{pt-BR,en}/   # um JSON por funcionalidade (list.json, settings.json…)
│     └─ format.ts
├─ firebase/
│  ├─ firestore.rules
│  └─ firestore.indexes.json
├─ docs/
└─ app.config.ts
```

---

## 5. Fluxos principais

### 5.1 Adicionar item (UC01), funcionando offline

```mermaid
sequenceDiagram
    actor U as Usuário
    participant L as Tela Lista (T02)
    participant D as domain
    participant R as PurchaseRepository
    participant C as Cache Firestore (disco)
    participant F as Firestore (nuvem)

    U->>L: digita "arroz, 2, 10.90, 1kg" e confirma
    L->>D: parseEntryLine(texto)
    alt erro
        D-->>L: ParseError (código)
        L-->>U: mensagem + texto continua no campo
    else válido
        D-->>L: ParsedEntry
        L->>R: addItem(purchaseId, entry)
        R->>D: nextBudgetAlertLevel(compra com o novo item)
        R->>C: update(items.<id>, budgetAlertLevel)
        C-->>L: onSnapshot (na hora, mesmo offline)
        L-->>U: item na lista, total e mascote atualizados
        Note over C,F: quando houver internet
        C--)F: envia a escrita pendente
        F--)C: confirma
    end
```

A interface é atualizada pelo `onSnapshot` do cache local, **antes** de qualquer resposta da rede.

### 5.2 Iniciar compra com local (UC07)

```mermaid
sequenceDiagram
    actor U as Usuário
    participant S as Painel Iniciar (T04)
    participant LS as LocationService
    participant D as domain
    participant PR as PlaceRepository
    participant R as PurchaseRepository

    U->>S: Iniciar compra
    S->>R: existe compra inProgress?
    R-->>S: não
    par posição em paralelo
        S->>LS: getCurrentPosition (com tempo limite)
    and usuário pode seguir
        U->>S: (pode tocar em "Começar" a qualquer momento)
    end
    LS-->>S: coordenadas
    S->>PR: listar locais
    S->>D: nearestPlace(coordenadas, locais, 200 m)
    alt local próximo
        D-->>S: Mercado X
    else nenhum
        S->>LS: reverseGeocode (se online)
        LS-->>S: endereço ou indisponível
    end
    U->>S: confirma local e orçamento
    S->>D: startPurchase(compra, agora, local)
    D-->>S: compra inProgress (ou erro de regra)
    S->>R: salvar
```

### 5.3 Login: anônimo (Fase 1) → Google (Fase 2)

```mermaid
sequenceDiagram
    participant A as App
    participant AU as Firebase Auth
    participant G as Google

    Note over A,AU: Fase 1: primeiro uso
    A->>AU: signInAnonymously()
    AU-->>A: uid = abc (anônimo)
    Note over A: dados gravados em users/abc

    Note over A,G: Fase 2: usuário toca "Entrar com Google"
    A->>G: login Google
    G-->>A: credencial
    A->>AU: linkWithCredential(credencial)
    AU-->>A: uid = abc (agora ligado ao Google)
    Note over A: os mesmos dados, sem migração
```

Se a conta Google já estiver ligada a **outro** uid (ex.: celular novo), o app entra direto nessa conta. Os dados anônimos do celular atual, se houver, são descartados com aviso.

---

## 6. Dados e segurança

Estrutura completa no [ADR 0004](adr/0004-modelo-de-dados-firestore.md). Resumo: `users/{uid}`, com as subcoleções `places` e `purchases`, e os itens embutidos em cada compra.

**Regras de segurança (esboço):**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function isOwner(uid) { return request.auth != null && request.auth.uid == uid; }

    match /users/{uid} {
      allow read, write: if isOwner(uid);

      match /places/{placeId} {
        allow read, delete: if isOwner(uid);
        allow create, update: if isOwner(uid)
          && request.resource.data.name is string
          && request.resource.data.name.size() > 0;
      }

      match /purchases/{purchaseId} {
        allow read, delete: if isOwner(uid);
        allow create, update: if isOwner(uid)
          && request.resource.data.status in ['planned', 'inProgress', 'completed']
          && request.resource.data.budgetAlertLevel in ['none', 'warning', 'exceeded']
          && (request.resource.data.budgetCents == null
              || (request.resource.data.budgetCents is int && request.resource.data.budgetCents > 0));
      }
    }
  }
}
```

- **Onde vivem as regras de negócio:** no **domínio**, no aparelho. As regras do Firestore são a **segunda barreira**: garantem dono, tipos e valores válidos, não o fluxo completo.
- **"Uma compra em andamento por vez"** (RN14) é garantida pelo domínio, não pelas regras. O Firestore não consegue verificar isso sem consultar outros documentos, e com um único usuário o risco é baixo.
- As regras terão **testes automatizados** no emulador do Firebase.

---

## 7. Offline e sincronização

| Situação | Comportamento |
|---|---|
| Primeiro uso, sem internet | Tela pedindo conexão (login anônimo precisa de rede uma vez) |
| Sem internet, durante a compra | Tudo funciona: o cache local é lido e gravado; o ícone ☁↑ indica pendências |
| App fechado com pendências | As escritas ficam no disco e são enviadas ao reabrir com internet |
| Mesmo dado alterado em 2 aparelhos | Última escrita vence **por campo** (`items.<id>`); itens diferentes não conflitam |
| Endereço de local pendente | Resolvido quando a conexão volta (UC15) |
| Cache | Padrão do Firestore (100 MB): comporta décadas de compras no volume previsto |

**Indicador de sincronização:** o app observa se há escritas pendentes (`metadata.hasPendingWrites` nos snapshots) para mostrar ☁ ou ☁↑.

---

## 8. Ambientes, build e qualidade

| Tema | Decisão |
|---|---|
| Projetos Firebase | Um projeto (`meu-mercadim`) para uso real + **Emulator Suite** local para desenvolvimento e testes |
| Builds | *Development build* local (`expo run:android`). Release: APK/AAB local ou via EAS Build |
| Segredos | `google-services.json` fora do repositório; um arquivo de exemplo versionado |
| Tipos | TypeScript `strict`; sem `any` no domínio |
| Padrão de código | ESLint + Prettier; nomes e comentários em inglês (RNF03); *Conventional Commits* |
| Testes | Domínio: Jest (unitários). Interface: React Native Testing Library. Regras: emulador. Detalhes no doc 09 |
| CI | GitHub Actions: *typecheck*, lint e testes a cada *push*/PR |
| Erros em produção | Fora do escopo por enquanto. Candidato na Fase 5: Firebase Crashlytics |

### 8.1 Build Android no Windows (máquina de desenvolvimento)

Passos que se mostraram necessários para o *development build* local:

| Item | Configuração |
|---|---|
| Java | `JAVA_HOME` = JDK do Android Studio (`C:\Program Files\Android\Android Studio\jbr`). O `java` do sistema (1.8) é antigo demais |
| Android SDK | `ANDROID_HOME` = `%LOCALAPPDATA%\Android\Sdk` |
| Caminhos longos | `LongPathsEnabled = 1` no Windows e `git config --global core.longpaths true` |
| CMake/ninja | O CMake 3.22.1 padrão traz o ninja 1.10, que falha com caminhos longos no C++ (Reanimated, Skia, Screens). Instalar o `cmake/3.31.6` no SDK (ninja 1.12) e, **depois de cada `expo prebuild`**, apontar `cmake.dir=<SDK>\\cmake\\3.31.6` no `android/local.properties` |
| Kotlin | 2.4.0, exigido pelo React Native Firebase; definido no `app.config.ts` via `expo-build-properties` |
| Metro | `metro.config.js` ignora `.claude/` (worktrees das sessões paralelas, cada uma com o próprio `node_modules`), `android/`, `ios/` e `docs/`; sem isso o Metro trava indexando |
| Onde compilar | Pela pasta principal do repositório. Worktrees ficam em caminhos mais fundos; com o CMake novo devem funcionar, mas não foram testadas |
| Variante | O build local é sempre o **Mercadim Dev** (`com.meumercadim.app.dev`, ADR 0010) |
| Aparelho | Celular pelo USB (arm64-v8a). O emulador (x86_64) só se o celular não estiver disponível: ele consome muita memória |

Comandos (Git Bash), a partir da raiz:

```bash
npx expo prebuild --platform android --clean
printf 'sdk.dir=%s\ncmake.dir=%s\\cmake\\3.31.6\n' "$SDK" "$SDK" > android/local.properties   # SDK com barras duplas
(cd android && ./gradlew app:assembleDebug -PreactNativeArchitectures=arm64-v8a)   # x86_64 no emulador
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
npx expo start --dev-client
adb reverse tcp:8081 tcp:8081
adb shell am start -a android.intent.action.VIEW -d "meumercadim-dev://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081" com.meumercadim.app.dev
```

### 8.2 Versão de uso (release)

Gerada no EAS e entregue pelo Firebase App Distribution (ADR 0010):

```bash
npm run distribute -- "O que mudou nesta versão"
```

Pré-requisitos, uma vez: `npx eas-cli login`, `npx firebase login`, a variável de arquivo `GOOGLE_SERVICES_JSON` no ambiente `production` do EAS e o grupo de testadores `owner` no App Distribution.

---

## 9. Requisitos não funcionais × arquitetura

| RNF | Como a arquitetura atende |
|---|---|
| RNF01 Offline-first | Cache nativo do Firestore como banco local; interface reage ao cache (ADR 0003, 0005) |
| RNF02 i18n | i18next + `Intl` centralizado (ADR 0006) |
| RNF03 Código em inglês | Convenção + lint |
| RNF04 Desempenho | Domínio puro e síncrono; escrita local imediata; lista virtualizada (`FlashList` ou `FlatList`) |
| RNF07 Segurança | Regras do Firestore por `uid`, testadas no emulador |
| RNF08 Privacidade | `expo-location` só no UC07, com explicação antes da permissão |
| RNF10 Testabilidade | Domínio sem dependências; repositórios atrás de interfaces (versão em memória nos testes) |
| RNF12 Aparência | Skia + tokens do guia de estilos (ADR 0001) |

---

## 10. Riscos técnicos

| Risco | Mitigação |
|---|---|
| Incompatibilidade de versões (Expo × RN Firebase × Skia) | Fixar versões na criação do projeto; checar a tabela de compatibilidade de cada biblioteca |
| `Intl` incompleto no Hermes (`RelativeTimeFormat`, `formatRange`) | Verificar no início; *polyfills* do FormatJS se preciso (ADR 0006) |
| Dashboard lento com muitos anos de dados | Critério de 300 ms e plano B com resumos mensais (ADR 0004) |
| Perda de dados anônimos antes do vínculo Google | Aceito na Fase 1; Fase 2 vem logo depois (ADR 0008) |
| Login Google exige SHA-1 do app configurado no Firebase | Documentar no passo "Contas e serviços" |
