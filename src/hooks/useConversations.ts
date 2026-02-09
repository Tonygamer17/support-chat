import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Conversation } from '../types';
import { useAuth } from '../contexts/useAuth';
import { reportAppError } from '../errors/report';

export async function createConversation(subject: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Usuário não autenticado');
  }

  const { data, error } = await supabase
    .from('conversations')
    .insert([
      {
        subject: subject.trim(),
        created_by: user.id,
        status: 'open',
      },
    ] as never)
    .select('*')
    .single();

  if (error) {
    console.error('ERRO REAL SUPABASE:', error);
    throw error;
  }

  return data;
}

export const useConversations = () => {
  const { user, profile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    if (!profile || !user) {
      setConversations([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setConversations((data ?? []) as Conversation[]);
    } catch (error) {
      const errorMessage = reportAppError('CONVERSATIONS_FETCH_FAILED', error);
      setError(errorMessage);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  }, [profile, user]);

  // Depender apenas de session.user.id, não de states internos
  useEffect(() => {
    fetchConversations();

    const channel = supabase
      .channel('conversations_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conversations' },
        () => {
          void fetchConversations();
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        () => {
          void fetchConversations();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchConversations]);

  const handleCreateConversation = async (subject: string): Promise<Conversation> => {
    let data: Conversation;

    try {
      data = (await createConversation(subject)) as Conversation;
    } catch (error) {
      reportAppError('CONVERSATION_CREATE_FAILED', error, { subject, profileId: profile?.id });
      throw error;
    }

    const createdConversation = {
      ...data,
      last_message: undefined,
      unread_count: 0,
    } as Conversation;

    setConversations((prev) => [
      createdConversation,
      ...prev.filter((conversation) => conversation.id !== createdConversation.id),
    ]);

    return createdConversation;
  };

  const updateConversationStatus = async (conversationId: string, status: 'open' | 'pending' | 'closed') => {
    const { error } = await supabase
      .from('conversations')
      .update({ status } as never)
      .eq('id', conversationId);

    if (error) throw error;
  };

  return {
    conversations,
    loading,
    error,
    createConversation: handleCreateConversation,
    updateConversationStatus,
    refetch: fetchConversations,
  };
};
