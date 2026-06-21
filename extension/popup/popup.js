/**
 * NetAegis Junior Guardian - Popup Script
 * Handles popup UI interactions, stats display, and settings.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // DOM Elements
  const mainContent = document.getElementById('mainContent');
  const loginSection = document.getElementById('loginSection');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const statScanned = document.getElementById('statScanned');
  const statThreats = document.getElementById('statThreats');
  const statUptime = document.getElementById('statUptime');
  const monitoringToggle = document.getElementById('monitoringToggle');
  const threatsList = document.getElementById('threatsList');
  const threatCountBadge = document.getElementById('threatCountBadge');
  const emptyState = document.getElementById('emptyState');
  const btnDashboard = document.getElementById('btnDashboard');
  const btnSettings = document.getElementById('btnSettings');
  const btnLogout = document.getElementById('btnLogout');
  const loginForm = document.getElementById('loginForm');
  const btnSkipLogin = document.getElementById('btnSkipLogin');

  // Initialize
  await checkAuth();
  await loadStats();
  await loadThreats();
  await loadMonitoringState();

  /**
   * Check if user is authenticated.
   */
  async function checkAuth() {
    try {
      const result = await chrome.storage.local.get('authToken');
      if (result.authToken) {
        showMain();
        btnLogout.style.display = 'block';
      } else {
        // Check if user has skipped login before
        const skipResult = await chrome.storage.local.get('loginSkipped');
        if (skipResult.loginSkipped) {
          showMain();
        } else {
          showLogin();
        }
      }
    } catch (err) {
      console.error('[Popup] Auth check error:', err);
      showMain(); // Default to main view
    }
  }

  function showMain() {
    mainContent.style.display = 'block';
    loginSection.style.display = 'none';
  }

  function showLogin() {
    mainContent.style.display = 'none';
    loginSection.style.display = 'block';
  }

  /**
   * Load and display statistics.
   */
  async function loadStats() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_STATS' });
      const stats = response.stats || {};

      statScanned.textContent = formatNumber(stats.totalScanned || 0);
      statThreats.textContent = formatNumber(stats.threatsDetected || 0);

      // Calculate uptime
      const settings = await chrome.storage.local.get('settings');
      if (settings.settings && settings.settings.installedAt) {
        const installed = new Date(settings.settings.installedAt);
        const days = Math.floor((Date.now() - installed.getTime()) / (1000 * 60 * 60 * 24));
        statUptime.textContent = days <= 0 ? '< 1d' : `${days}d`;
      } else {
        statUptime.textContent = '0d';
      }
    } catch (err) {
      console.error('[Popup] Error loading stats:', err);
    }
  }

  /**
   * Load and display recent threats.
   */
  async function loadThreats() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_THREATS', limit: 5 });
      const threats = response.threats || [];

      threatCountBadge.textContent = threats.length;

      if (threats.length === 0) {
        emptyState.style.display = 'block';
        return;
      }

      emptyState.style.display = 'none';
      const fragment = document.createDocumentFragment();

      threats.forEach(threat => {
        const item = createThreatItem(threat);
        fragment.appendChild(item);
      });

      // Clear existing items (but keep empty state)
      const existingItems = threatsList.querySelectorAll('.threat-item');
      existingItems.forEach(item => item.remove());

      threatsList.prepend(fragment);
    } catch (err) {
      console.error('[Popup] Error loading threats:', err);
    }
  }

  /**
   * Create a threat list item element.
   */
  function createThreatItem(threat) {
    const item = document.createElement('div');
    item.className = 'threat-item';

    const level = (threat.threatLevel || 'low').toLowerCase();
    const timeAgo = getTimeAgo(threat.timestamp);

    item.innerHTML = `
      <div class="threat-severity ${level}"></div>
      <div class="threat-details">
        <div class="threat-type">${escapeHtml(threat.threatType || 'Unknown').replace(/_/g, ' ')}</div>
        <div class="threat-meta">
          <span>${capitalize(level)}</span>
          <span>•</span>
          <span>${escapeHtml(threat.platform || 'unknown')}</span>
          <span>•</span>
          <span>${timeAgo}</span>
        </div>
        ${threat.messagePreview ? `<div class="threat-preview">${escapeHtml(threat.messagePreview)}</div>` : ''}
      </div>
    `;

    return item;
  }

  /**
   * Load monitoring toggle state.
   */
  async function loadMonitoringState() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      const settings = response.settings || {};
      const enabled = settings.monitoringEnabled !== false;

      monitoringToggle.checked = enabled;
      updateStatus(enabled);
    } catch (err) {
      console.error('[Popup] Error loading monitoring state:', err);
    }
  }

  /**
   * Update the status indicator.
   */
  function updateStatus(active) {
    statusDot.className = `status-dot ${active ? 'active' : 'inactive'}`;
    statusText.textContent = active ? 'Active' : 'Paused';
  }

  // Event Listeners

  monitoringToggle.addEventListener('change', async () => {
    const enabled = monitoringToggle.checked;
    updateStatus(enabled);

    try {
      await chrome.runtime.sendMessage({
        type: 'TOGGLE_MONITORING',
        enabled
      });
    } catch (err) {
      console.error('[Popup] Error toggling monitoring:', err);
      // Revert
      monitoringToggle.checked = !enabled;
      updateStatus(!enabled);
    }
  });

  btnDashboard.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/dashboard.html') });
    window.close();
  });

  btnSettings.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const token = document.getElementById('loginToken').value.trim();

    if (!email || !token) return;

    try {
      await chrome.storage.local.set({
        authToken: token,
        userEmail: email
      });
      showMain();
      btnLogout.style.display = 'block';
      await loadStats();
      await loadThreats();
    } catch (err) {
      console.error('[Popup] Login error:', err);
    }
  });

  btnSkipLogin.addEventListener('click', async (e) => {
    e.preventDefault();
    await chrome.storage.local.set({ loginSkipped: true });
    showMain();
  });

  btnLogout.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      await chrome.storage.local.remove(['authToken', 'userEmail', 'loginSkipped']);
      btnLogout.style.display = 'none';
      showLogin();
    } catch (err) {
      console.error('[Popup] Logout error:', err);
    }
  });

  // Utility Functions

  function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return String(num);
  }

  function getTimeAgo(timestamp) {
    if (!timestamp) return 'unknown';
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});
