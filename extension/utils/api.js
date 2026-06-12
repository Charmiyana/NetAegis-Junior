/**
 * SafeSphere Guardian - API Utility
 * Handles all communication with the SafeSphere backend server.
 */

const SafeSphereAPI = (() => {
  const DEFAULT_BASE_URL = 'http://localhost:5000/api';
  const MAX_RETRIES = 3;
  const RETRY_DELAY_MS = 1000;

  /**
   * Get the configured base URL from storage or use default.
   */
  async function getBaseUrl() {
    try {
      const result = await chrome.storage.local.get('settings');
      return (result.settings && result.settings.apiUrl) || DEFAULT_BASE_URL;
    } catch (err) {
      console.warn('[SafeSphere API] Could not read settings, using default URL:', err.message);
      return DEFAULT_BASE_URL;
    }
  }

  /**
   * Get the stored authentication token.
   */
  async function getAuthToken() {
    try {
      const result = await chrome.storage.local.get('authToken');
      return result.authToken || null;
    } catch (err) {
      console.warn('[SafeSphere API] Could not read auth token:', err.message);
      return null;
    }
  }

  /**
   * Build request headers including auth token if available.
   */
  async function buildHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'X-Extension-Version': '1.0.0'
    };
    const token = await getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /**
   * Sleep utility for retry delays.
   */
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Make an HTTP request with retry logic.
   */
  async function makeRequest(endpoint, method, body, retries = MAX_RETRIES) {
    const baseUrl = await getBaseUrl();
    const url = `${baseUrl}${endpoint}`;
    const headers = await buildHeaders();

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        const response = await fetch(url, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.status === 401) {
          console.error('[SafeSphere API] Authentication failed. Token may be invalid.');
          return {
            success: false,
            error: 'Authentication failed. Please check your credentials in settings.',
            status: 401
          };
        }

        if (response.status === 429) {
          const retryAfter = parseInt(response.headers.get('Retry-After') || '5', 10);
          console.warn(`[SafeSphere API] Rate limited. Retrying after ${retryAfter}s...`);
          await sleep(retryAfter * 1000);
          continue;
        }

        if (!response.ok) {
          const errorBody = await response.text().catch(() => 'Unknown error');
          throw new Error(`HTTP ${response.status}: ${errorBody}`);
        }

        const data = await response.json();
        return { success: true, data };

      } catch (err) {
        const isLastAttempt = attempt === retries;
        const isAbort = err.name === 'AbortError';

        if (isAbort) {
          console.warn(`[SafeSphere API] Request timeout (attempt ${attempt}/${retries})`);
        } else {
          console.warn(`[SafeSphere API] Request failed (attempt ${attempt}/${retries}):`, err.message);
        }

        if (isLastAttempt) {
          return {
            success: false,
            error: isAbort
              ? 'Request timed out. Server may be unavailable.'
              : `Request failed: ${err.message}`,
            status: 0
          };
        }

        await sleep(RETRY_DELAY_MS * attempt);
      }
    }
  }

  /**
   * Scan a single message for threats.
   * @param {string} text - The message text to scan.
   * @param {string} platform - The platform name (e.g., 'whatsapp').
   * @returns {Promise<Object>} Scan result with threat analysis.
   */
  async function scanMessage(text, platform) {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return { success: false, error: 'Empty or invalid message text.' };
    }

    return makeRequest('/extension/scan', 'POST', {
      text: text.trim(),
      platform: platform,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Report an incident to the backend.
   * @param {Object} data - Incident report data.
   * @returns {Promise<Object>} Report submission result.
   */
  async function reportIncident(data) {
    if (!data || typeof data !== 'object') {
      return { success: false, error: 'Invalid incident data.' };
    }

    return makeRequest('/extension/report', 'POST', {
      ...data,
      reportedAt: new Date().toISOString(),
      extensionVersion: '1.0.0'
    });
  }

  /**
   * Batch scan multiple messages at once.
   * @param {Array<Object>} messages - Array of { text, platform, elementId } objects.
   * @returns {Promise<Object>} Batch scan results.
   */
  async function batchScan(messages) {
    if (!Array.isArray(messages) || messages.length === 0) {
      return { success: false, error: 'No messages provided for batch scan.' };
    }

    const cleanMessages = messages
      .filter(m => m && m.text && m.text.trim().length > 0)
      .map(m => ({
        text: m.text.trim(),
        platform: m.platform,
        elementId: m.elementId || null,
        timestamp: new Date().toISOString()
      }));

    if (cleanMessages.length === 0) {
      return { success: false, error: 'No valid messages after filtering.' };
    }

    return makeRequest('/extension/batch-scan', 'POST', {
      messages: cleanMessages
    });
  }

  /**
   * Health check for the API server.
   * @returns {Promise<Object>} Server status.
   */
  async function healthCheck() {
    return makeRequest('/health', 'GET', null, 1);
  }

  return {
    scanMessage,
    reportIncident,
    batchScan,
    healthCheck,
    getBaseUrl,
    getAuthToken
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SafeSphereAPI;
}
