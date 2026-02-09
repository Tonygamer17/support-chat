import { useEffect } from 'react';
import { useMessagesRealtime } from '../../hooks/useMessagesRealtime';
import { useAuth } from '../../contexts/useAuth';
import { Button } from '../ui/button';
import { Avatar } from '../ui/avatar';
import { formatTime } from '../../lib/utils';
import { ChevronDown } from 'lucide-react';
import type { Message } from '../../types';

interface MessageListProps {
  conversationId: string;
}

export default function MessageList({ conversationId }: MessageListProps) {
  const { profile } = useAuth();
  const {
    messages,
    loading,
    hasMore,
    messagesEndRef,
    messagesContainerRef,
    handleScroll,
    loadMore,
    shouldAutoScroll,
  } = useMessagesRealtime(conversationId);

  useEffect(() => {
    if (shouldAutoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [shouldAutoScroll, messagesEndRef]);

  if (loading && messages.length === 0) {
    return (
      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className={`flex ${index % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
            <div className="w-56 animate-pulse space-y-2">
              <div className="h-3 w-16 rounded bg-slate-200" />
              <div className="h-10 rounded-2xl bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col bg-slate-50">
      {/* Load More Button */}
      {hasMore && (
        <div className="border-b border-slate-200 p-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadMore}
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Carregando...' : 'Carregar mais mensagens'}
          </Button>
        </div>
      )}

      {/* Messages Container */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 space-y-4 overflow-y-auto p-5 scrollbar-thin"
      >
        {messages.length === 0 ? (
          <div className="py-8 text-center text-slate-500">
            Nenhuma mensagem nesta conversa. Seja o primeiro a falar!
          </div>
        ) : (
          messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender_id === profile?.id}
              showAvatar={
                index === 0 || 
                messages[index - 1].sender_id !== message.sender_id
              }
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to Bottom Button */}
      {!shouldAutoScroll && messages.length > 0 && (
          <div className="absolute bottom-5 right-5">
          <Button
            size="sm"
            onClick={() => {
              messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="rounded-full shadow-md"
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

function MessageBubble({ message, isOwn, showAvatar }: {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
}) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
        {showAvatar && !isOwn && (
          <Avatar className="w-8 h-8 flex-shrink-0">
            <div className="w-full h-full bg-gray-300 rounded-full flex items-center justify-center text-xs">
              {message.sender?.name?.charAt(0).toUpperCase() || '?'}
            </div>
          </Avatar>
        )}
        
        <div className={`${showAvatar && !isOwn ? '' : 'ml-10'}`}>
          {showAvatar && !isOwn && (
            <div className="text-xs text-gray-500 mb-1">
              {message.sender?.name}
            </div>
          )}
          
          <div
            className={`px-4 py-2 rounded-2xl ${
              isOwn
                ? 'rounded-br-sm bg-blue-600 text-white'
                : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900'
             }`}
          >
            <p className="break-words">{message.body}</p>
          </div>
          
          <div className={`text-xs text-gray-500 mt-1 ${isOwn ? 'text-right' : 'text-left'}`}>
            {formatTime(message.created_at)}
          </div>
        </div>
      </div>
    </div>
  );
}
