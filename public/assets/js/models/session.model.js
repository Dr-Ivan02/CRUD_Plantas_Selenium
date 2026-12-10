import { asResult, request, requestWithSession } from '../shared/http.js';

// El login responde 401 con credenciales erróneas, por eso no usa requestWithSession
export function login(email, password) {
  return asResult(() => request('/api/auth/login', { method: 'POST', body: { email, password } }));
}

export function register(email, password, confirmPassword) {
  return asResult(() =>
    request('/api/auth/register', { method: 'POST', body: { email, password, confirmPassword } })
  );
}

export function logout() {
  return request('/api/auth/logout', { method: 'POST' });
}

export async function getCurrentUser() {
  return (await requestWithSession('/api/auth/me')).json();
}
