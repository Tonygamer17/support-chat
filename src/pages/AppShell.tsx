import { useAuth } from '../contexts/useAuth';
import ConversationList from '../components/chat/ConversationList';
import ChatArea from '../components/chat/ChatArea';

export default function AppShell() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Redirecionando...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100/70 p-4">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[360px_1fr]">
        <ConversationList />
        <ChatArea />
      </div>
    </div>
  );
}
