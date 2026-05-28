const BASE_URL = import.meta.env.VITE_API_URL || '/api';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('gsl-auth-token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function get<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`, window.location.origin);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url.toString(), {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    let code = 'UNKNOWN';
    let message = response.statusText;
    try {
      const body = await response.json();
      if (body.error) {
        code = body.error.code || code;
        message = body.error.message || message;
      }
    } catch {
      // response was not JSON; use defaults
    }
    throw new ApiError(response.status, code, message);
  }

  const json = await response.json();
  return json.data !== undefined ? json.data : json;
}

export async function put<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let code = 'UNKNOWN';
    let message = response.statusText;
    try {
      const b = await response.json();
      if (b.error) {
        code = b.error.code || code;
        message = b.error.message || message;
      }
    } catch { /* not JSON */ }
    throw new ApiError(response.status, code, message);
  }

  const json = await response.json();
  return json.data !== undefined ? json.data : json;
}

export async function post<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let code = 'UNKNOWN';
    let message = response.statusText;
    try {
      const b = await response.json();
      if (b.error) {
        code = b.error.code || code;
        message = b.error.message || message;
      }
    } catch { /* not JSON */ }
    throw new ApiError(response.status, code, message);
  }

  const json = await response.json();
  return json.data !== undefined ? json.data : json;
}
