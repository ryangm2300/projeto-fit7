import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

// Dados do projeto Supabase
const SUPABASE_URL = "COLOQUE_SUA_PROJECT_URL";
const SUPABASE_ANON_KEY = "COLOQUE_SUA_ANON_KEY";

// Cliente compartilhado com os outros arquivos JS
export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
