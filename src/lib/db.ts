import { createClient, SupabaseAuthAdapter } from '@neondatabase/neon-js';
import { createDemoClient, detectDemoMode } from '@/lib/demo/demoClient';

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
const dataApiUrl = import.meta.env.VITE_NEON_DATA_API_URL;

/**
 * Neon client: Neon Auth for sign-in, and the Data API (PostgREST-compatible) for
 * queries. The signed-in user's JWT is attached to every query automatically, and the
 * database's RLS policies restrict rows to the owner.
 *
 * SupabaseAuthAdapter exposes the same auth API the app used with supabase-js
 * (signInWithPassword, getSession, onAuthStateChange, signOut).
 */
function createNeonClient() {
  if (!authUrl || !dataApiUrl) {
    console.warn('Neon credentials not found. Please set VITE_NEON_AUTH_URL and VITE_NEON_DATA_API_URL in your .env file.');
  }
  return createClient({
    auth: {
      adapter: SupabaseAuthAdapter(),
      url: authUrl || 'http://localhost/auth',
    },
    dataApi: {
      url: dataApiUrl || 'http://localhost/rest/v1',
    },
  });
}

/**
 * True when this tab entered through /demo. Decided once at load (before the router
 * reads the URL), so the whole tab uses one client; leaving the demo reloads the page.
 */
export const isDemo = detectDemoMode();

// In demo mode the app talks to an in-memory stand-in with the same call shapes, so the
// hooks and auth store don't need to know which one they have. Only the subset of the
// client API that the app calls is implemented (see demoClient.ts).
export const db: ReturnType<typeof createNeonClient> = isDemo
  ? (createDemoClient() as unknown as ReturnType<typeof createNeonClient>)
  : createNeonClient();
