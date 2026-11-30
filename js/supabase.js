import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

// Dados do projeto Supabase
const SUPABASE_URL = "https://vedvogbrhyzgiiwxnkzw.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_6tgZ6vzL5nq0R_x7NB_9Bw_sf231DpD";

// Cliente compartilhado com os outros arquivos JS
export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
