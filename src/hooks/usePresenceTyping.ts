import { useState, useEffect, useRef, useCallback } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';
import { useAuth } from '../contexts/useAuth';

interface TypingUser {
  user_id: string;
  name: string;
  role: string;
  last_seen: number;
}

interface PresenceUser {
  user_id: string;
  name: string;
  role: Profile['role'];
  avatar_url?: string;
}

interface TypingPayload {
  user_id: string;
  name: string;
  role: string;
  typing: boolean;
}

export const usePresenceTyping = (conversationId: string) => {
  const { profile } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState<Profile[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  // Clean up old typing indicators
  const cleanupTyping = useCallback(() => {
    setTypingUsers(prev => 
      prev.filter(user => Date.now() - user.last_seen < 2000)
    );
  }, []);

  // Initialize presence and typing
  useEffect(() => {
    if (!conversationId || !profile) return;

    const channel = supabase.channel(`presence:${conversationId}`);
    channelRef.current = channel;

    // Set up presence
    channel
      .on('presence', { event: 'sync' }, () => {
        const presenceState = channel.presenceState();
        const users = Object.values(presenceState).flat() as unknown as PresenceUser[];
        
        const onlineProfiles = users.map(presence => ({
          id: presence.user_id,
          name: presence.name,
          role: presence.role,
          avatar_url: presence.avatar_url,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));

        setOnlineUsers(onlineProfiles);
      })
      .on('presence', { event: 'join' }, ({ newPresences }) => {
        console.log('User joined:', newPresences);
      })
      .on('presence', { event: 'leave' }, ({ leftPresences }) => {
        console.log('User left:', leftPresences);
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        const typingPayload = payload as TypingPayload;

        if (typingPayload.user_id !== profile.id) {
          setTypingUsers(prev => {
            const filtered = prev.filter((user) => user.user_id !== typingPayload.user_id);

            if (!typingPayload.typing) {
              return filtered;
            }

            return [...filtered, {
              user_id: typingPayload.user_id,
              name: typingPayload.name,
              role: typingPayload.role,
              last_seen: Date.now(),
            }];
          });

          // Clean up after 2 seconds
          setTimeout(() => {
            setTypingUsers(prev => 
              prev.filter((user) => user.user_id !== typingPayload.user_id || Date.now() - user.last_seen < 2000)
            );
          }, 2000);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: profile.id,
            name: profile.name,
            role: profile.role,
            avatar_url: profile.avatar_url,
          });
        }
      });

    // Cleanup old typing indicators periodically
    const cleanupInterval = setInterval(cleanupTyping, 1000);

    return () => {
      clearInterval(cleanupInterval);
      supabase.removeChannel(channel);
    };
  }, [conversationId, profile, cleanupTyping]);

  // Send typing indicator with debounce
  const sendTyping = useCallback(() => {
    if (!profile || !channelRef.current) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Send typing event
    channelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: {
        user_id: profile.id,
        name: profile.name,
        role: profile.role,
        typing: true,
      },
    });

    // Set timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      channelRef.current?.send({
        type: 'broadcast',
        event: 'typing',
        payload: {
          user_id: profile.id,
          name: profile.name,
          role: profile.role,
          typing: false,
        },
      });
    }, 400);
  }, [profile]);

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    if (profile && channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'typing',
        payload: {
          user_id: profile.id,
          name: profile.name,
          role: profile.role,
          typing: false,
        },
      });
    }
  }, [profile]);

  return {
    onlineUsers,
    typingUsers,
    sendTyping,
    stopTyping,
  };
};
