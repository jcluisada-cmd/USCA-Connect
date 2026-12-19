// ══════════════════════════════════════════════════════════
// Supabase Edge Function : send-push
// Envoie une notification Web Push aux appareils d'un destinataire.
//
// Payload (POST JSON) — 3 modes mutuellement exclusifs :
//   V1 patient :
//     { patient_id: string, title, body?, url?, tag?, event_type? }
//   V2 soignant unique :
//     { profile_id: string, title, body?, url?, tag?, event_type? }
//   V2 broadcast soignants (ex: message patient → médecins abonnés) :
//     { profile_ids: string[], title, body?, url?, tag?, event_type? }
//
// event_type (optionnel) : utilisé côté staff uniquement pour filtrer
//   selon profiles.push_preferences.events. Valeurs connues :
//     'message_patient' | 'permission_demande' | 'alerte_craving'
//     | 'groupe_rappel' | 'rdv_perso'
//   Si absent ou inconnu, le push est envoyé (pas de filtrage par type).
//
// Pour profile_ids, le même body+title est envoyé à tous. Le dernier message
// est stocké dans push_last_message_staff (1 ligne / profile_id) pour que le
// SW puisse le fetcher au moment du push event.
//
// Secrets requis (Supabase → Edge Functions → Secrets) :
//   VAPID_PRIVATE_KEY  — scalar ECDSA P-256 en base64url (32 bytes)
//   VAPID_PUBLIC_KEY   — point P-256 uncompressed en base64url (65 bytes)
//   VAPID_SUBJECT      — ex: "mailto:jc.luisada@gmail.com"
//
// Authentification (S2, v4.54) — le toggle "Verify JWT" reste DÉSACTIVÉ côté
// dashboard (cf. SETUP_PUSH.md §Incident) : c'est ce code qui vérifie l'appelant.
//   1. Serveur : header `X-Cron-Secret` = secret CRON_SECRET (cron-reminders),
//      ou `Authorization: Bearer <service_role>` (compatibilité ancien cron).
//   2. Soignant : `Authorization: Bearer <access_token>` d'une session Supabase
//      valide (vérifiée par auth.getUser) et profil d'un rôle autorisé.
//   3. Patient (pas de session Supabase, clé anon) : mode restreint —
//      uniquement vers des médecins, event_type message_patient|permission_demande,
//      url forcée à /admin/, réponse sans détail.
//   Tout autre appel → 401.
// ══════════════════════════════════════════════════════════

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// ══════════════════════════════════════════════════════════
// "Silence soignant" : on bloque les notifs staff hors heures
// ouvrées (en semaine après 16h, weekend, jours fériés).
// Les notifs patients ne sont JAMAIS bloquées par ces règles.
// ══════════════════════════════════════════════════════════

// Jours fériés France (à maintenir année par année).
// Pâques/Ascension/Pentecôte sont variables — calcul non implémenté, on liste.
const FERIES_FR = new Set([
  // 2026
  '2026-01-01', '2026-04-06', '2026-05-01', '2026-05-08', '2026-05-14', '2026-05-25',
  '2026-07-14', '2026-08-15', '2026-11-01', '2026-11-11', '2026-12-25',
  // 2027
  '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-08', '2027-05-17',
  '2027-07-14', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25',
]);

// Contexte temporel "Paris" partagé : on calcule une seule fois pour réutiliser
// dans les checks globaux et les checks personnalisés par profil.
function parisContext(now: Date = new Date()): { dateStr: string; minutes: number; wd: number; hh: number } {
  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(now);
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', hour12: false
  }).format(now);
  const [hh, mm] = timeStr.split(':').map(Number);
  const wdStr = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Paris', weekday: 'short'
  }).format(now);
  const dayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { dateStr, minutes: hh * 60 + mm, wd: dayMap[wdStr] ?? 1, hh };
}

