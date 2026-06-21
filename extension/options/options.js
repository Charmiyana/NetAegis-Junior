// NetAegis Junior Guardian — Options Script
(function() {
  const DEFAULT_SETTINGS = {
    apiUrl: 'http://localhost:5000/api',
    authToken: '',
    autoScan: true,
    showHighlights: true,
    showNotifications: true,
    soundAlerts: true,
    sensitivity: 3,
    platforms: { whatsapp: true, instagram: true, facebook: true, discord: true, telegram: true, gmail: true, twitter: true, gchat: true },
  };

  async function loadSettings() {
    const data = await chrome.storage.local.get('settings');
    const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
    document.getElementById('apiUrl').value = settings.apiUrl;
    document.getElementById('authToken').value = settings.authToken;
    document.getElementById('autoScan').checked = settings.autoScan;
    document.getElementById('showHighlights').checked = settings.showHighlights;
    document.getElementById('showNotifications').checked = settings.showNotifications;
    document.getElementById('soundAlerts').checked = settings.soundAlerts;
    document.getElementById('sensitivity').value = settings.sensitivity;
    document.querySelectorAll('[data-platform]').forEach(el => {
      el.checked = settings.platforms?.[el.dataset.platform] ?? true;
    });
  }

  function gatherSettings() {
    const platforms = {};
    document.querySelectorAll('[data-platform]').forEach(el => { platforms[el.dataset.platform] = el.checked; });
    return {
      apiUrl: document.getElementById('apiUrl').value.replace(/\/+$/, ''),
      authToken: document.getElementById('authToken').value,
      autoScan: document.getElementById('autoScan').checked,
      showHighlights: document.getElementById('showHighlights').checked,
      showNotifications: document.getElementById('showNotifications').checked,
      soundAlerts: document.getElementById('soundAlerts').checked,
      sensitivity: parseInt(document.getElementById('sensitivity').value),
      platforms,
    };
  }

  document.getElementById('saveSettings').addEventListener('click', async () => {
    const settings = gatherSettings();
    await chrome.storage.local.set({ settings });
    chrome.runtime.sendMessage({ type: 'SETTINGS_UPDATED', settings });
    showToast('Settings saved successfully!');
  });

  document.getElementById('resetSettings').addEventListener('click', async () => {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
    loadSettings();
    showToast('Settings reset to defaults');
  });

  document.getElementById('testConnection').addEventListener('click', async () => {
    const status = document.getElementById('connectionStatus');
    const url = document.getElementById('apiUrl').value.replace(/\/+$/, '');
    try {
      const res = await fetch(`${url}/extension/status`);
      const data = await res.json();
      if (data.success) {
        status.className = 'status success';
        status.textContent = `✅ Connected — Server v${data.data.version}, AI Engine: ${data.data.aiEngine}`;
      } else throw new Error('Invalid response');
    } catch (err) {
      status.className = 'status error';
      status.textContent = `❌ Connection failed — ${err.message}`;
    }
  });

  document.getElementById('clearLogs').addEventListener('click', async () => {
    await chrome.storage.local.remove('threatLogs');
    showToast('Threat logs cleared');
  });

  document.getElementById('exportLogs').addEventListener('click', async () => {
    const data = await chrome.storage.local.get('threatLogs');
    const logs = data.threatLogs || [];
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `netaegis-logs-${new Date().toISOString().split('T')[0]}.json`;
    a.click(); URL.revokeObjectURL(url);
  });

  function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;bottom:20px;right:20px;padding:12px 20px;background:#0c1020;border:1px solid rgba(0,212,255,0.3);border-radius:10px;color:#00d4ff;font-size:14px;z-index:9999;animation:fadeIn 0.3s';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 2500);
  }

  loadSettings();
})();
