// Historical integration, excluded from the public storefront build.
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const supabaseUrl = "http://127.0.0.1:54321";
const supabaseKey = "unused-legacy-demo";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(supabaseUrl, supabaseKey);