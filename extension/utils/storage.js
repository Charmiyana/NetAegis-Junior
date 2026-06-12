/**
 * SafeSphere Guardian - Chrome Storage Utility
 * Manages all persistent data: settings, auth, threat logs, and statistics.
 */

const SafeSphereStorage = (() => {

  const DEFAULT_SETTINGS = {
    apiUrl: 'http://localhost:5000/api',
    monitoringEnabled: true,
    sensitivity: 'medium',
    notificationsEnabled: true,
    notifyCritical: true,
    notifyHigh: true,
    notifyModerate: false,
    notifyLow: false,
    platforms: {
      whatsapp: true,
      instagram: true,
      facebook: true,
      discord: true,
      telegram: true,
      gmail: true,
      twitter: true,
      gchat: true
    },
    installedAt: null
  };

  const DEFAULT_STATS = {
    totalScanned: 0,
    threatsDetected: 0,
    criticalThreats: 0,
    highThreats: 0,
    moderateThreats: 0,
    lowThreats: 0,
    platformScans: {
      whatsapp: 0,
      instagram: 0,
      facebook: 0,
      discord: 0,
      telegram: 0,
      gmail: 0,
      twitter: 0,
      gchat: 0
    },
    lastScanTime: null,
    sessionsCount: 0
  };

  /**
   * Get all extension settings, merged with defaults.
   */
  async function getSettings() {
    try {
      const result = await chrome.storage.local.get('settings');
      const stored = result.settings || {};
      return { ...DEFAULT_SETTINGS, ...stored, platforms: { ...DEFAULT_SETTINGS.platforms, ...(stored.platforms || {}) } };
    } catch (err) {
      console.error('[SafeSphere Storage] Error reading settings:', err);
      return { ...DEFAULT_SETTINGS };
    }
  }

  /**
   * Save extension settings (partial or full).
   */
  async function saveSettings(settings) {
    try {
      const current = await getSettings();
      const merged = { ...current, ...settings };
      if (settings.platforms) {
        merged.platforms = { ...current.platforms, ...settings.platforms };
      }
      await chrome.storage.local.set({ settings: merged });
      return true;
    } catch (err) {
      console.error('[SafeSphere Storage] Error saving settings:', err);
      return false;
    }
  }

  /**
   * Get stored authentication token.
   */
  async function getAuthToken() {
    try {
      const result = await chrome.storage.local.get('authToken');
      return result.authToken || null;
    } catch (err) {
      console.error('[SafeSphere Storage] Error reading auth token:', err);
      return null;
    }
  }

  /**
   * Save authentication token.
   */
  async function saveAuthToken(token) {
    try {
      await chrome.storage.local.set({ authToken: token });
      return true;
    } catch (err) {
      console.error('[SafeSphere Storage] Error saving auth token:', err);
      return false;
    }
  }

  /**
   * Remove stored authentication token.
   */
  async function clearAuthToken() {
    try {
      await chrome.storage.local.remove('authToken');
      return true;
    } catch (err) {
      console.error('[SafeSphere Storage] Error clearing auth token:', err);
      return false;
    }
  }

  /**
   * Append a new threat log entry.
   */
  async function addThreatLog(log) {
    try {
      const logs = await getThreatLogs();
      const entry = {
        id: `threat_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        timestamp: new Date().toISOString(),
        ...log
      };
      logs.unshift(entry);
      // Keep only the last 500 entries
      const trimmed = logs.slice(0, 500);
      await chrome.storage.local.set({ threatLogs: trimmed });
      return entry;
    } catch (err) {
      console.error('[SafeSphere Storage] Error adding threat log:', err);
      return null;
    }
  }

  /**
   * Get all threat log entries.
   */
  async function getThreatLogs() {
    try {
      const result = await chrome.storage.local.get('threatLogs');
      return result.threatLogs || [];
    } catch (err) {
      console.error('[SafeSphere Storage] Error reading threat logs:', err);
      return [];
    }
  }

  /**
   * Clear all threat logs.
   */
  async function clearThreatLogs() {
    try {
      await chrome.storage.local.set({ threatLogs: [] });
      return true;
    } catch (err) {
      console.error('[SafeSphere Storage] Error clearing threat logs:', err);
      return false;
    }
  }

  /**
   * Get detection statistics, merged with defaults.
   */
  async function getStats() {
    try {
      const result = await chrome.storage.local.get('stats');
      const stored = result.stats || {};
      return {
        ...DEFAULT_STATS,
        ...stored,
        platformScans: { ...DEFAULT_STATS.platformScans, ...(stored.platformScans || {}) }
      };
    } catch (err) {
      console.error('[SafeSphere Storage] Error reading stats:', err);
      return { ...DEFAULT_STATS };
    }
  }

  /**
   * Increment a statistic counter by a given amount (default 1).
   */
  async function incrementStat(key, amount = 1) {
    try {
      const stats = await getStats();
      if (key.startsWith('platform:')) {
        const platform = key.split(':')[1];
        if (stats.platformScans.hasOwnProperty(platform)) {
          stats.platformScans[platform] += amount;
        }
      } else if (stats.hasOwnProperty(key)) {
        stats[key] += amount;
      } else {
        console.warn(`[SafeSphere Storage] Unknown stat key: ${key}`);
        return false;
      }
      stats.lastScanTime = new Date().toISOString();
      await chrome.storage.local.set({ stats });
      return true;
    } catch (err) {
      console.error('[SafeSphere Storage] Error incrementing stat:', err);
      return false;
    }
  }

  /**
   * Reset all statistics to defaults.
   */
  async function resetStats() {
    try {
      await chrome.storage.local.set({ stats: { ...DEFAULT_STATS } });
      return true;
    } catch (err) {
      console.error('[SafeSphere Storage] Error resetting stats:', err);
      return false;
    }
  }

  /**
   * Export all extension data for backup.
   */
  async function exportAllData() {
    try {
      const settings = await getSettings();
      const stats = await getStats();
      const logs = await getThreatLogs();
      return {
        exportDate: new Date().toISOString(),
        version: '1.0.0',
        settings,
        stats,
        threatLogs: logs
      };
    } catch (err) {
      console.error('[SafeSphere Storage] Error exporting data:', err);
      return null;
    }
  }

  /**
   * Initialize storage with defaults if first run.
   */
  async function initialize() {
    try {
      const result = await chrome.storage.local.get('settings');
      if (!result.settings) {
        await chrome.storage.local.set({
          settings: { ...DEFAULT_SETTINGS, installedAt: new Date().toISOString() },
          stats: { ...DEFAULT_STATS },
          threatLogs: []
        });
        console.log('[SafeSphere Storage] Initialized with default settings.');
      }
      return true;
    } catch (err) {
      console.error('[SafeSphere Storage] Error initializing storage:', err);
      return false;
    }
  }

  return {
    getSettings,
    saveSettings,
    getAuthToken,
    saveAuthToken,
    clearAuthToken,
    addThreatLog,
    getThreatLogs,
    clearThreatLogs,
    getStats,
    incrementStat,
    resetStats,
    exportAllData,
    initialize,
    DEFAULT_SETTINGS,
    DEFAULT_STATS
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SafeSphereStorage;
}
