import { useParams } from 'react-router-dom';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { MessageSquarePlus, MessagesSquare } from 'lucide-react';
import { useAuth } from '../../contexts/useAuth';

export default function ChatArea() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const { profile } = useAuth();

  if (!conversationId) {
    return (
      <div className="flex flex-1 items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100/70 p-6">
        <Card className="w-full max-w-lg rounded-2xl border-slate-200 shadow-sm">
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <MessagesSquare className="h-7 w-7" />
            </div>
            <h3 className="mb-2 text-2xl font-semibold text-slate-900">Pronto para atender melhor</h3>
            <p className="mb-6 text-slate-600">
              Selecione uma conversa na lateral para continuar, ou comece uma nova conversa agora.
            </p>

            {profile?.role === 'customer' && (
              <Button
                className="rounded-lg"
                onClick={() => window.dispatchEvent(new Event('open-new-conversation'))}
              >
                <MessageSquarePlus className="mr-2 h-4 w-4" />
                Criar nova conversa
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader conversationId={conversationId} />
      <MessageList conversationId={conversationId} />
      <MessageInput conversationId={conversationId} />
    </div>
  );
}
