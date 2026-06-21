// NetAegis Junior Guardian — Dashboard Script
(function() {
  const $ = id => document.getElementById(id);

  async function loadStats() {
    try {
      const data = await chrome.storage.local.get(['stats', 'threatLogs']);
      const stats = data.stats || { scanned: 0, threats: 0, safe: 0 };
      $('totalScanned').textContent = stats.scanned || 0;
      $('threatsFound').textContent = stats.threats || 0;
      $('safeMessages').textContent = stats.safe || 0;

      const logs = data.threatLogs || [];
      renderLogs(logs);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  }

  function renderLogs(logs) {
    const container = $('threatLog');
    if (!logs.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🛡️</div>
          <p>No threats detected yet</p>
          <small>Messages are being monitored in real-time</small>
        </div>`;
      return;
    }

    container.innerHTML = logs.slice(0, 50).map(log => `
      <div class="threat-item ${log.riskLevel || 'low'}">
        <div>
          <span class="threat-badge ${log.riskLevel || 'low'}">${log.riskLevel || 'low'}</span>
        </div>
        <div class="threat-info">
          <div class="threat-text">${escapeHtml((log.text || '').substring(0, 80))}${(log.text || '').length > 80 ? '...' : ''}</div>
          <div class="threat-meta">
            <span>${log.platform || 'unknown'}</span> • 
            <span>Score: ${log.score || 0}/100</span> • 
            <span>${formatTime(log.timestamp)}</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatTime(ts) {
    if (!ts) return 'just now';
    const diff = Date.now() - new Date(ts).getTime();
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  }

  // Check server connection
  async function checkConnection() {
    const dot = $('statusDot');
    const text = $('statusText');
    try {
      const data = await chrome.storage.local.get('settings');
      const url = data.settings?.apiUrl || 'http://localhost:5000/api';
      const res = await fetch(`${url}/extension/status`, { signal: AbortSignal.timeout(5000) });
      const json = await res.json();
      if (json.success) {
        dot.className = 'status-indicator';
        text.textContent = `Connected — AI ${json.data.aiEngine}`;
      } else throw new Error();
    } catch {
      dot.className = 'status-indicator disconnected';
      text.textContent = 'Offline — using local detection';
    }
  }

  // Event listeners
  $('refreshBtn').addEventListener('click', () => { loadStats(); checkConnection(); });
  $('settingsBtn').addEventListener('click', () => chrome.runtime.openOptionsPage());
  $('clearLogs').addEventListener('click', async () => {
    await chrome.storage.local.set({ threatLogs: [], stats: { scanned: 0, threats: 0, safe: 0 } });
    loadStats();
  });
  $('openDashboard').addEventListener('click', () => {
    chrome.tabs.create({ url: 'http://localhost:5173/dashboard' });
  });
  $('scanPage').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { type: 'FORCE_SCAN' });
    });
  });
  $('reportPage').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'REPORT_PAGE' });
        $('reportPage').querySelector('span:last-child').textContent = 'Reported!';
        setTimeout(() => { $('reportPage').querySelector('span:last-child').textContent = 'Report Page'; }, 2000);
      }
    });
  });

  let scanEnabled = true;
  $('toggleScan').addEventListener('click', () => {
    scanEnabled = !scanEnabled;
    const btn = $('toggleScan');
    btn.classList.toggle('active', scanEnabled);
    btn.querySelector('.action-icon').textContent = scanEnabled ? '✅' : '⏸️';
    btn.querySelector('span:last-child').textContent = scanEnabled ? 'Scanning ON' : 'Scanning OFF';
    chrome.storage.local.get('settings', data => {
      const settings = data.settings || {};
      settings.autoScan = scanEnabled;
      chrome.storage.local.set({ settings });
    });
  });

  // Listen for real-time updates
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.stats || changes.threatLogs) loadStats();
  });

  // Init
  loadStats();
  checkConnection();
})();
