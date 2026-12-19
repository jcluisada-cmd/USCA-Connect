// ══════════════════════════════════════════════════════════
// Edge Function : patient-login
// Connexion patient (chambre + date de naissance) vérifiée CÔTÉ SERVEUR.
//
// POST { room, dob }  →  200 { patient, token, expires }  |  401 / 429
//   - vérifie chambre + DDN avec la service_role (la table patients n'a plus
//     besoin d'être lisible avec la clé publique pour la connexion)
//   - limite les essais par IP : 10 échecs / 15 min (table patient_login_attempts)
//   - renvoie un jeton signé HS256 valable 30 jours (claims : patient_id, role)
//
// Secrets requis : PATIENT_JWT_SECRET (chaîne aléatoire ≥ 32 octets)
// verify_jwt : false (appelée sans session, avec la clé publique)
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
function b64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function signHS256(payload: Record<string, unknown>, secret: string): Promise<string> {
  const head = b64url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(head + '.' + body));
  return head + '.' + body + '.' + b64url(sig);
}
async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const MAX_FAILS = 10;
const WINDOW_MIN = 15;
const TOKEN_DAYS = 30;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'Méthode non autorisée' });

  try {
    const secret = Deno.env.get('PATIENT_JWT_SECRET') || '';
    if (secret.length < 32) return json(500, { error: 'Configuration serveur incomplète' });

    const body = await req.json().catch(() => ({}));
    const room = String(body.room || '').trim();
    const dob = String(body.dob || '').trim();
    if (!room || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || room.length > 20) {
      return json(400, { error: 'Chambre ou date de naissance incorrecte' });
    }

    const supabase = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');

    // ── Limitation par IP (hachée, jamais stockée en clair) ──
    const ip = (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'inconnue').split(',')[0].trim();
    const ipHash = await sha256Hex(ip + ':' + secret);
    const since = new Date(Date.now() - WINDOW_MIN * 60 * 1000).toISOString();
    const { count } = await supabase.from('patient_login_attempts')
      .select('*', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('at', since);
    if ((count || 0) >= MAX_FAILS) {
      return json(429, { error: 'Trop de tentatives. Réessayez dans quelques minutes' });
    }

    const { data: patient } = await supabase.from('patients')
      .select('id, prenom, programme_id, numero_chambre, substance_principale, date_admission, date_sortie_prevue, postcure_statut, sortie_info')
      .eq('numero_chambre', room).eq('date_naissance', dob).maybeSingle();

    if (!patient) {
      await supabase.from('patient_login_attempts').insert({ ip_hash: ipHash });
      // Purge opportuniste des anciennes tentatives
      await supabase.from('patient_login_attempts').delete().lt('at', new Date(Date.now() - 24 * 3600 * 1000).toISOString());
      return json(401, { error: 'Chambre ou date de naissance incorrecte' });
    }

    const now = Math.floor(Date.now() / 1000);
    const exp = now + TOKEN_DAYS * 24 * 3600;
    const token = await signHS256({ sub: patient.id, patient_id: patient.id, role: 'patient_app', iat: now, exp }, secret);
    return json(200, { patient, token, expires: exp * 1000 });
  } catch (e) {
    console.error('patient-login error:', e);
    return json(500, { error: 'Erreur serveur' });
  }
});
