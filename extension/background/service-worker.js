/**
 * SafeSphere Guardian - Background Service Worker
 * Handles API communication, notifications, badge updates,
 * threat logging, and coordination between content scripts and popup.
 */

importScripts('../utils/api.js', '../utils/storage.js');

const BATCH_QUEUE = [];
let batchTimer = null;
const BATCH_INTERVAL_MS = 2000;
const NOTIFICATION_ICON = 'assets/icon-128.png';

/**
 * Initialize extension on install or update.
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[SafeSphere Worker] Extension installed/updated:', details.reason);

  await SafeSphereStorage.initialize();

  // Set up periodic alarm for health checks
  chrome.alarms.create('safesphere-health-check', { periodInMinutes: 30 });
  chrome.alarms.create('safesphere-stats-sync', { periodInMinutes: 60 });

  // Set initial badge
  updateBadge(0);

  if (details.reason === 'install') {
    // Open options page on first install
    chrome.tabs.create({ url: 'options/options.html' });
  }
});

/**
 * Handle startup.
 */
chrome.runtime.onStartup.addListener(async () => {
  console.log('[SafeSphere Worker] Extension started.');
  await SafeSphereStorage.initialize();
  await SafeSphereStorage.incrementStat('sessionsCount');
  updateBadge(0);
});

/**
 * Listen for messages from content scripts, popup, and options page.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender, sendResponse);
  return true; // Keep message channel open for async response
});

/**
 * Route incoming messages to appropriate handlers.
 */
async function handleMessage(message, sender, sendResponse) {
  try {
    switch (message.type) {

      case 'BATCH_SCAN': {
        const results = await handleBatchScan(message.messages);
        sendResponse({ results });
        break;
      }

      case 'SINGLE_SCAN': {
        const result = await handleSingleScan(message.text, message.platform);
        sendResponse({ result });
        break;
      }

      case 'REPORT_INCIDENT': {
        const reportResult = await handleReport(message.data);
        sendResponse({ success: reportResult });
        break;
      }

      case 'GET_STATS': {
        const stats = await SafeSphereStorage.getStats();
        sendResponse({ stats });
        break;
      }

      case 'GET_THREATS': {
        const logs = await SafeSphereStorage.getThreatLogs();
        const limit = message.limit || 50;
        sendResponse({ threats: logs.slice(0, limit) });
        break;
      }

      case 'CLEAR_THREATS': {
        await SafeSphereStorage.clearThreatLogs();
        updateBadge(0);
        sendResponse({ success: true });
        break;
      }

      case 'TOGGLE_MONITORING': {
        await SafeSphereStorage.saveSettings({ monitoringEnabled: message.enabled });
        // Notify all content scripts
        broadcastToTabs({ type: 'TOGGLE_MONITORING', enabled: message.enabled });
        sendResponse({ success: true });
        break;
      }

      case 'GET_SETTINGS': {
        const settings = await SafeSphereStorage.getSettings();
        sendResponse({ settings });
        break;
      }

      case 'SAVE_SETTINGS': {
        await SafeSphereStorage.saveSettings(message.settings);
        sendResponse({ success: true });
        break;
      }

      case 'HEALTH_CHECK': {
        const health = await SafeSphereAPI.healthCheck();
        sendResponse(health);
        break;
      }

      case 'EXPORT_DATA': {
        const data = await SafeSphereStorage.exportAllData();
        sendResponse({ data });
        break;
      }

      default:
        sendResponse({ error: 'Unknown message type: ' + message.type });
    }
  } catch (err) {
    console.error('[SafeSphere Worker] Error handling message:', err);
    sendResponse({ error: err.message });
  }
}

/**
 * Handle batch scanning of messages.
 */
async function handleBatchScan(messages) {
  if (!messages || messages.length === 0) return [];

  // Increment scan stats
  await SafeSphereStorage.incrementStat('totalScanned', messages.length);

  // Try API first
  const apiResult = await SafeSphereAPI.batchScan(messages);

  if (apiResult.success && apiResult.data && apiResult.data.results) {
    const results = apiResult.data.results;
    await processResults(results, messages);
    return results;
  }

  // Fallback: local pattern matching if API is unavailable
  console.warn('[SafeSphere Worker] API unavailable, using local fallback detection.');
  const fallbackResults = messages.map(msg => localThreatDetection(msg));
  await processResults(fallbackResults, messages);
  return fallbackResults;
}

