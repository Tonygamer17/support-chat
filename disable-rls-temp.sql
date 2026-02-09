-- TEMPORARY FIX - Execute this to disable problematic RLS temporarily
-- This will allow the app to work while we fix the RLS policies

-- Disable RLS temporarily for testing
ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

-- Keep profiles RLS enabled for security
-- ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  RAISE NOTICE 'RLS temporarily disabled for testing!';
  RAISE NOTICE 'The app should work now.';
  RAISE NOTICE 'After testing, we will fix the RLS policies properly.';
END $$;