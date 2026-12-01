import fs from 'node:fs/promises';

const FIREBASE_AUTH_PROBE_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri';
const REQUEST_TIMEOUT_MS = 10000;

export async function probeFirebaseAuthKey({ configPath, continueUri }) {
  const source = await fs.readFile(configPath, 'utf8');
  const apiKey = source.match(/apiKey\s*:\s*["']([^"']+)["']/)?.[1];

  if (!apiKey || !/^AIza[\w-]{30,}$/.test(apiKey)) {
    return { status: 'invalid-config', message: 'Firebase Web API key is missing or malformed.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      \`\${FIREBASE_AUTH_PROBE_URL}?key=\${encodeURIComponent(apiKey)}\`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          identifier: 'principia-diagnostic@example.com',
          continueUri
        }),
        signal: controller.signal
      }
    );
    const payload = await response.json().catch(() => ({}));
    const error = payload?.error?.message || '';

    if (response.ok) {
      return {
        status: 'valid',
        httpStatus: response.status,
        enabledProviders: Array.isArray(payload.signinMethods) ? payload.signinMethods.length : null
      };
    }

    return {
      status: error === 'API_KEY_INVALID' ? 'invalid-key' : 'request-rejected',
      httpStatus: response.status,
      error: String(error || 'UNKNOWN_ERROR').slice(0, 160)
    };
  } catch (error) {
    return {
      status: 'probe-unavailable',
      message: error?.name === 'AbortError' ? 'Firebase key probe timed out.' : String(error?.message || error).slice(0, 160)
    };
  } finally {
    clearTimeout(timeout);
  }
}
