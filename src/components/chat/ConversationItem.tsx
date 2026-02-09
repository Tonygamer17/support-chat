import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { cn, formatDate, formatTime } from '../../lib/utils';
import type { Conversation } from '../../types';

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
}

export default function ConversationItem({ conversation, isActive }: ConversationItemProps) {
  const lastActivityAt = conversation.last_message?.created_at ?? conversation.updated_at;
  const contactName =
    conversation.last_message?.sender?.name ??
    conversation.created_by_profile?.name ??
    conversation.subject;

  const statusColors = {
    open: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    closed: 'bg-slate-100 text-slate-700 border-slate-200',
  } as const;

  return (
    <Link
      to={`/app/${conversation.id}`}
      className={cn(
        'group block rounded-xl border px-3 py-3 transition-all duration-200',
        'hover:border-slate-300 hover:bg-white hover:shadow-sm',
        isActive
          ? 'border-blue-200 bg-blue-50/70 shadow-sm'
          : 'border-transparent bg-transparent',
      )}
    >
      <div className="flex items-start gap-3">
        <Avatar className="mt-0.5 h-9 w-9 border border-slate-200">
          <AvatarImage src={conversation.last_message?.sender?.avatar_url} alt={contactName} />
          <AvatarFallback className="bg-slate-100 text-slate-600">
            {contactName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-slate-900">{contactName}</p>
            <span className="shrink-0 text-xs text-slate-500">
              {formatDate(lastActivityAt) === 'Hoje'
                ? formatTime(lastActivityAt)
                : formatDate(lastActivityAt)}
            </span>
          </div>

          <p className="mb-2 truncate text-sm text-slate-600">
            {conversation.last_message?.body || conversation.subject}
          </p>

          <div className="flex items-center justify-between gap-2">
            <Badge variant="outline" className={statusColors[conversation.status]}>
              {conversation.status}
            </Badge>

            {(conversation.unread_count ?? 0) > 0 && (
              <Badge className="bg-blue-600 text-white">{conversation.unread_count}</Badge>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