function isStaffQuietHours(now: Date = new Date()): { quiet: boolean; reason?: string } {
  const { dateStr, minutes, wd } = parisContext(now);
  if (wd === 0 || wd === 6) return { quiet: true, reason: 'weekend' };
  if (FERIES_FR.has(dateStr)) return { quiet: true, reason: 'ferie' };
  // Plage ouverte : 8h30 ≤ heure < 18h00 (Paris)
  if (minutes < 8 * 60 + 30) return { quiet: true, reason: 'before_830' };
  if (minutes >= 18 * 60) return { quiet: true, reason: 'after_18h' };
  return { quiet: false };
}

// Vérifie les préférences personnelles d'un soignant. Renvoie true si on doit
// SKIP ce profil (event filtré ou heure de silence personnelle dépassée).
// Les règles globales (weekend, férié, plage 8h30-18h) ont déjà filtré en amont.
function shouldSkipForProfile(
  prefs: any,
  event_type: string | undefined,
  ctx: { hh: number }
): { skip: boolean; reason?: string } {
  if (!prefs || typeof prefs !== 'object') return { skip: false };

  // Filtre par type d'événement (uniquement si event_type fourni ET clé connue)
  if (event_type && prefs.events && typeof prefs.events === 'object') {
    if (prefs.events[event_type] === false) {
      return { skip: true, reason: 'event_disabled:' + event_type };
    }
  }

  // Heure de silence personnelle (peut DURCIR la règle globale, jamais l'assouplir)
  if (prefs.quiet_hours && typeof prefs.quiet_hours === 'object') {
    const evening = Number(prefs.quiet_hours.evening_after);
    if (!isNaN(evening) && evening >= 8 && evening < 24) {
      if (ctx.hh >= evening) return { skip: true, reason: 'personal_evening' };
    }
  }
  return { skip: false };
}

// ── Sécurité : CORS, auth, validation (S2) ──
const ALLOWED_ORIGIN_RE = /^https:\/\/([a-z0-9-]+\.)?usca-connect\.pages\.dev$/i;

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('Origin') || '';
  const h: Record<string, string> = { 'Vary': 'Origin' };
  if (ALLOWED_ORIGIN_RE.test(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

function jsonResponse(req: Request, obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(req) }
  });
}

// Comparaison en temps constant (évite les attaques temporelles sur les secrets)
function safeEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  if (ea.length !== eb.length) return false;
  let diff = 0;
  for (let i = 0; i < ea.length; i++) diff |= ea[i] ^ eb[i];
  return diff === 0;
}

// Rôles autorisés à envoyer un push depuis une session soignant
const STAFF_SENDER_ROLES = ['medecin', 'ide', 'psychologue', 'pharmacien', 'secretaire', 'pds'];
// Événements qu'un patient (clé anon) peut déclencher vers les médecins
const PATIENT_EVENT_TYPES = ['message_patient', 'permission_demande'];

type Caller = { kind: 'server' } | { kind: 'staff'; userId: string } | { kind: 'patient' };

function isProjectAnonJwt(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const claims = JSON.parse(new TextDecoder().decode(b64urlToUint8Array(parts[1])));
    const ref = (Deno.env.get('SUPABASE_URL') || '').replace(/^https:\/\//, '').split('.')[0];
    return claims && claims.role === 'anon' && !!ref && claims.ref === ref;
  } catch (_e) {
    return false;
  }
}

async function authenticate(req: Request, supabase: any): Promise<Caller | null> {
  const cronSecret = Deno.env.get('CRON_SECRET') || '';
  if (cronSecret && safeEqual(req.headers.get('X-Cron-Secret') || '', cronSecret)) {
    return { kind: 'server' };
  }
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (serviceKey && safeEqual(token, serviceKey)) return { kind: 'server' };

  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (anonKey && safeEqual(token, anonKey)) return { kind: 'patient' };
  // Repli si SUPABASE_ANON_KEY n'est pas la clé legacy embarquée dans l'app :
  // JWT anon du projet (la clé anon est publique, ce mode reste restreint).
  if (isProjectAnonJwt(token)) return { kind: 'patient' };

  // Session soignant : le JWT doit être validé par Supabase Auth
  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data || !data.user) return null;
    const { data: prof } = await supabase
      .from('profiles').select('role, is_admin').eq('id', data.user.id).maybeSingle();
    if (!prof) return null;
    if (prof.is_admin === true || STAFF_SENDER_ROLES.includes(prof.role)) {
      return { kind: 'staff', userId: data.user.id };
    }
    return null;
  } catch (_e) {
    return null;
  }
}

