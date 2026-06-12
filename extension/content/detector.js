/**
 * SafeSphere Guardian - Content Script Detector
 * Main content script that runs on supported platforms.
 * Uses MutationObserver to watch for new messages and batch-scans them.
 */

(() => {
  const SCAN_DEBOUNCE_MS = 1500;
  const BATCH_SIZE = 10;
  const MIN_TEXT_LENGTH = 3;
  const SCAN_ATTR = 'data-safesphere-scanned';

  let debounceTimer = null;
  let messageQueue = [];
  let isMonitoringEnabled = true;
  let observer = null;
  let platformAdapter = null;

  /**
   * Initialize the detector.
   */
  async function init() {
    // Detect platform adapter
    if (typeof window.SafeSpherePlatform !== 'undefined') {
      platformAdapter = window.SafeSpherePlatform;
    } else {
      console.warn('[SafeSphere Detector] No platform adapter found. Detector idle.');
      return;
    }

    // Check if monitoring is enabled and platform is active
    try {
      const settings = await SafeSphereStorage.getSettings();
      isMonitoringEnabled = settings.monitoringEnabled;
      const platformName = platformAdapter.getPlatformName();
      if (settings.platforms && settings.platforms[platformName] === false) {
        console.log(`[SafeSphere Detector] Monitoring disabled for ${platformName}.`);
        return;
      }
    } catch (err) {
      console.warn('[SafeSphere Detector] Could not read settings:', err.message);
    }

    if (!isMonitoringEnabled) {
      console.log('[SafeSphere Detector] Monitoring is globally disabled.');
      return;
    }

    console.log(`[SafeSphere Detector] Active on ${platformAdapter.getPlatformName()}`);

    // Initial scan of existing messages
    scanExistingMessages();

    // Start observing DOM mutations
    startObserver();

    // Listen for messages from background/popup
    chrome.runtime.onMessage.addListener(handleRuntimeMessage);
  }

  /**
   * Handle messages from background service worker or popup.
   */
  function handleRuntimeMessage(message, sender, sendResponse) {
    switch (message.type) {
      case 'TOGGLE_MONITORING':
        isMonitoringEnabled = message.enabled;
        if (isMonitoringEnabled) {
          startObserver();
          scanExistingMessages();
        } else {
          stopObserver();
        }
        sendResponse({ success: true });
        break;

      case 'SCAN_RESULTS':
        processScanResults(message.results);
        sendResponse({ success: true });
        break;

      case 'GET_STATUS':
        sendResponse({
          active: isMonitoringEnabled,
          platform: platformAdapter ? platformAdapter.getPlatformName() : 'unknown',
          queueLength: messageQueue.length
        });
        break;

      default:
        break;
    }
    return true;
  }

  /**
   * Start the MutationObserver.
   */
  function startObserver() {
    if (observer) return;

    const container = platformAdapter.getMessageContainer();
    const targetNode = container || document.body;

    observer = new MutationObserver((mutations) => {
      if (!isMonitoringEnabled) return;

      let hasNewMessages = false;

      for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              hasNewMessages = true;
              break;
            }
          }
        }
        if (hasNewMessages) break;
      }

      if (hasNewMessages) {
        debouncedScan();
      }
    });

    observer.observe(targetNode, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Stop the MutationObserver.
   */
  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  /**
   * Debounced scan to avoid excessive API calls.
   */
  function debouncedScan() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      scanExistingMessages();
    }, SCAN_DEBOUNCE_MS);
  }

  /**
   * Scan all currently visible messages that haven't been scanned yet.
   */
  function scanExistingMessages() {
    if (!platformAdapter || !isMonitoringEnabled) return;

    try {
      const elements = platformAdapter.getMessageElements();

      for (const el of elements) {
        // Skip already scanned messages
        if (el.hasAttribute(SCAN_ATTR)) continue;

        const text = platformAdapter.extractText(el);
        if (!text || text.trim().length < MIN_TEXT_LENGTH) continue;

        // Mark as scanned to avoid duplicates
        el.setAttribute(SCAN_ATTR, 'pending');

        // Generate a unique ID for this element
        let elementId = el.getAttribute('data-safesphere-id');
        if (!elementId) {
          elementId = `ss_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
          el.setAttribute('data-safesphere-id', elementId);
        }

        messageQueue.push({
          text: text.trim(),
          platform: platformAdapter.getPlatformName(),
          elementId: elementId,
          element: el
        });
      }

      // Process the queue in batches
      processQueue();

    } catch (err) {
      console.error('[SafeSphere Detector] Error scanning messages:', err);
    }
  }

  /**
   * Process the message queue in batches.
   */
  function processQueue() {
    if (messageQueue.length === 0) return;

    // Take a batch from the queue
    const batch = messageQueue.splice(0, BATCH_SIZE);
    const messagesForApi = batch.map(m => ({
      text: m.text,
      platform: m.platform,
      elementId: m.elementId
    }));

    // Store element references for later use
    const elementMap = {};
    batch.forEach(m => {
      elementMap[m.elementId] = m.element;
    });

    // Send to background service worker for API processing
    chrome.runtime.sendMessage({
      type: 'BATCH_SCAN',
      messages: messagesForApi,
      elementMap: Object.keys(elementMap) // Can't send DOM refs, send IDs
    }).then(response => {
      if (response && response.results) {
        processScanResults(response.results, elementMap);
      }
    }).catch(err => {
      console.warn('[SafeSphere Detector] Error sending batch to background:', err.message);
      // Mark elements as scan-failed so they can be retried
      batch.forEach(m => {
        if (m.element) m.element.setAttribute(SCAN_ATTR, 'failed');
      });
    });

    // Process remaining queue after a small delay
    if (messageQueue.length > 0) {
      setTimeout(() => processQueue(), 500);
    }
  }

  /**
   * Process scan results and apply highlights.
   * @param {Array} results - Array of scan result objects.
   * @param {Object} elementMap - Map of elementId to DOM element (optional).
   */
  function processScanResults(results, elementMap) {
    if (!results || !Array.isArray(results)) return;

    for (const result of results) {
      const elementId = result.elementId;
      let element = elementMap ? elementMap[elementId] : null;

      // Try to find element by data attribute if not in map
      if (!element) {
        element = document.querySelector(`[data-safesphere-id="${elementId}"]`);
      }

      if (!element) continue;

      // Mark as scanned
      element.setAttribute(SCAN_ATTR, 'done');

      // Apply highlighting if threat detected
      if (result.isThreat && result.threatLevel) {
        SafeSphereHighlighter.highlightMessage(
          element,
          result.threatLevel,
          result.threatType || 'unknown'
        );

        // Store threat data on element for tooltip access
        element.setAttribute('data-safesphere-score', result.riskScore || 0);
        element.setAttribute('data-safesphere-explanation', result.explanation || '');
      }
    }
  }

  /**
   * Retry scanning failed messages.
   */
  function retryScanFailed() {
    const failedElements = document.querySelectorAll(`[${SCAN_ATTR}="failed"]`);
    failedElements.forEach(el => {
      el.removeAttribute(SCAN_ATTR);
    });
    scanExistingMessages();
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(init, 1000);
    });
  } else {
    setTimeout(init, 1000);
  }

  // Retry failed scans periodically
  setInterval(retryScanFailed, 30000);

  // Expose for testing
  window.SafeSphereDetector = {
    init,
    scanExistingMessages,
    retryScanFailed,
    isActive: () => isMonitoringEnabled
  };
})();
