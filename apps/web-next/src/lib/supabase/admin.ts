import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

/**
 * Admin Supabase client using service role key.
 * Use ONLY in server-side code (route handlers / services) for operations
 * that bypass RLS — such as AI-generated inserts into questions, results,
 * and feedback_items tables.
 *
 * NEVER expose this client to the browser.
 */
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
