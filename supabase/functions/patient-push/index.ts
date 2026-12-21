// ══════════════════════════════════════════════════════════
// Edge Function : patient-push
// Gère les abonnements Web Push d'un PATIENT (la table push_subscriptions
// n'est plus accessible directement avec la clé publique).
//
// POST { token, action, subscription? }
//   token  : jeton signé délivré par patient-login
//   action : 'subscribe' | 'unsubscribe' | 'check'
//   subscription : { endpoint, p256dh, auth_key, user_agent }  (subscribe)
//                  { endpoint }                                  (unsubscribe, check)
//
// Secrets requis : PATIENT_JWT_SECRET  — verify_jwt : false
// ══════════════════════════════════════════════════════════
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } });

const enc = new TextEncoder();
function b64urlToBytes(s: string): Uint8Array {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}
// Vérifie un jeton HS256 ; renvoie le payload ou null
async function verifyPatientToken(token: string, secret: string): Promise<{ patient_id: string } | null> {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  try {
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('HMAC', key, b64urlToBytes(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
    if (payload.role !== 'patient_app' || !payload.patient_id) return null;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return { patient_id: String(payload.patient_id) };
  } catch (_) { return null; }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'Méthode non autorisée' });
  try {
    const secret = Deno.env.get('PATIENT_JWT_SECRET') || '';
    if (secret.length < 32) return json(500, { error: 'Configuration serveur incomplète' });

    const body = await req.json().catch(() => ({}));
    const who = await verifyPatientToken(body.token, secret);
    if (!who) return json(401, { error: 'Session invalide ou expirée' });

    const sub = body.subscription || {};
    const endpoint = String(sub.endpoint || '');
    if (!/^https:\/\//.test(endpoint) || endpoint.length > 2000) return json(400, { error: 'endpoint invalide' });

    const supabase = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');

    if (body.action === 'subscribe') {
      if (!sub.p256dh || !sub.auth_key) return json(400, { error: 'clés manquantes' });
      const { error } = await supabase.from('push_subscriptions').upsert({
        patient_id: who.patient_id, profile_id: null, endpoint,
        p256dh: String(sub.p256dh), auth_key: String(sub.auth_key),
        user_agent: String(sub.user_agent || '').slice(0, 200),
        last_seen: new Date().toISOString()
      }, { onConflict: 'endpoint' });
      if (error) return json(500, { error: error.message });
      return json(200, { ok: true });
    }
    if (body.action === 'unsubscribe') {
      const { error } = await supabase.from('push_subscriptions').delete()
        .eq('endpoint', endpoint).eq('patient_id', who.patient_id);
      if (error) return json(500, { error: error.message });
      return json(200, { ok: true });
    }
    if (body.action === 'check') {
      const { data, error } = await supabase.from('push_subscriptions').select('id')
        .eq('endpoint', endpoint).eq('patient_id', who.patient_id).maybeSingle();
      if (error) return json(500, { error: error.message });
      return json(200, { exists: !!data });
    }
    return json(400, { error: 'action inconnue' });
  } catch (e) {
    console.error('patient-push error:', e);
    return json(500, { error: 'Erreur serveur' });
  }
});
