import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

/**
 * Admin Supabase client using service role key.
 * Use ONLY in server-side code (route handlers / services) for operations
 * that bypass RLS — such as AI-generated inserts into questions, results,
 * and feedback_items tables.
 *
 * GUARD RULES (enforced by convention, checked in code review):
 * 1. Every route that reaches an admin-backed service MUST first verify
 *    the caller's identity AND ownership of the parent resource
 *    (e.g. interview.user_id === user.id) via the user-scoped server client.
 * 2. Admin client is ONLY for system writes the user cannot do via RLS
 *    (AI-generated rows, aggregates). Never for reading user-owned data
 *    that has an RLS-safe path.
 * 3. NEVER expose this client or its env var to the browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  // Fail loudly at runtime if misconfigured instead of silently hitting a
  // placeholder URL — a missing service key must never fall back to anon.
  if (!url || !key) {
    throw new Error('[admin] SUPABASE_SERVICE_ROLE_KEY missing — admin operations unavailable')
  }

  return createClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
