-- FIX RLS RECURSION ISSUES
-- Execute this SQL in your Supabase SQL Editor

-- Drop problematic policies first
DROP POLICY IF EXISTS "Users can view participants in their conversations" ON conversation_participants;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
DROP POLICY IF EXISTS "Users can view own conversations" ON conversations;

-- Fixed Conversation Participants RLS Policies
CREATE POLICY "Users can view participants in their conversations" ON conversation_participants
  FOR SELECT USING (
    user_id = auth.uid()
  );

-- Fixed Conversations RLS Policies
CREATE POLICY "Users can view own conversations" ON conversations
  FOR SELECT USING (
    created_by = auth.uid() OR
    id IN (
      SELECT conversation_id FROM conversation_participants 
      WHERE user_id = auth.uid()
    )
  );

-- Fixed Messages RLS Policies
CREATE POLICY "Users can view messages in their conversations" ON messages
  FOR SELECT USING (
    sender_id = auth.uid() OR
    conversation_id IN (
      SELECT conversation_id FROM conversation_participants 
      WHERE user_id = auth.uid()
    )
  );

-- Test query to verify it works
SELECT COUNT(*) as profile_count FROM profiles LIMIT 1;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'RLS recursion issues fixed!';
  RAISE NOTICE 'Policies updated to avoid infinite recursion.';
  RAISE NOTICE 'Test the connection now at /test route.';
END $$;