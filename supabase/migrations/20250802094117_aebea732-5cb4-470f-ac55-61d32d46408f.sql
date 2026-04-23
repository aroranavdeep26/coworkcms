-- Add requirements column to client_cases table to store client requirements as JSONB
ALTER TABLE public.client_cases 
ADD COLUMN requirements JSONB DEFAULT '{}';

-- Create index for efficient querying of requirements
CREATE INDEX idx_client_cases_requirements ON public.client_cases USING GIN(requirements);