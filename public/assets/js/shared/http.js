const GENERIC_ERROR = 'No se pudo completar la acción. Revisa tu conexión e inténtalo de nuevo.';

export class SessionExpiredError extends Error {}

export function request(path, { method = 'GET', body } = {}) {
  return fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

// Una sesión vencida devuelve 401 en cualquier llamada: se vuelve al login en vez de mostrar un error
export async function requestWithSession(path, options) {
  const response = await request(path, options);
  if (response.status === 401) {
    window.location.assign('/login');
    throw new SessionExpiredError();
  }
  return response;
}

// Resume la petición en `{ ok, errors, fields }`: las pantallas no interpretan HTTP ni fallos de red
export async function asResult(send) {
  try {
    const response = await send();
    if (response.ok) return { ok: true };

    const body = await response.json();
    return { ok: false, errors: body.details ?? [body.error], fields: body.fields ?? [] };
  } catch (error) {
    // La redirección al login ya está en marcha: no hay nada que mostrar
    if (error instanceof SessionExpiredError) throw error;
    return { ok: false, errors: [GENERIC_ERROR], fields: [] };
  }
}
