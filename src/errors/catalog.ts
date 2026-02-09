export type AppErrorCode =
  | 'AUTH_INITIALIZATION_FAILED'
  | 'AUTH_STATE_CHANGE_FAILED'
  | 'AUTH_PROFILE_FETCH_FAILED'
  | 'AUTH_PROFILE_UPDATE_FAILED'
  | 'AUTH_PROFILE_CREATE_FAILED'
  | 'AUTH_SIGNIN_FAILED'
  | 'AUTH_SIGNUP_FAILED'
  | 'AUTH_SIGNOUT_FAILED'
  | 'CONVERSATIONS_USER_NOT_AUTHENTICATED'
  | 'CONVERSATIONS_FETCH_FAILED'
  | 'CONVERSATION_CREATE_FAILED'
  | 'MESSAGES_FETCH_FAILED'
  | 'MESSAGE_SEND_FAILED'
  | 'CHAT_HEADER_FETCH_FAILED';

export interface AppErrorMeta {
  code: AppErrorCode;
  userMessage: string;
  file: string;
  scope: string;
  probableCause: string;
}

export const APP_ERROR_CATALOG: Record<AppErrorCode, AppErrorMeta> = {
  AUTH_INITIALIZATION_FAILED: {
    code: 'AUTH_INITIALIZATION_FAILED',
    userMessage: 'Falha ao inicializar autenticacao.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'initializeAuth',
    probableCause: 'Sessao invalida, variavel de ambiente incorreta ou erro de rede.',
  },
  AUTH_STATE_CHANGE_FAILED: {
    code: 'AUTH_STATE_CHANGE_FAILED',
    userMessage: 'Falha ao processar alteracao de autenticacao.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'onAuthStateChange',
    probableCause: 'Erro durante SIGNED_IN/SIGNED_OUT ou perfil indisponivel.',
  },
  AUTH_PROFILE_FETCH_FAILED: {
    code: 'AUTH_PROFILE_FETCH_FAILED',
    userMessage: 'Falha ao buscar perfil do usuario.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'fetchProfile',
    probableCause: 'RLS bloqueando SELECT em profiles ou profile inexistente.',
  },
  AUTH_PROFILE_UPDATE_FAILED: {
    code: 'AUTH_PROFILE_UPDATE_FAILED',
    userMessage: 'Falha ao atualizar perfil do usuario.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'updateProfile',
    probableCause: 'RLS bloqueando UPDATE, payload invalido ou erro de rede.',
  },
  AUTH_PROFILE_CREATE_FAILED: {
    code: 'AUTH_PROFILE_CREATE_FAILED',
    userMessage: 'Falha ao criar perfil inicial do usuario.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'fetchProfile',
    probableCause: 'Trigger ausente, permissao de INSERT ou schema inconsistente.',
  },
  AUTH_SIGNIN_FAILED: {
    code: 'AUTH_SIGNIN_FAILED',
    userMessage: 'Falha ao entrar na conta.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'signIn',
    probableCause: 'Credenciais invalidas ou erro de rede.',
  },
  AUTH_SIGNUP_FAILED: {
    code: 'AUTH_SIGNUP_FAILED',
    userMessage: 'Falha ao criar conta.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'signUp',
    probableCause: 'Dados invalidos, usuario existente ou politica de auth.',
  },
  AUTH_SIGNOUT_FAILED: {
    code: 'AUTH_SIGNOUT_FAILED',
    userMessage: 'Falha ao sair da conta.',
    file: 'src/contexts/AuthContext.tsx',
    scope: 'signOut',
    probableCause: 'Sessao corrompida ou erro de comunicacao com Auth.',
  },
  CONVERSATIONS_USER_NOT_AUTHENTICATED: {
    code: 'CONVERSATIONS_USER_NOT_AUTHENTICATED',
    userMessage: 'Usuario nao autenticado para carregar conversas.',
    file: 'src/hooks/useConversations.ts',
    scope: 'fetchConversations',
    probableCause: 'Sessao expirada ou nao iniciada.',
  },
  CONVERSATIONS_FETCH_FAILED: {
    code: 'CONVERSATIONS_FETCH_FAILED',
    userMessage: 'Erro ao carregar conversas.',
    file: 'src/hooks/useConversations.ts',
    scope: 'fetchConversations',
    probableCause: 'RLS, tabela conversations sem colunas esperadas ou erro de rede.',
  },
  CONVERSATION_CREATE_FAILED: {
    code: 'CONVERSATION_CREATE_FAILED',
    userMessage: 'Erro ao criar conversa.',
    file: 'src/hooks/useConversations.ts',
    scope: 'createConversation',
    probableCause: 'Payload invalido, RLS ou usuario sem permissao de INSERT.',
  },
  MESSAGES_FETCH_FAILED: {
    code: 'MESSAGES_FETCH_FAILED',
    userMessage: 'Erro ao carregar mensagens.',
    file: 'src/hooks/useMessagesRealtime.ts',
    scope: 'fetchMessages',
    probableCause: 'RLS em messages/profiles ou falha de query.',
  },
  MESSAGE_SEND_FAILED: {
    code: 'MESSAGE_SEND_FAILED',
    userMessage: 'Erro ao enviar mensagem.',
    file: 'src/hooks/useMessagesRealtime.ts',
    scope: 'sendMessage',
    probableCause: 'Usuario sem participacao na conversa ou INSERT bloqueado por RLS.',
  },
  CHAT_HEADER_FETCH_FAILED: {
    code: 'CHAT_HEADER_FETCH_FAILED',
    userMessage: 'Erro ao carregar cabecalho do chat.',
    file: 'src/components/chat/ChatHeader.tsx',
    scope: 'fetchConversationAndParticipants',
    probableCause: 'Falha ao buscar conversa/participantes ou RLS bloqueando dados.',
  },
};
