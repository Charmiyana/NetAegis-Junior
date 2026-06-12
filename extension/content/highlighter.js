/**
 * SafeSphere Guardian - Visual Threat Highlighter
 * Adds visual indicators to messages flagged as threats.
 * Injects dynamic CSS to override platform styles.
 */

const SafeSphereHighlighter = (() => {
  let styleInjected = false;

  /**
   * Inject highlighter CSS into the page.
   */
  function injectStyles() {
    if (styleInjected) return;

    const style = document.createElement('style');
    style.id = 'safesphere-highlighter-styles';
    style.textContent = `
      /* SafeSphere Guardian Threat Highlighting */

      @keyframes safesphere-pulse-critical {
        0%, 100% { box-shadow: 0 0 8px 2px rgba(255, 59, 92, 0.6) !important; }
        50% { box-shadow: 0 0 16px 6px rgba(255, 59, 92, 0.9) !important; }
      }

      @keyframes safesphere-pulse-high {
        0%, 100% { box-shadow: 0 0 6px 2px rgba(255, 140, 0, 0.4) !important; }
        50% { box-shadow: 0 0 12px 4px rgba(255, 140, 0, 0.7) !important; }
      }

      @keyframes safesphere-fadein {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }

      .safesphere-threat-critical {
        border: 2px solid #ff3b5c !important;
        border-radius: 8px !important;
        animation: safesphere-pulse-critical 2s ease-in-out infinite !important;
        position: relative !important;
        background-color: rgba(255, 59, 92, 0.05) !important;
      }

      .safesphere-threat-high {
        border: 2px solid #ff8c00 !important;
        border-radius: 8px !important;
        animation: safesphere-pulse-high 2.5s ease-in-out infinite !important;
        position: relative !important;
        background-color: rgba(255, 140, 0, 0.05) !important;
      }

      .safesphere-threat-moderate {
        border: 2px solid #ffd700 !important;
        border-radius: 8px !important;
        box-shadow: 0 0 6px 1px rgba(255, 215, 0, 0.3) !important;
        position: relative !important;
        background-color: rgba(255, 215, 0, 0.03) !important;
      }

      .safesphere-threat-low {
        border: 1px solid #ffe066 !important;
        border-radius: 8px !important;
        box-shadow: 0 0 4px 1px rgba(255, 224, 102, 0.2) !important;
        position: relative !important;
      }

      .safesphere-threat-icon {
        position: absolute !important;
        top: -10px !important;
        right: -10px !important;
        width: 22px !important;
        height: 22px !important;
        border-radius: 50% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 12px !important;
        font-weight: bold !important;
        z-index: 10000 !important;
        cursor: pointer !important;
        border: 2px solid rgba(255, 255, 255, 0.8) !important;
        transition: transform 0.2s ease !important;
        line-height: 1 !important;
        font-family: system-ui, -apple-system, sans-serif !important;
      }

      .safesphere-threat-icon:hover {
        transform: scale(1.2) !important;
      }

      .safesphere-icon-critical {
        background-color: #ff3b5c !important;
        color: #fff !important;
      }

      .safesphere-icon-high {
        background-color: #ff8c00 !important;
        color: #fff !important;
      }

      .safesphere-icon-moderate {
        background-color: #ffd700 !important;
        color: #333 !important;
      }

      .safesphere-warning-popup {
        position: absolute !important;
        top: -8px !important;
        right: 20px !important;
        transform: translateY(-100%) !important;
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%) !important;
        border: 1px solid rgba(0, 212, 255, 0.3) !important;
        border-radius: 12px !important;
        padding: 16px !important;
        min-width: 280px !important;
        max-width: 350px !important;
        z-index: 100000 !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), 0 0 15px rgba(0, 212, 255, 0.1) !important;
        animation: safesphere-fadein 0.25s ease-out !important;
        font-family: system-ui, -apple-system, sans-serif !important;
        color: #e0e0e0 !important;
        line-height: 1.5 !important;
      }

      .safesphere-warning-popup::after {
        content: '' !important;
        position: absolute !important;
        bottom: -8px !important;
        right: 12px !important;
        width: 0 !important;
        height: 0 !important;
        border-left: 8px solid transparent !important;
        border-right: 8px solid transparent !important;
        border-top: 8px solid #16213e !important;
      }

      .safesphere-popup-header {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        margin-bottom: 10px !important;
        padding-bottom: 8px !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
      }

      .safesphere-popup-shield {
        font-size: 20px !important;
        line-height: 1 !important;
      }

      .safesphere-popup-title {
        font-size: 14px !important;
        font-weight: 600 !important;
        color: #00d4ff !important;
      }

      .safesphere-popup-close {
        margin-left: auto !important;
        background: none !important;
        border: none !important;
        color: #888 !important;
        font-size: 18px !important;
        cursor: pointer !important;
        padding: 0 4px !important;
        line-height: 1 !important;
      }

      .safesphere-popup-close:hover {
        color: #fff !important;
      }

      .safesphere-popup-severity {
        display: inline-block !important;
        padding: 2px 10px !important;
        border-radius: 12px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.5px !important;
        margin-bottom: 8px !important;
      }

      .safesphere-severity-critical {
        background: rgba(255, 59, 92, 0.2) !important;
        color: #ff3b5c !important;
        border: 1px solid #ff3b5c !important;
      }

      .safesphere-severity-high {
        background: rgba(255, 140, 0, 0.2) !important;
        color: #ff8c00 !important;
        border: 1px solid #ff8c00 !important;
      }

      .safesphere-severity-moderate {
        background: rgba(255, 215, 0, 0.2) !important;
        color: #ffd700 !important;
        border: 1px solid #ffd700 !important;
      }

      .safesphere-severity-low {
        background: rgba(255, 224, 102, 0.2) !important;
        color: #ffe066 !important;
        border: 1px solid #ffe066 !important;
      }

      .safesphere-popup-detail {
        font-size: 12px !important;
        margin: 4px 0 !important;
        color: #ccc !important;
      }

      .safesphere-popup-detail strong {
        color: #e0e0e0 !important;
      }

      .safesphere-popup-explanation {
        font-size: 12px !important;
        color: #aaa !important;
        margin: 8px 0 !important;
        padding: 8px !important;
        background: rgba(0, 0, 0, 0.2) !important;
        border-radius: 6px !important;
        border-left: 3px solid rgba(0, 212, 255, 0.5) !important;
      }

      .safesphere-popup-actions {
        display: flex !important;
        gap: 8px !important;
        margin-top: 12px !important;
      }

      .safesphere-btn {
        padding: 6px 16px !important;
        border-radius: 6px !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        border: none !important;
        transition: all 0.2s ease !important;
        font-family: system-ui, -apple-system, sans-serif !important;
      }

      .safesphere-btn-report {
        background: linear-gradient(135deg, #ff3b5c, #cc2244) !important;
        color: #fff !important;
      }

      .safesphere-btn-report:hover {
        background: linear-gradient(135deg, #ff5577, #dd3355) !important;
        box-shadow: 0 2px 8px rgba(255, 59, 92, 0.4) !important;
      }

      .safesphere-btn-dismiss {
        background: rgba(255, 255, 255, 0.1) !important;
        color: #ccc !important;
        border: 1px solid rgba(255, 255, 255, 0.15) !important;
      }

      .safesphere-btn-dismiss:hover {
        background: rgba(255, 255, 255, 0.2) !important;
        color: #fff !important;
      }
    `;

    document.head.appendChild(style);
    styleInjected = true;
  }

  /**
   * Get the icon character for a threat level.
   */
  function getIconChar(threatLevel) {
    switch (threatLevel.toUpperCase()) {
      case 'CRITICAL': return '⚠';
      case 'HIGH': return '⚠';
      case 'MODERATE': return '⚡';
      case 'LOW': return 'ℹ';
      default: return '•';
    }
  }

  /**
   * Add visual threat indicators to a message element.
   * @param {HTMLElement} element - The message DOM element.
   * @param {string} threatLevel - CRITICAL, HIGH, MODERATE, or LOW.
   * @param {string} threatType - e.g., 'cyberbullying', 'predatory', 'self-harm'.
   */
  function highlightMessage(element, threatLevel, threatType) {
    if (!element || !threatLevel) return;

    injectStyles();

    // Remove existing highlights first
    removeHighlight(element);

    const level = threatLevel.toUpperCase();
    element.classList.add(`safesphere-threat-${level.toLowerCase()}`);
    element.setAttribute('data-safesphere-threat', level);
    element.setAttribute('data-safesphere-type', threatType || 'unknown');

    // Ensure positioning context
    const computed = window.getComputedStyle(element);
    if (computed.position === 'static') {
      element.style.position = 'relative';
    }

    // Add warning icon (except for LOW threats)
    if (level !== 'LOW') {
      const icon = document.createElement('div');
      icon.className = `safesphere-threat-icon safesphere-icon-${level.toLowerCase()}`;
      icon.textContent = getIconChar(level);
      icon.title = `SafeSphere: ${level} threat detected — ${threatType || 'unknown'}`;
      icon.setAttribute('data-safesphere-icon', 'true');

      icon.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const existingPopup = element.querySelector('.safesphere-warning-popup');
        if (existingPopup) {
          existingPopup.remove();
        } else {
          showWarningPopup(element, {
            threatLevel: level,
            threatType: threatType || 'Unknown',
            riskScore: level === 'CRITICAL' ? 95 : level === 'HIGH' ? 75 : level === 'MODERATE' ? 50 : 25,
            explanation: `This message has been flagged as ${level.toLowerCase()} risk for ${threatType || 'suspicious content'}.`
          });
        }
      });

      element.appendChild(icon);
    }
  }

  /**
   * Show a detailed warning tooltip popup near the message.
   * @param {HTMLElement} element - The message DOM element.
   * @param {Object} analysis - Analysis object with threatLevel, threatType, riskScore, explanation.
   */
  function showWarningPopup(element, analysis) {
    if (!element || !analysis) return;

    injectStyles();

    // Remove any existing popup on this element
    const existing = element.querySelector('.safesphere-warning-popup');
    if (existing) existing.remove();

    const level = (analysis.threatLevel || 'MODERATE').toUpperCase();

    const popup = document.createElement('div');
    popup.className = 'safesphere-warning-popup';
    popup.innerHTML = `
      <div class="safesphere-popup-header">
        <span class="safesphere-popup-shield">🛡️</span>
        <span class="safesphere-popup-title">SafeSphere Guardian</span>
        <button class="safesphere-popup-close" data-action="close" title="Close">&times;</button>
      </div>
      <span class="safesphere-popup-severity safesphere-severity-${level.toLowerCase()}">${level}</span>
      <div class="safesphere-popup-detail"><strong>Threat Type:</strong> ${escapeHtml(analysis.threatType || 'Unknown')}</div>
      <div class="safesphere-popup-detail"><strong>Risk Score:</strong> ${analysis.riskScore || 0}/100</div>
      <div class="safesphere-popup-explanation">${escapeHtml(analysis.explanation || 'This content has been flagged for review.')}</div>
      <div class="safesphere-popup-actions">
        <button class="safesphere-btn safesphere-btn-report" data-action="report">🚨 Report</button>
        <button class="safesphere-btn safesphere-btn-dismiss" data-action="dismiss">Dismiss</button>
      </div>
    `;

    // Event handlers
    popup.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = e.target.getAttribute('data-action');

      if (action === 'close' || action === 'dismiss') {
        popup.remove();
      } else if (action === 'report') {
        handleReport(element, analysis);
        popup.remove();
      }
    });

    // Close when clicking outside
    const closeHandler = (e) => {
      if (!popup.contains(e.target) && !e.target.hasAttribute('data-safesphere-icon')) {
        popup.remove();
        document.removeEventListener('click', closeHandler);
      }
    };
    setTimeout(() => document.addEventListener('click', closeHandler), 100);

    element.appendChild(popup);
  }

  /**
   * Handle reporting a threat.
   */
  function handleReport(element, analysis) {
    const messageText = element.textContent || '';

    chrome.runtime.sendMessage({
      type: 'REPORT_INCIDENT',
      data: {
        messageText: messageText.substring(0, 500),
        threatLevel: analysis.threatLevel,
        threatType: analysis.threatType,
        riskScore: analysis.riskScore,
        platform: window.SafeSpherePlatform ? window.SafeSpherePlatform.getPlatformName() : 'unknown',
        url: window.location.href,
        timestamp: new Date().toISOString()
      }
    }).catch(err => {
      console.warn('[SafeSphere Highlighter] Could not send report:', err.message);
    });

    // Visual feedback
    const icon = element.querySelector('.safesphere-threat-icon');
    if (icon) {
      icon.textContent = '✓';
      icon.title = 'Reported to SafeSphere';
    }
  }

  /**
   * Remove all SafeSphere indicators from an element.
   * @param {HTMLElement} element - The message DOM element.
   */
  function removeHighlight(element) {
    if (!element) return;

    element.classList.remove(
      'safesphere-threat-critical',
      'safesphere-threat-high',
      'safesphere-threat-moderate',
      'safesphere-threat-low'
    );

    element.removeAttribute('data-safesphere-threat');
    element.removeAttribute('data-safesphere-type');

    const icons = element.querySelectorAll('[data-safesphere-icon]');
    icons.forEach(icon => icon.remove());

    const popups = element.querySelectorAll('.safesphere-warning-popup');
    popups.forEach(popup => popup.remove());
  }

  /**
   * Escape HTML to prevent XSS in tooltips.
   */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  return {
    highlightMessage,
    showWarningPopup,
    removeHighlight,
    injectStyles
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SafeSphereHighlighter;
}
