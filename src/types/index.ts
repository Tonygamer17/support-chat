export interface Profile {
  id: string;
  name: string;
  role: 'customer' | 'agent';
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  created_by: string;
  subject: string;
  status: 'open' | 'pending' | 'closed';
  created_at: string;
  updated_at: string;
  last_message?: {
    id: string;
    body: string;
    created_at: string;
    sender_id: string;
    sender?: Pick<Profile, 'id' | 'name' | 'avatar_url' | 'role'>;
  };
  created_by_profile?: Pick<Profile, 'id' | 'name' | 'avatar_url' | 'role'>;
  unread_count?: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  sender?: Profile;
}

export interface PresenceState {
  user_id: string;
  name: string;
  role: string;
  online_at: string;
}

export interface TypingState {
  user_id: string;
  name: string;
  role: string;
  typing: boolean;
  last_seen: number;
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile>;
        Update: Partial<Profile>;
      };
      conversations: {
        Row: Conversation;
        Insert: {
          subject: string;
          created_by?: string;
          status?: 'open' | 'pending' | 'closed';
        };
        Update: Partial<Conversation>;
      };
      conversation_participants: {
        Row: {
          conversation_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          conversation_id: string;
          user_id: string;
        };
        Update: never;
      };
      messages: {
        Row: Message;
        Insert: {
          conversation_id: string;
          body: string;
          sender_id?: string;
        };
        Update: Partial<Message>;
      };
    };
  };
};
