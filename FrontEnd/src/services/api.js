/**
 * Browser → our Node server → Salesforce.
 * Mirrors the mobile app's salesforceClient: Apex endpoints answer
 * { success, message, ... } — sometimes with a non-2xx status — so a body with a
 * boolean `success` is always returned to the caller to check.
 */
const APEX = '/api/sf/services/apexrest';
const NETWORK_ERROR = 'Unable to reach the server. Check your connection and try again.';
const TIMEOUT_MS = 30000;

/** Salesforce's own error body: [{ errorCode, message }] → message. */
function salesforceErrorMessage(body) {
  const first = Array.isArray(body) ? body[0] : body;
  return typeof first?.message === 'string' && first.message.trim() ? first.message.trim() : null;
}

async function request(path, { method = 'GET', params, body } = {}) {
  const qs = params ? `?${new URLSearchParams(Object.entries(params).filter(([, v]) => v != null))}` : '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`${APEX}${path}${qs}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? 'The server took too long to respond. Please try again.' : NETWORK_ERROR);
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, data };
}

/** GET an Apex endpoint. Throws when the body isn't { success: true }. */
export async function sfGet(path, params, fallbackMessage = 'Unable to load data.') {
  const { data } = await request(path, { params });
  if (!data || data.success !== true) {
    throw new Error(data?.message || salesforceErrorMessage(data) || fallbackMessage);
  }
  return data;
}

/**
 * POST/PATCH an Apex endpoint and return its { success, ... } body (even on non-2xx).
 * Throws only when there is no usable body. The caller checks `success`.
 */
export async function sfSend(method, path, body, fallbackMessage) {
  const { data } = await request(path, { method, body });
  if (!data || typeof data.success !== 'boolean') {
    throw new Error(salesforceErrorMessage(data) || fallbackMessage);
  }
  return data;
}

/** Same as sfSend, but throws the API message when success is false. */
export async function sfSendOk(method, path, body, fallbackMessage) {
  const data = await sfSend(method, path, body, fallbackMessage);
  if (!data.success) throw new Error(data.message || fallbackMessage);
  return data;
}

/** Downloads a Salesforce file (through the server) as a Blob. */
export async function sfDownload(sfPath) {
  const res = await fetch(`/api/sf${sfPath}`);
  if (!res.ok) throw new Error('Unable to download this file. Please try again.');
  return res.blob();
}
