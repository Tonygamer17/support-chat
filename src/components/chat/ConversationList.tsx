import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useConversations } from '../../hooks/useConversations';
import { useAuth } from '../../contexts/useAuth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import ConversationItem from './ConversationItem';
import { Loader2, MessageCircle, MessageSquarePlus, Search, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { reportAppError } from '../../errors/report';

export default function ConversationList() {
  const navigate = useNavigate();
  const { conversationId } = useParams<{ conversationId?: string }>();
  const { profile } = useAuth();
  const { conversations, loading, error, createConversation } = useConversations();
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [search, setSearch] = useState('');
  const [creatingConversation, setCreatingConversation] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const openForm = () => setShowNewConversation(true);
    window.addEventListener('open-new-conversation', openForm);
    return () => window.removeEventListener('open-new-conversation', openForm);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timeout = setTimeout(() => setToastMessage(''), 2600);
    return () => clearTimeout(timeout);
  }, [toastMessage]);

  const filteredConversations = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const sorted = [...conversations].sort((a, b) => {
      const aActivity = a.last_message?.created_at ?? a.updated_at;
      const bActivity = b.last_message?.created_at ?? b.updated_at;
      return new Date(bActivity).getTime() - new Date(aActivity).getTime();
    });

    if (!searchText) return sorted;

    return sorted.filter((conversation) => {
      const contactName =
        conversation.last_message?.sender?.name ?? conversation.created_by_profile?.name ?? '';
      const body = conversation.last_message?.body ?? '';
      return [conversation.subject, contactName, body]
        .join(' ')
        .toLowerCase()
        .includes(searchText);
    });
  }, [conversations, search]);

  const handleCreateConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || creatingConversation) return;

    try {
      setCreatingConversation(true);
      const createdConversation = await createConversation(newSubject.trim());
      setNewSubject('');
      setShowNewConversation(false);
      setToastMessage('Conversa criada com sucesso');
      navigate(`/app/${createdConversation.id}`);
    } catch (error) {
      const errorMessage = reportAppError('CONVERSATION_CREATE_FAILED', error);
      setToastMessage(errorMessage);
    } finally {
      setCreatingConversation(false);
    }
  };

  return (
    <div className="relative flex h-full flex-col bg-slate-50/80">
      {toastMessage && (
        <div className="absolute left-4 right-4 top-4 z-20 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 shadow-sm">
          {toastMessage}
        </div>
      )}

      <div className={cn('border-b border-slate-200 p-4', toastMessage && 'pt-16')}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
            <MessageCircle className="h-5 w-5" />
            Conversas
          </h2>
          {profile?.role === 'customer' && (
            <Button
              size="sm"
              className="rounded-lg"
              onClick={() => setShowNewConversation(!showNewConversation)}
            >
              <MessageSquarePlus className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar conversa, contato ou mensagem"
            className="rounded-lg border-slate-200 bg-white pl-9"
          />
        </div>

        {showNewConversation && (
          <form onSubmit={handleCreateConversation} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
            <Input
              placeholder="Assunto da conversa..."
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              disabled={creatingConversation}
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={creatingConversation || !newSubject.trim()}>
                {creatingConversation ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  'Criar'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={creatingConversation}
                onClick={() => setShowNewConversation(false)}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        {loading ? (
          <div className="space-y-3 px-1 py-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-3 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-slate-200" />
                  <div className="w-full space-y-2">
                    <div className="h-3.5 w-1/2 rounded bg-slate-200" />
                    <div className="h-3 w-4/5 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-3 w-1/3 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mx-2 mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
            {error}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="mx-2 mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
            <Sparkles className="mx-auto mb-3 h-10 w-10 text-slate-400" />
            <h3 className="mb-2 text-lg font-semibold text-slate-900">Nenhuma conversa encontrada</h3>
            <p className="mb-4 text-sm text-slate-600">
              {search
                ? 'Tente outro termo para encontrar conversas existentes.'
                : 'Crie sua primeira conversa para falar com o suporte.'}
            </p>
            {profile?.role === 'customer' && !search && (
              <Button onClick={() => setShowNewConversation(true)} className="rounded-lg">
                <MessageSquarePlus className="mr-2 h-4 w-4" />
                Criar nova conversa
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredConversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isActive={conversation.id === conversationId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
