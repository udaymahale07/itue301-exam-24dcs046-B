const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const normalizedBase = rawBaseUrl.replace(/\/+$/, '').replace(/\/api\/v1$/, '');

export const API_BASE_URL = `${normalizedBase}/api/v1`;

/**
 * Wrapper around fetch that targets /api/v1 endpoints with optional Bearer token auth.
 */
export async function apiFetch(path, { token, headers = {}, ...options } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  return response;
}