/**
 * Handle scanning a single message.
 */
async function handleSingleScan(text, platform) {
  await SafeSphereStorage.incrementStat('totalScanned');

  const apiResult = await SafeSphereAPI.scanMessage(text, platform);

  if (apiResult.success && apiResult.data) {
    if (apiResult.data.isThreat) {
      await logThreat(apiResult.data, text, platform);
    }
    return apiResult.data;
  }

  // Fallback
  return localThreatDetection({ text, platform, elementId: null });
}

/**
 * Process scan results: log threats, send notifications, update badge.
 */
async function processResults(results, messages) {
  let threatCount = 0;

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const msg = messages[i] || {};

    if (result.isThreat) {
      threatCount++;
      const level = (result.threatLevel || 'LOW').toUpperCase();

      // Increment threat stats
      await SafeSphereStorage.incrementStat('threatsDetected');
      await SafeSphereStorage.incrementStat(`${level.toLowerCase()}Threats`);

      if (msg.platform) {
        await SafeSphereStorage.incrementStat(`platform:${msg.platform}`);
      }

      // Log the threat
      await logThreat(result, msg.text, msg.platform);

      // Send notification for critical/high threats
      if (level === 'CRITICAL' || level === 'HIGH') {
        await sendThreatNotification(result, msg.platform);
      }
    }
  }

  // Update badge with active threat count
  if (threatCount > 0) {
    const logs = await SafeSphereStorage.getThreatLogs();
    const recentThreats = logs.filter(l => {
      const age = Date.now() - new Date(l.timestamp).getTime();
      return age < 24 * 60 * 60 * 1000; // Last 24 hours
    });
    updateBadge(recentThreats.length);
  }
}

/**
 * Log a threat to storage.
 */
async function logThreat(result, messageText, platform) {
  await SafeSphereStorage.addThreatLog({
    threatLevel: result.threatLevel || 'UNKNOWN',
    threatType: result.threatType || 'unknown',
    riskScore: result.riskScore || 0,
    explanation: result.explanation || '',
    messagePreview: (messageText || '').substring(0, 100) + (messageText && messageText.length > 100 ? '...' : ''),
    platform: platform || 'unknown'
  });
}

/**
 * Handle incident reporting.
 */
async function handleReport(data) {
  const result = await SafeSphereAPI.reportIncident(data);

  if (!result.success) {
    // Store locally if API fails
    await SafeSphereStorage.addThreatLog({
      ...data,
      reported: true,
      reportFailed: true
    });
  }

  return result.success;
}

/**
 * Send a browser notification for high-severity threats.
 */
async function sendThreatNotification(result, platform) {
  const settings = await SafeSphereStorage.getSettings();
  if (!settings.notificationsEnabled) return;

  const level = (result.threatLevel || '').toUpperCase();

  if (level === 'CRITICAL' && !settings.notifyCritical) return;
  if (level === 'HIGH' && !settings.notifyHigh) return;
  if (level === 'MODERATE' && !settings.notifyModerate) return;
  if (level === 'LOW' && !settings.notifyLow) return;

  try {
    const notifId = `safesphere_${Date.now()}`;
    chrome.notifications.create(notifId, {
      type: 'basic',
      iconUrl: NOTIFICATION_ICON,
      title: `⚠️ SafeSphere: ${level} Threat Detected`,
      message: `${result.threatType || 'Suspicious content'} detected on ${platform || 'unknown platform'}. Tap to view details.`,
      priority: level === 'CRITICAL' ? 2 : 1,
      requireInteraction: level === 'CRITICAL'
    });
  } catch (err) {
    console.warn('[SafeSphere Worker] Notification error:', err.message);
  }
}

/**
 * Handle notification click - open dashboard.
 */
chrome.notifications.onClicked.addListener((notifId) => {
  if (notifId.startsWith('safesphere_')) {
    chrome.tabs.create({ url: 'dashboard/dashboard.html' });
    chrome.notifications.clear(notifId);
  }
});

/**
 * Update the extension badge.
 */