// URL de destination : chemin relatif interne uniquement (pas de //host, pas de schéma)
function safeRelativeUrl(u: unknown, fallback: string): string {
  if (typeof u !== 'string' || u.length > 300) return fallback;
  if (!u.startsWith('/') || u.startsWith('//') || u.startsWith('/\\')) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(u)) return fallback;
  return u;
}

// Endpoints Web Push autorisés (évite un SSRF via push_subscriptions.endpoint)
function isAllowedPushEndpoint(endpoint: string): boolean {
  let u: URL;
  try { u = new URL(endpoint); } catch (_e) { return false; }
  if (u.protocol !== 'https:' || u.port !== '' || u.username || u.password) return false;
  const h = u.hostname.toLowerCase();
  return h === 'fcm.googleapis.com'
    || h === 'android.googleapis.com'
    || h === 'web.push.apple.com'
    || h.endsWith('.push.apple.com')
    || h === 'updates.push.services.mozilla.com'
    || h.endsWith('.push.services.mozilla.com')
    || h.endsWith('.notify.windows.com');
}

function clip(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

// ── Helpers base64url ──
function b64urlToUint8Array(b64url: string): Uint8Array {
  const pad = '='.repeat((4 - (b64url.length % 4)) % 4);
  const b64 = (b64url + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function uint8ToB64url(arr: Uint8Array): string {
  let bin = '';
  arr.forEach(b => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// ── JWT VAPID (ES256) ──
async function signVapidJwt(audience: string, subject: string, privateKeyB64url: string, publicKeyB64url: string): Promise<string> {
  const header = { typ: 'JWT', alg: 'ES256' };
  const payload = {
    aud: audience,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: subject
  };
  const encoder = new TextEncoder();
  const unsigned = uint8ToB64url(encoder.encode(JSON.stringify(header))) + '.' +
                   uint8ToB64url(encoder.encode(JSON.stringify(payload)));

  // Import clé privée depuis le JWK
  const publicKeyBytes = b64urlToUint8Array(publicKeyB64url);
  // La clé publique raw est 65 bytes : 0x04 | X(32) | Y(32)
  const x = uint8ToB64url(publicKeyBytes.slice(1, 33));
  const y = uint8ToB64url(publicKeyBytes.slice(33, 65));
  const jwk = {
    kty: 'EC',
    crv: 'P-256',
    x, y,
    d: privateKeyB64url,
    ext: true
  };
  const key = await crypto.subtle.importKey(
    'jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    encoder.encode(unsigned)
  );
  return unsigned + '.' + uint8ToB64url(new Uint8Array(sig));
}

// ── Payload encryption (RFC 8291 aes128gcm) ──
// On n'envoie PAS de payload chiffré : on utilise un push "tickle" sans body,
// et le service worker ouvre un fetch vers Supabase pour récupérer les détails.
// C'est plus simple (pas d'ECDH, pas de HKDF) mais moins informatif hors ligne.
//
// Ici on envoie simplement un push vide, et le SW affiche la notif depuis des
// données stockées localement ou via un fetch. Pour un MVP, on envoie le
// payload en clair (non recommandé en prod mais OK pour un POC interne).
//
// Version améliorée : on encode le payload JSON en clair dans le body POST
// sans chiffrement (navigateurs Chrome/Firefox/Safari l'acceptent sans
// headers d'encryption si Content-Length=0 et le SW déclenche showNotification
// via Push event sans data).
//
// Pour simplicité et compatibilité : on va utiliser la lib web-push via ESM.
// Sinon on fait un push minimal "empty" et le SW fetch les dernières données.

// On utilise l'approche "empty push" + fetch dans le SW pour éviter la crypto.

async function sendEmptyPush(endpoint: string, jwt: string, vapidPublicB64url: string): Promise<Response> {
  return await fetch(endpoint, {
    method: 'POST',
    headers: {
      'TTL': '86400',
      'Urgency': 'high',
      'Authorization': `vapid t=${jwt}, k=${vapidPublicB64url}`
    },
    body: null
  });
}

// ── Handler principal ──
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    const h = corsHeaders(req);
    if (h['Access-Control-Allow-Origin']) {
      h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
      h['Access-Control-Allow-Headers'] = 'authorization, x-client-info, apikey, content-type';
    }
    return new Response(null, { status: 204, headers: h });
  }
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders(req) });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );

    const caller = await authenticate(req, supabase);
    if (!caller) return jsonResponse(req, { error: 'Non autorisé' }, 401);
    const isPatientCaller = caller.kind === 'patient';

    const payload = await req.json().catch(() => null);
    if (!payload || typeof payload !== 'object') return jsonResponse(req, { error: 'JSON invalide' }, 400);
    const { patient_id, profile_id } = payload;
    const event_type: string | undefined = typeof payload.event_type === 'string' ? payload.event_type : undefined;
    const title = clip(payload.title, 120);
    const body = clip(payload.body, 400);
    const tag = clip(payload.tag, 100);
    let profile_ids: string[] | undefined = Array.isArray(payload.profile_ids)
      ? payload.profile_ids.filter((x: unknown) => typeof x === 'string').slice(0, 200)
      : undefined;

    if (!title) return jsonResponse(req, { error: 'title requis' }, 400);
    // Exactement un des trois doit être fourni
    const modes = [!!patient_id, !!profile_id, !!(profile_ids && profile_ids.length)].filter(Boolean).length;
    if (modes !== 1) {
      return jsonResponse(req, { error: 'fournir exactement un de : patient_id | profile_id | profile_ids' }, 400);
    }

    // Appel patient (clé anon) : uniquement vers des médecins, événements patient connus
    if (isPatientCaller) {
      if (patient_id || !event_type || !PATIENT_EVENT_TYPES.includes(event_type)) {
        return jsonResponse(req, { error: 'Non autorisé' }, 403);
      }
      const requested = profile_ids && profile_ids.length ? profile_ids : [String(profile_id)];
      const { data: meds, error: medErr } = await supabase
        .from('profiles').select('id').eq('role', 'medecin').in('id', requested);
      if (medErr) throw medErr;
      const medIds: string[] = (meds || []).map((m: any) => m.id);
      if (!medIds.length) return jsonResponse(req, { ok: true });
      profile_ids = medIds;
    }

    const defaultUrl = patient_id ? '/patient/' : '/admin/';
    const url = isPatientCaller ? '/admin/' : safeRelativeUrl(payload.url, defaultUrl);

    const VAPID_PRIVATE = Deno.env.get('VAPID_PRIVATE_KEY') || '';
    const VAPID_PUBLIC = Deno.env.get('VAPID_PUBLIC_KEY') || '';
    const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT') || 'mailto:noreply@usca-connect.fr';
    if (!VAPID_PRIVATE || !VAPID_PUBLIC) {
      console.error('send-push: VAPID keys manquantes dans les secrets');
      return jsonResponse(req, { error: 'Erreur interne' }, 500);
    }
    // Réponse « succès » sans détail pour les appels patient (pas d'énumération
    // des médecins en pause / sans abonnement)
    const done = (detail: Record<string, unknown>) =>
      jsonResponse(req, isPatientCaller ? { ok: true } : detail);

    // ── Silence soignant : bloque les push staff hors heures ouvrables ──
    // Les push patient ne sont jamais bloqués.
    if (!patient_id) {
      const quiet = isStaffQuietHours();
      if (quiet.quiet) {
        return done({ sent: 0, reason: 'staff_quiet_hours', detail: quiet.reason });
      }
    }

    // ── Résolution des subscriptions + écriture du last_message ──
    let subs: any[] = [];

    // Pour le mode staff, on filtre en amont :
    //   1) les profiles en pause vacances (push_pause_until ≥ today_paris → skip)
    //   2) les préférences personnelles : type d'événement désactivé OU heure de
    //      silence personnelle déjà dépassée (peut durcir la règle globale).
    let activeStaffIds: string[] | null = null;
    if (!patient_id) {
      const requestedIds: string[] = profile_ids && profile_ids.length ? profile_ids : [profile_id];
      const { data: profRows, error: profErr } = await supabase
        .from('profiles').select('id, push_pause_until, push_preferences').in('id', requestedIds);
      if (profErr) throw profErr;
      const ctx = parisContext();
      const todayParis = ctx.dateStr;
      activeStaffIds = (profRows || [])
        .filter(p => !p.push_pause_until || String(p.push_pause_until) < todayParis)
        .filter(p => !shouldSkipForProfile(p.push_preferences, event_type, ctx).skip)
        .map(p => p.id);
      if (!activeStaffIds.length) {
        return done({ sent: 0, reason: 'all_filtered_out' });
      }
    }

    if (patient_id) {
      const { data, error } = await supabase
        .from('push_subscriptions').select('*').eq('patient_id', patient_id);
      if (error) throw error;
      subs = data || [];
      if (subs.length) {
        await supabase.from('push_last_message').upsert({
          patient_id, title, body: body || '', url,
          tag: tag || 'default', sent_at: new Date().toISOString()
        }, { onConflict: 'patient_id' });
      }
    } else {
      const targetIds = activeStaffIds!; // déjà filtrés plus haut (non vide)
      const { data, error } = await supabase
        .from('push_subscriptions').select('*').in('profile_id', targetIds);
      if (error) throw error;
      subs = data || [];
      if (subs.length) {
        // Une ligne last_message_staff par profile_id destinataire (upsert par profile_id)
        const rows = targetIds.map(pid => ({
          profile_id: pid, title, body: body || '', url,
          tag: tag || 'default', sent_at: new Date().toISOString()
        }));
        await supabase.from('push_last_message_staff').upsert(rows, { onConflict: 'profile_id' });
      }
    }

    if (!subs.length) {
      return done({ sent: 0, reason: 'no_subscriptions' });
    }

    // ── Envoi push à chaque endpoint ──
    let sent = 0;
    let failed = 0;
    const deadEndpoints: string[] = [];

    for (const sub of subs) {
      try {
        if (!isAllowedPushEndpoint(sub.endpoint)) {
          console.warn('Push endpoint refusé (hors allowlist)');
          failed++;
          continue;
        }
        const endpointUrl = new URL(sub.endpoint);
        const audience = endpointUrl.origin;
        const jwt = await signVapidJwt(audience, VAPID_SUBJECT, VAPID_PRIVATE, VAPID_PUBLIC);
        const resp = await sendEmptyPush(sub.endpoint, jwt, VAPID_PUBLIC);
        if (resp.status === 201 || resp.status === 200 || resp.status === 204) {
          sent++;
        } else if (resp.status === 404 || resp.status === 410) {
          deadEndpoints.push(sub.endpoint);
          failed++;
        } else {
          failed++;
          console.warn('Push failed', resp.status, await resp.text());
        }
      } catch (e) {
        console.error('Send push error:', e);
        failed++;
      }
    }

    if (deadEndpoints.length) {
      await supabase.from('push_subscriptions').delete().in('endpoint', deadEndpoints);
    }

    return done({ sent, failed, total: subs.length });
  } catch (e) {
    console.error('send-push error:', e);
    return jsonResponse(req, { error: 'Erreur interne' }, 500);
  }
});
