# Customer Support Chat

Um chat de suporte ao cliente em tempo real construído com React, TypeScript, Vite e Supabase.

## Features

- 🚀 **Realtime Messaging**: Mensagens entregues instantaneamente via Supabase Realtime
- 👥 **Multi-user Support**: Múltiplos usuários na mesma conversa
- 📱 **Presence Indicators**: Veja quem está online
- ⌨️ **Typing Indicators**: Saiba quando alguém está digitando
- 🔐 **Secure Authentication**: Login/Signup com email
- 📋 **Role-based Access**: Customer vs Agent permissions
- 📄 **Message Pagination**: Carregue histórico de mensagens
- 🎨 **Modern UI**: Interface construída com Tailwind CSS + shadcn/ui

## Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **UI**: Tailwind CSS + shadcn/ui components
- **Routing**: React Router v6
- **Realtime**: Supabase Realtime subscriptions

## Setup

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Conta Supabase

### 1. Criar Projeto

Este projeto já foi criado com Vite + React + TypeScript. Se precisar criar outro:

```bash
npm create vite@latest support-chat -- --template react-ts
cd support-chat
npm install
```

### 2. Instalar Dependências

```bash
# Supabase e outras dependências
npm install @supabase/supabase-js @uidotdev/usehooks react-router-dom

# UI dependencies
npm install class-variance-authority clsx tailwind-merge lucide-react

# Dev dependencies
npm install -D tailwindcss postcss autoprefixer @types/node

# Radix UI components for shadcn/ui
npm install @radix-ui/react-avatar @radix-ui/react-label @radix-ui/react-slot
```

### 3. Configurar Ambiente

1. Copie `.env.example` para `.env`
2. Configure suas variáveis do Supabase

```bash
cp .env.example .env
```

Configure no arquivo `.env`:
```
VITE_SUPABASE_URL=seu_supabase_project_url
VITE_SUPABASE_ANON_KEY=sua_supabase_anon_key
```

### 4. Setup Supabase

