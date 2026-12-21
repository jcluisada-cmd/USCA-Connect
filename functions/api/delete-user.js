/**
 * Cloudflare Pages Function — Suppression de compte Supabase Auth
 * Endpoint : POST /api/delete-user
 *
 * L'app utilise la clé anon (droits limités, visible dans le code).
 * La suppression Auth nécessite la clé service_role (droits complets).
 * Cette Function joue le rôle d'intermédiaire sécurisé.
 *
 * Prérequis : variable d'env Cloudflare SUPABASE_SERVICE_ROLE_KEY
 */
// CORS (S10) : l'app appelle cette Function en same-origin ; on ne renvoie
// Access-Control-Allow-Origin que pour la prod et ses previews Cloudflare Pages.
function corsOrigin(request) {
  const origin = request.headers.get('Origin') || '';
  if (/^https:\/\/([a-z0-9-]+\.)?usca-connect\.pages\.dev$/i.test(origin)) return origin;
  return null;
}

function jsonHeaders(request) {
  const h = { 'Content-Type': 'application/json', 'Vary': 'Origin' };
  const o = corsOrigin(request);
  if (o) h['Access-Control-Allow-Origin'] = o;
  return h;
}

export async function onRequestPost(context) {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = context.env;

  const headers = jsonHeaders(context.request);

  if (!SUPABASE_SERVICE_ROLE_KEY) {
    return new Response(
      JSON.stringify({ error: 'Configuration serveur incomplète (SUPABASE_SERVICE_ROLE_KEY manquante)' }),
      { status: 500, headers }
    );
  }

  try {
    const reqBody = await context.request.json().catch(() => null);
    const userId = reqBody && reqBody.userId;

    if (!userId || typeof userId !== 'string') {
      return new Response(
        JSON.stringify({ error: 'userId manquant' }),
        { status: 400, headers }
      );
    }

    // userId doit être un UUID (empêche toute manipulation du chemin de l'URL admin)
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
      return new Response(
        JSON.stringify({ error: 'userId invalide' }),
        { status: 400, headers }
      );
    }

    // URL Supabase — soit depuis env, soit construite depuis la clé
    const supabaseUrl = SUPABASE_URL || 'https://pydxfoqxgvbmknzjzecn.supabase.co';

    // 1. Vérifier que l'appelant est authentifié : le JWT doit être VALIDÉ par Supabase Auth
    //    (avant v4.50, seule la présence du header était testée → suppression possible par n'importe qui)
    const authHeader = context.request.headers.get('Authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Non autorisé' }),
        { status: 401, headers }
      );
    }
    const whoRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${token}`
      }
    });
    const caller = whoRes.ok ? await whoRes.json().catch(() => null) : null;
    if (!caller || !caller.id) {
      return new Response(
        JSON.stringify({ error: 'Session invalide ou expirée' }),
        { status: 401, headers }
      );
    }

    // Pas d'auto-suppression : un admin ne peut pas supprimer son propre compte
    if (String(caller.id).toLowerCase() === userId.toLowerCase()) {
      return new Response(
        JSON.stringify({ error: 'Impossible de supprimer votre propre compte' }),
        { status: 400, headers }
      );
    }

    // 2. Vérifier que l'appelant est admin (profiles.is_admin)
    const profRes = await fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(caller.id)}&select=is_admin`, {
      headers: {
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
      }
    });
    const rows = profRes.ok ? await profRes.json().catch(() => []) : [];
    if (!Array.isArray(rows) || !rows[0] || rows[0].is_admin !== true) {
      return new Response(
        JSON.stringify({ error: 'Réservé aux administrateurs' }),
        { status: 403, headers }
      );
    }

    // Supprimer le compte dans Supabase Auth
    const res = await fetch(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
      method: 'DELETE',
      headers: {
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
      }
    });

    if (!res.ok) {
      // Détail journalisé côté serveur uniquement (S10)
      const errText = await res.text().catch(() => '');
      console.error('delete-user: Supabase admin DELETE', res.status, errText);
      const status = res.status === 404 ? 404 : 502;
      return new Response(
        JSON.stringify({ error: status === 404 ? 'Compte introuvable' : 'Erreur lors de la suppression du compte' }),
        { status, headers }
      );
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers }
    );

  } catch (e) {
    console.error('delete-user error:', e);
    return new Response(
      JSON.stringify({ error: 'Erreur interne' }),
      { status: 500, headers }
    );
  }
}

// Gérer les requêtes OPTIONS (CORS preflight) — origines autorisées uniquement
export async function onRequestOptions(context) {
  const o = corsOrigin(context.request);
  const h = { 'Vary': 'Origin' };
  if (o) {
    h['Access-Control-Allow-Origin'] = o;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
  }
  return new Response(null, { status: 204, headers: h });
}
