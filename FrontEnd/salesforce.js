/**
 * Server-side Salesforce integration (runs in Node, never in the browser).
 *
 * The browser calls  /api/sf/<salesforce path>  and this middleware forwards
 * the request to Salesforce with an OAuth token (client_credentials).
 * Only the endpoints in ALLOWED_ROUTES are forwarded — the same set the
 * MG Bros mobile app uses. The client secret and token never leave the server.
 */

const MAX_BODY_BYTES = 30 * 1024 * 1024; // registration & document uploads carry base64 files
const TOKEN_MAX_AGE_MS = 90 * 60 * 1000;

/** [method(s), path regex] — paths are relative to the instance URL, without the query string. */
const APEX = '/services/apexrest';
const ALLOWED_ROUTES = [
  // Auth & account
  ['POST', /^\/services\/apexrest\/subcontractorlogin$/],
  ['POST', /^\/services\/apexrest\/subcontractorregistration$/],
  ['POST', /^\/services\/apexrest\/checkExistingEmail$/],
  ['POST', /^\/services\/apexrest\/subcontractorforgotpassword$/],
  ['POST', /^\/services\/apexrest\/subcontractordelete$/],
  ['GET', /^\/services\/apexrest\/serviceitems$/],
  // Contacts
  ['GET', /^\/services\/apexrest\/getcontact\/\*$/],
  ['POST', /^\/services\/apexrest\/contact$/],
  ['PATCH', /^\/services\/apexrest\/contact\/[A-Za-z0-9]{15,18}$/],
  // Purchase orders, change orders, invoices
  ['GET', /^\/services\/apexrest\/purchaseorders$/],
  ['GET', /^\/services\/apexrest\/purchaseorderdetail$/],
  ['POST', /^\/services\/apexrest\/purchaseorderchangeorder$/],
  ['PATCH', /^\/services\/apexrest\/modifyPaymentTerms$/],
  ['PATCH', /^\/services\/apexrest\/signPurchaseOrder$/],
  ['POST', /^\/services\/apexrest\/subcontractor\/signchangeorder$/],
  ['POST', /^\/services\/apexrest\/createjobchangeorder\/$/],
  ['POST', /^\/services\/apexrest\/jobchangeorderlineitems\/$/],
  [['GET', 'POST'], /^\/services\/apexrest\/myjobchangeorderitems\/$/],
  ['GET', /^\/services\/apexrest\/bookkeeping\/fetch$/],
  ['POST', /^\/services\/apexrest\/bookkeeping\/invoice\/create\/$/],
  // Bids & projects
  ['GET', /^\/services\/apexrest\/bids$/],
  [['POST', 'PATCH', 'DELETE'], /^\/services\/apexrest\/bid-items\/$/],
  ['PATCH', /^\/services\/apexrest\/bids\/update\/$/],
  ['GET', /^\/services\/apexrest\/projects\/fetch\/\*$/],
  // Compliance documents
  ['GET', /^\/services\/apexrest\/subcontractordocuments$/],
  ['POST', /^\/services\/apexrest\/subcontractordocumentupload$/],
  // Payment settings (ACH)
  ['GET', /^\/services\/apexrest\/ach\/subcontractor\/v1\/$/],
  ['POST', /^\/services\/apexrest\/ach\/v1\/$/],
  // File downloads (ACH form PDF)
  ['GET', /^\/services\/data\/v\d+\.\d+\/sobjects\/ContentVersion\/[A-Za-z0-9]{15,18}\/VersionData$/],
  ['GET', /^\/sfc\/servlet\.shepherd\/[\w/.-]+$/],
];
export { APEX };

const isAllowed = (method, path) =>
  ALLOWED_ROUTES.some(([m, re]) => (Array.isArray(m) ? m.includes(method) : m === method) && re.test(path));

let tokenCache = null;
let tokenInflight = null;

const required = (env, key) => {
  if (!env[key]) throw Object.assign(new Error(`Server is missing ${key} in .env`), { status: 500 });
  return env[key];
};

async function requestToken(env) {
  const loginUrl = required(env, 'SF_LOGIN_URL').replace(/\/$/, '');
  const res = await fetch(`${loginUrl}/services/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: required(env, 'SF_CLIENT_ID'),
      client_secret: required(env, 'SF_CLIENT_SECRET'),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw Object.assign(new Error(`Salesforce auth failed: ${data.error_description || data.error || res.status}`), { status: 502 });
  }
  tokenCache = {
    accessToken: data.access_token,
    instanceUrl: (data.instance_url || env.SF_INSTANCE_URL || env.SF_LOGIN_URL).replace(/\/$/, ''),
    fetchedAt: Date.now(),
  };
  return tokenCache;
}

async function getAccessToken(env, { force = false } = {}) {
  if (!force && tokenCache && Date.now() - tokenCache.fetchedAt < TOKEN_MAX_AGE_MS) return tokenCache;
  tokenInflight ??= requestToken(env).finally(() => { tokenInflight = null; });
  return tokenInflight;
}

/** Forwards to Salesforce with the token; refreshes it once on 401. Returns the raw fetch Response. */
async function forward(env, pathAndQuery, { method, body, contentType }, retry = true) {
  const { accessToken, instanceUrl } = await getAccessToken(env);
  const res = await fetch(`${instanceUrl}${pathAndQuery}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body != null && { 'Content-Type': contentType || 'application/json' }),
    },
    body: body ?? undefined,
  });
  if (res.status === 401 && retry) {
    await getAccessToken(env, { force: true });
    return forward(env, pathAndQuery, { method, body, contentType }, false);
  }
  return res;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request is too large.'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const sendJson = (res, status, data) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
};

/** Connect-style middleware for the Vite dev/preview server (or Express). */
export function salesforceMiddleware(env) {
  return async (req, res, next) => {
    const url = req.url || '';
    if (!url.startsWith('/api/sf/')) return next();

    const pathAndQuery = url.slice('/api/sf'.length);
    const path = decodeURIComponent(pathAndQuery.split('?')[0]);
    const method = (req.method || 'GET').toUpperCase();

    if (!isAllowed(method, path)) {
      return sendJson(res, 403, { success: false, message: `Not allowed: ${method} ${path}` });
    }

    try {
      const body = ['GET', 'HEAD'].includes(method) ? null : await readBody(req);
      const sfRes = await forward(env, pathAndQuery, { method, body, contentType: req.headers['content-type'] });
      const type = sfRes.headers.get('content-type') || '';
      res.statusCode = sfRes.status;
      if (type.includes('application/json') || type.startsWith('text/')) {
        res.setHeader('Content-Type', type || 'application/json');
        return res.end(await sfRes.text());
      }
      // Binary (file downloads)
      res.setHeader('Content-Type', type || 'application/octet-stream');
      const disposition = sfRes.headers.get('content-disposition');
      if (disposition) res.setHeader('Content-Disposition', disposition);
      return res.end(Buffer.from(await sfRes.arrayBuffer()));
    } catch (e) {
      console.error('[salesforce]', method, path, e.message);
      return sendJson(res, e.status || 502, { success: false, message: e.message || 'Unable to reach Salesforce.' });
    }
  };
}