1. Crie um novo projeto em [supabase.com/dashboard](https://supabase.com/dashboard)
2. Copie a URL e a ANON KEY para seu `.env`
3. Execute o SQL completo em `sql/schema.sql` no SQL Editor do Supabase

### 5. Habilitar Realtime

No Dashboard Supabase:

1. Vá para **Database** → **Replication**
2. Em **Realtime**, clique em **Add source**
3. Selecione as tabelas: `messages`, `conversations`, `profiles`
4. Clique em **Save**

### 6. Configurar Authentication

1. Vá para **Authentication** → **Settings**
2. Em **Site URL**, adicione: `http://localhost:5173`
3. Em **Redirect URLs**, adicione: `http://localhost:5173/app`
4. Para desenvolvimento, desabilite "Enable email confirmations" em **Authentication** → **Settings** → **Email**

### 7. Criar Usuário Agent

1. Faça signup normalmente na aplicação
2. Vá para **Authentication** → **Users** no dashboard
3. Encontre seu usuário
4. Vá para **Database** → **Table Editor** → **profiles**
5. Edite seu usuário e mude `role` para `'agent'`

### 8. Rodar o Projeto

```bash
npm run dev
```

Acesse `http://localhost:5173`

## Como Usar

### Workflow

**Como Customer:**
1. Faça login/signup
2. Clique no botão "+" para criar nova conversa
3. Digite o assunto e comece a conversar
4. Envie mensagens em tempo real

**Como Agent:**
1. Faça login como usuário com role 'agent'
2. Veja todas as conversas na lista
3. Clique em qualquer conversa para responder
4. Mude o status das conversas (open/pending/closed)

### Features Detalhadas

#### Realtime Messaging
- Mensagens aparecem instantaneamente para todos os participantes
- Subscription via Supabase Realtime
- Automatic scroll para novas mensagens

#### Presence & Typing
- Indicadores de online/offline
- "Digitando..." aparece enquanto alguém escreve
- Timeout automático após 2 segundos sem atividade

#### Message Pagination
- Carrega últimas 30 mensagens inicialmente
- Botão "Carregar mais" para histórico
- Smart auto-scroll (só desce se usuário estiver no fim)

#### Security
- Row Level Security (RLS) implementado
- Users só veem suas conversas (exceto agents)
- Sem service_role keys no frontend

## Estrutura do Banco

### Tables

- `profiles`: Informações dos usuários (id, name, role, avatar_url)
- `conversations`: Conversas/tickets de suporte
- `conversation_participants`: Relação entre conversas e participantes
- `messages`: Mensagens de cada conversa

### Security (RLS)

- ✅ Users só veem suas próprias conversas (exceto agents)
- ✅ Messages só acessíveis por participantes
- ✅ Role-based permissions implementadas
- ✅ Sem service_role keys no frontend

## Testes Manuais

### ✅ Authentication
- [ ] Login com email/senha válidos
- [ ] Login com credenciais inválidas mostra erro
- [ ] Signup cria usuário e profile automaticamente
- [ ] Logout remove sessão
- [ ] Protected routes redirecionam para login

### ✅ Conversations
- [ ] Customer pode criar nova conversa
- [ ] Customer vê apenas suas conversas
- [ ] Agent vê todas as conversas
- [ ] Status updates funcionam corretamente
- [ ] Lista ordenada por última mensagem

### ✅ Messaging
- [ ] Mensagens aparecem em tempo real
- [ ] Paginação carrega histórico corretamente
- [ ] Auto-scroll inteligente funciona
- [ ] Enter envia, Shift+Enter quebra linha
- [ ] Mensagens vazias são rejeitadas

### ✅ Presence & Typing
- [ ] Online status atualizado corretamente
- [ ] Typing indicator aparece/desaparece
- [ ] Múltiplos usuários typing funciona
- [ ] Presence cleanup ao desconectar

### ✅ Edge Cases
- [ ] Network disconnect/reconnect
- [ ] Mensagens muito longas
- [ ] Conversa com muitas mensagens
- [ ] Special characters funcionam
- [ ] SQL injection protegido por RLS

## Debugging

### Verificar Realtime

1. Abra DevTools → Network tab
2. Procure por WebSocket connections
3. Verifique mensagens de realtime no console

### Verificar RLS

```sql
-- Verificar políticas ativas
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public';

-- Testar RLS manualmente
SET LOCAL ROLE authenticated;
SELECT * FROM conversations;
```

### Logs do Supabase

1. Vá para **Database** → **Logs**
2. Filtre por erros específicos
3. Verifique query performance

### Common Issues

#### Mensagens não aparecem em tempo real:
1. Verifique se Realtime está habilitado para as tabelas
2. Verifique as políticas RLS para a tabela messages
3. Abra o DevTools e veja se há erros de WebSocket

#### RLS bloqueando acesso:
1. Verifique se o usuário está autenticado
2. Teste as políticas RLS com queries manuais
3. Verifique se as condições das policies estão corretas

#### Presence não funciona:
1. Verifique se os usuários estão na mesma conversa
2. Confirme que o channel name está correto
3. Verifique se há múltiplas abas do mesmo usuário

## Deploy

### Frontend (Vercel)

```bash
npm run build
# Deploy do dist/ folder
```

Configure variáveis de ambiente no Vercel:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Supabase

1. Ativar email confirmation em produção
2. Configurar SMTP para emails
3. Row Level Security já configurado
4. Realtime habilitado

### Considerações de Produção

- Rate limiting para prevenir spam
- File upload para avatares
- Email notifications para novas mensagens
- Analytics e monitoring
- Backup strategy
- GDPR compliance

## Customização

### Adicionar Novos Features

1. **Email Notifications**: Use Supabase Edge Functions
2. **File Upload**: Supabase Storage
3. **Analytics**: Ferramentas como Mixpanel ou PostHog
4. **Admin Dashboard**: Interface para gestão de usuários

### Theming

O projeto usa Tailwind CSS com CSS variables para cores. Modifique `src/index.css`:

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96%;
  /* etc */
}
```

### Component Extensions

Para adicionar novos componentes shadcn/ui:

```bash
npx shadcn@latest add [component-name]
```

## Contributing

1. Fork o projeto
2. Crie feature branch
3. Faça commit com mensagens claras
4. Abra Pull Request

## License

MIT

---

**Nota**: Este projeto foi implementado seguindo as melhores práticas de segurança e performance. O RLS (Row Level Security) garante que usuários só acessem dados permitidos, e o Realtime do Supabase proporciona uma experiência em tempo real eficiente.