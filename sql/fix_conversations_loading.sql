-- Ensure required columns exist on conversations
ALTER TABLE public.conversations
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE public.conversations
  ADD COLUMN IF NOT EXISTS subject text;

ALTER TABLE public.conversations
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'open';

ALTER TABLE public.conversations
  ADD COLUMN IF NOT EXISTS created_by uuid;

-- Keep created_at always populated for ordering
UPDATE public.conversations
SET created_at = now()
WHERE created_at IS NULL;

ALTER TABLE public.conversations
  ALTER COLUMN created_at SET DEFAULT now();

-- Enable Row Level Security and ensure SELECT policy
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own conversations" ON public.conversations;

CREATE POLICY "Users can view own conversations"
ON public.conversations
FOR SELECT
USING (auth.uid() = created_by);
