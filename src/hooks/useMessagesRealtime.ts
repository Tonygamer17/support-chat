import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Message } from '../types';
import { useAuth } from '../contexts/useAuth';
import { reportAppError } from '../errors/report';

export const useMessagesRealtime = (conversationId: string) => {
  const { profile, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore] = useState(false);
  const [sending, setSending] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  const fetchMessages = useCallback(async (selectedConversationId: string) => {
    if (!selectedConversationId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', selectedConversationId)
        .order('created_at', { ascending: true });

      console.log('conversationId:', selectedConversationId);
      console.log('messages:', data);

      if (error) throw error;

      setMessages((data ?? []) as Message[]);
    } catch (error) {
      reportAppError('MESSAGES_FETCH_FAILED', error, { conversationId: selectedConversationId });
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setShouldAutoScroll(true);
    void fetchMessages(conversationId);
  }, [conversationId, fetchMessages]);

  // Realtime subscription
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const realtimeMessage = payload.new as Message;

          setMessages((prev) => {
            if (prev.some((message) => message.id === realtimeMessage.id)) {
              return prev;
            }

            return [...prev, realtimeMessage];
          });
          
          if (shouldAutoScroll) {
            setTimeout(scrollToBottom, 100);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, shouldAutoScroll]);

  // Handle scroll behavior
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (!messagesContainerRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop <= clientHeight + 50;
    
    setShouldAutoScroll(isAtBottom);
  };

  // Load more messages
  const loadMore = () => {
    return;
  };

  // Send message
  const sendMessage = async (body: string) => {
    if (!user || !body.trim() || !conversationId) return;

    try {
      setSending(true);

      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          body: body.trim(),
        } as never)
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const insertedMessage = data as Message;
        setMessages((prev) => {
          if (prev.some((message) => message.id === insertedMessage.id)) {
            return prev;
          }
          return [...prev, insertedMessage];
        });
      }
    } catch (error) {
      reportAppError('MESSAGE_SEND_FAILED', error, { conversationId, userId: user?.id, profileId: profile?.id });
      throw error;
    } finally {
      setSending(false);
    }
  };

  // Auto scroll when new messages arrive and user is at bottom
  useEffect(() => {
    if (shouldAutoScroll) {
      scrollToBottom();
    }
  }, [messages, shouldAutoScroll]);

  return {
    messages,
    loading,
    hasMore,
    sending,
    messagesEndRef,
    messagesContainerRef,
    handleScroll,
    loadMore,
    sendMessage,
    shouldAutoScroll,
  };
};
