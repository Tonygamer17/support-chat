import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { usePresenceTyping } from '../../hooks/usePresenceTyping';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Circle, Users } from 'lucide-react';
import type { Conversation, Profile } from '../../types';
import { reportAppError } from '../../errors/report';

interface ChatHeaderProps {
  conversationId: string;
}

export default function ChatHeader({ conversationId }: ChatHeaderProps) {
  const [conversation, setConversation] = useState<Pick<Conversation, 'id' | 'subject' | 'status'> | null>(null);
  const [participants, setParticipants] = useState<Profile[]>([]);
  const { onlineUsers, typingUsers } = usePresenceTyping(conversationId);

  const fetchConversationAndParticipants = useCallback(async () => {
    try {
      const conversationResult = await supabase
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .single();

      const participantsResult = await supabase
        .from('conversation_participants')
        .select(`
          user_id,
          profiles:profiles(id, name, role, avatar_url)
        `)
        .eq('conversation_id', conversationId);

      const conversationData = (conversationResult as unknown as {
        data: Pick<Conversation, 'id' | 'subject' | 'status'> | null;
      }).data;

      setConversation(conversationData ?? null);

      if (participantsResult.error) {
        throw participantsResult.error;
      }

      const participantProfiles = ((participantsResult.data ?? []) as Array<{ profiles: Profile | null }>)
        .map((participant) => participant.profiles)
        .filter((profile): profile is Profile => profile !== null);

      setParticipants(participantProfiles);
    } catch (error) {
      reportAppError('CHAT_HEADER_FETCH_FAILED', error, { conversationId });
      setConversation(null);
      setParticipants([]);
    }
  }, [conversationId]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void fetchConversationAndParticipants();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [fetchConversationAndParticipants]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-emerald-100 text-emerald-700';
      case 'pending':
        return 'bg-amber-100 text-amber-700';
      case 'closed':
        return 'bg-slate-100 text-slate-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getTypingText = () => {
    if (typingUsers.length === 0) return '';
    if (typingUsers.length === 1) return `${typingUsers[0].name} esta digitando...`;
    if (typingUsers.length === 2) return `${typingUsers[0].name} e ${typingUsers[1].name} estao digitando...`;
    return `${typingUsers.length} pessoas estao digitando...`;
  };

  return (
    <header className="border-b border-slate-200 bg-white/90 px-5 py-3 backdrop-blur">
      <div className="mb-2 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <h2 className="truncate text-lg font-semibold text-slate-900">
            {conversation?.subject || 'Carregando conversa...'}
          </h2>
          {conversation && <Badge className={getStatusColor(conversation.status)}>{conversation.status}</Badge>}
        </div>

        <div className="flex shrink-0 items-center gap-2 text-sm text-slate-600">
          <Users className="h-4 w-4" />
          <span>{participants.length} participante{participants.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">Online</span>
          <div className="flex -space-x-2">
            {onlineUsers.slice(0, 5).map((user) => (
              <div key={user.id} className="relative">
                <Avatar className="h-8 w-8 border-2 border-white shadow-sm">
                  <AvatarImage src={user.avatar_url} alt={user.name} />
                  <AvatarFallback className="text-xs">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <Circle className="absolute bottom-0 right-0 h-3 w-3 fill-emerald-500 text-emerald-500" />
              </div>
            ))}
          </div>
          {onlineUsers.length > 5 && <span className="text-sm text-slate-500">+{onlineUsers.length - 5}</span>}
        </div>

        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 text-sm italic text-slate-600">
            <div className="flex gap-1">
              <div className="h-1 w-1 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0ms' }} />
              <div className="h-1 w-1 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
              <div className="h-1 w-1 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
            </div>
            <span>{getTypingText()}</span>
          </div>
        )}
      </div>
    </header>
  );
}
