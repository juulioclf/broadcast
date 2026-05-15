# 📡 Broadcast SAAS

Plataforma SAAS de envio de mensagens broadcast com suporte a múltiplos clientes, conexões, contatos e agendamento de mensagens.

## Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Material UI + TailwindCSS
- **Backend**: Firebase (Auth + Firestore + Cloud Functions v2)
- **Estado**: Zustand
- **Paradigma**: Funcional (sem orientação a objeto)

---

## Estrutura de Pastas

```
broadcast-saas/
├── web/                          # Frontend React
│   └── src/
│       ├── components/           # Componentes React
│       │   ├── auth/             # Login/cadastro
│       │   ├── connections/      # CRUD de conexões
│       │   ├── contacts/         # CRUD de contatos
│       │   ├── messages/         # CRUD de mensagens
│       │   └── layout/           # Layout principal (sidebar)
│       ├── hooks/                # Custom hooks
│       │   ├── useFirestoreSubscription.ts  # genérico para listeners
│       │   ├── useAuthListener.ts
│       │   ├── useConnections.ts
│       │   ├── useContacts.ts
│       │   └── useMessages.ts
│       ├── services/             # Firebase services (queries + mutations)
│       ├── store/                # Zustand stores
│       ├── types/                # TypeScript types
│       └── utils/                # Tema, formatação
└── functions/                    # Firebase Cloud Functions (v2 API)
    └── src/
        └── index.ts              # Scheduler + callable de mensagens
```

---

## 🚀 Rodar localmente

### 1) Pré-requisitos

```powershell
node -v   # >= 20
npm i -g firebase-tools
```

### 2) Criar projeto Firebase

1. [Firebase Console](https://console.firebase.google.com) → "Adicionar projeto"
2. **Authentication** → Sign-in method → ative **Email/Password**
3. **Firestore Database** → modo produção (as rules deste repo cuidam do resto)
4. **Configurações do projeto → Seus apps → Web (`</>`)** → registre um app e copie o `firebaseConfig`

### 3) Configurar variáveis

**Frontend (`web/.env`):**

```powershell
cd web
copy .env.example .env
```

Preencha `.env` com os valores do `firebaseConfig`:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

**Firebase CLI (`.firebaserc`):**

```powershell
copy .firebaserc.example .firebaserc
```

Edite e troque `your-firebase-project-id` pelo ID do seu projeto Firebase (ou rode `firebase use --add` que ele preenche sozinho).

### 4) Instalar dependências

```powershell
cd web
npm install

cd ..\functions
npm install
```

### 5) Rodar o frontend

```powershell
cd web
npm run dev
```

Abre em `http://localhost:5173`. Crie uma conta, depois conexão → contatos → mensagens.

### 6) (Opcional) Emulators — testar tudo offline

```powershell
cd broadcast-saas
firebase login
firebase use --add               # selecione seu projeto
npm --prefix functions run build
firebase emulators:start
```

UI em `http://localhost:4000`. O scheduler **não dispara automático no emulator** — para validar "agendada → enviada", chame `triggerMessageProcessing` (HTTPS callable) manualmente.

---

## 🧪 Como testar

| Cenário | Validação |
|---|---|
| Cadastro | Cria conta, redireciona para `/connections` |
| SAAS isolation | Duas contas: cada uma só vê os próprios dados |
| CRUD conexão | Criar/editar/excluir — excluir faz **cascade** dos contatos e mensagens |
| CRUD contato | Selecione uma conexão primeiro, depois adicione |
| Mensagem imediata | Vira `Enviada` na hora, com `sentAt` |
| Mensagem agendada | Marque "Agendar envio" + data/hora ≥ +1min → status `Agendada`. No horário, a Cloud Function move para `Enviada` |
| Filtro de mensagens | Toggle "Todas / Enviadas / Agendadas" |
| Realtime | Abra duas abas com a mesma conta — alterações refletem instantaneamente |

---

## ☁️ Deploy

⚠️ **Cloud Functions exige plano Blaze** (pay-as-you-go — gratuito até a quota).

### Deploy completo

```powershell
cd web
npm run build

cd ..
firebase deploy
```

Publica:
- Firestore rules (`firestore.rules`)
- Indexes (`firestore.indexes.json`)
- Cloud Functions (`processScheduledMessages`, `triggerMessageProcessing`)
- Hosting (SPA em `web/dist`)

URL: `https://<seu-projeto>.web.app`

### Deploys parciais

```powershell
firebase deploy --only hosting     # só frontend
firebase deploy --only functions   # só funções
firebase deploy --only firestore   # só rules + indexes
```

---

## 🔐 Modelo de Dados (Firestore)

Coleções na raiz (sem subcoleções), isoladas por `userId`.

### `/connections/{id}`
```json
{
  "userId": "uid",
  "name": "WhatsApp Vendas",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### `/contacts/{id}`
```json
{
  "userId": "uid",
  "connectionId": "id_da_conexao",
  "name": "João Silva",
  "phone": "(11) 99999-9999",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### `/messages/{id}`
```json
{
  "userId": "uid",
  "connectionId": "id_da_conexao",
  "content": "Olá, tudo bem?",
  "contactIds": ["id1", "id2"],
  "status": "scheduled | sent",
  "scheduledAt": "timestamp | null",
  "sentAt": "timestamp | null",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

---

## 🛡️ Segurança

- Rules separadas por operação (`read`/`create`/`update`/`delete`).
- `userId` é imutável (rule `userIdUnchanged` no update).
- Cada usuário só lê/escreve documentos onde `userId == auth.uid`.
- Cloud Functions rodam como admin, mas o callable filtra pelo `userId` autenticado.

---

## ⚙️ Cloud Functions

### `processScheduledMessages`
- Trigger: **Pub/Sub scheduler** a cada 1 minuto (`America/Sao_Paulo`)
- Move mensagens com `status == "scheduled"` e `scheduledAt <= now` para `status == "sent"`.

### `triggerMessageProcessing`
- Trigger: **HTTPS callable**
- Igual ao scheduler, mas filtra pelo `userId` autenticado (útil para testes manuais via emulator).