function updateBadge(count) {
  try {
    if (count > 0) {
      chrome.action.setBadgeText({ text: count > 99 ? '99+' : String(count) });
      chrome.action.setBadgeBackgroundColor({ color: '#ff3b5c' });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
  } catch (err) {
    console.warn('[SafeSphere Worker] Badge update error:', err.message);
  }
}

/**
 * Handle alarms for periodic tasks.
 */
chrome.alarms.onAlarm.addListener(async (alarm) => {
  switch (alarm.name) {
    case 'safesphere-health-check':
      const health = await SafeSphereAPI.healthCheck();
      console.log('[SafeSphere Worker] Health check:', health.success ? 'OK' : 'FAILED');
      break;

    case 'safesphere-stats-sync':
      console.log('[SafeSphere Worker] Stats sync triggered.');
      break;

    default:
      break;
  }
});

/**
 * Broadcast a message to all tabs with content scripts.
 */
async function broadcastToTabs(message) {
  try {
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      try {
        await chrome.tabs.sendMessage(tab.id, message);
      } catch (e) {
        // Tab may not have content script, ignore
      }
    }
  } catch (err) {
    console.warn('[SafeSphere Worker] Broadcast error:', err.message);
  }
}

/**
 * Local fallback threat detection using keyword patterns.
 * Used when the API server is unreachable.
 */
function localThreatDetection(msg) {
  const text = (msg.text || '').toLowerCase();
  const elementId = msg.elementId;

  // Threat pattern categories
  const patterns = {
    cyberbullying: [
      /\b(kill\s*yourself|kys|go\s*die|nobody\s*likes\s*you|you'?re?\s*worthless|loser|ugly|fat\s*ass|retard|dumb\s*ass)\b/i,
      /\b(hate\s*you|stupid\s*bitch|piece\s*of\s*shit|waste\s*of\s*space|everyone\s*hates)\b/i
    ],
    predatory: [
      /\b(send\s*(me\s*)?(pics|photos|nudes|pictures))\b/i,
      /\b(how\s*old\s*are\s*you|what\s*grade|where\s*do\s*you\s*live|don'?t\s*tell\s*(your\s*)?(parents|mom|dad|anyone))\b/i,
      /\b(our\s*secret|keep\s*this\s*between\s*us|meet\s*me\s*(alone|privately|in\s*person))\b/i
    ],
    self_harm: [
      /\b(want\s*to\s*die|cut\s*myself|end\s*it\s*all|suicid|self[\s-]*harm|no\s*reason\s*to\s*live)\b/i,
      /\b(overdose|slit\s*(my\s*)?wrist|jump\s*off|hang\s*myself)\b/i
    ],
    drugs: [
      /\b(buy\s*(weed|molly|xanax|coke|pills)|sell\s*drugs|plug\s*(for|got))\b/i,
      /\b(get\s*high|smoke\s*up|roll(ing)?\s*up)\b/i
    ],
    violence: [
      /\b(shoot\s*up|bomb\s*threat|bring\s*a\s*gun|beat\s*(the\s*shit|you\s*up))\b/i,
      /\b(gonna\s*hurt|make\s*you\s*bleed|bash\s*your)\b/i
    ]
  };

  let highestLevel = 'NONE';
  let matchedType = null;
  let riskScore = 0;

  for (const [category, regexList] of Object.entries(patterns)) {
    for (const regex of regexList) {
      if (regex.test(text)) {
        if (category === 'predatory' || category === 'self_harm') {
          highestLevel = 'CRITICAL';
          riskScore = Math.max(riskScore, 90);
        } else if (category === 'cyberbullying' || category === 'violence') {
          if (highestLevel !== 'CRITICAL') highestLevel = 'HIGH';
          riskScore = Math.max(riskScore, 70);
        } else {
          if (highestLevel !== 'CRITICAL' && highestLevel !== 'HIGH') highestLevel = 'MODERATE';
          riskScore = Math.max(riskScore, 50);
        }
        matchedType = matchedType || category;
      }
    }
  }

  const isThreat = highestLevel !== 'NONE';

  return {
    elementId,
    isThreat,
    threatLevel: isThreat ? highestLevel : null,
    threatType: matchedType,
    riskScore,
    explanation: isThreat
      ? `Local detection flagged this message for potential ${matchedType.replace('_', ' ')} content.`
      : null,
    source: 'local'
  };
}

console.log('[SafeSphere Worker] Service worker loaded and ready.');
