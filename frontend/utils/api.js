export async function jsonRequest(url, { method = 'GET', token, body } = {}) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const fullUrl = url.startsWith('http') ? url : `${apiUrl}${url}`;
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(fullUrl, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // ignore JSON parse errors; data remains null
  }

  if (!res.ok) {
    const code = data && typeof data.error === 'string' ? data.error : undefined;
    const message =
      (data && (data.message || (typeof data.error === 'string' ? data.error : null))) ||
      'Request failed. Please try again.';
    const error = new Error(message);
    error.status = res.status;
    error.code = code;
    error.payload = data;
    throw error;
  }

  return data;
}
